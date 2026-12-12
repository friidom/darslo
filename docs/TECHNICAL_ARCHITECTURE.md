# Technical architecture — Darslo

> v0.1 · 2026-12-02

## 1. Подтверждено

- Монорепозиторий. Отдельно frontend, backend, shared-схемы, ingestion, скрипты контента.
- Контент как код (D2): `content/` в Git, Zod-схемы в `shared/`, сборка в один JSON-bundle.
- PostgreSQL + Prisma — только для данных пользователей (прогресс, попытки, ответы, сообщения об ошибках).
- Docker Compose для локальной БД и полного стека.
- Без CMS, оплаты и AI Tutor (требование 8).

### Менеджер пакетов: npm workspaces (утверждено 2026-12-02)

Вместо pnpm из исходного плана — **npm workspaces**: на машине разработки (Node 25) нет ни pnpm, ни corepack, а npm даёт ту же структуру без дополнительных инструментов.

- npm — единственный менеджер пакетов. pnpm и yarn не используются, их lock-файлы не коммитятся.
- Один lock-файл — `package-lock.json` в корне. В пакетах (`shared/`, `ingest/`, `server/`, `web/`) своих lock-файлов нет.
- `npm install` / `npm ci` — только из корня репозитория.
- Зависимость в пакет: `npm install <pkg> -w server` (или `-w web`, `-w ingest`, `-w shared`), общая dev-зависимость: `npm install -D <pkg>` в корне.
- Скрипт пакета: `npm run <script> -w <пакет>`, например `npm run migrate -w server`.
- CI и Dockerfile'ы ставят зависимости через `npm ci`.

## 2. Структура репозитория

```
darslo/
├─ shared/     @darslo/shared — Zod-схемы контента, типы API, расчёт освоения (mastery)
├─ scripts/    content-build (валидация + bundle), new-course, тесты сборки
├─ ingest/     @darslo/ingest — извлечение текста, хранилище, классификация, CLI, адаптеры
├─ server/     @darslo/server — Express 5 API, Prisma (схема, миграции), сессии, оценивание
├─ web/        @darslo/web — React 19 + Vite + Tailwind 4
├─ content/    курсы: _template/ (шаблон), _demo/ (демо-курс), courses/ (реальные)
├─ storage/    оригиналы и извлечённый текст — НЕ в Git (кроме README)
├─ deploy/     Dockerfile'ы, nginx.conf
└─ docs/       эта документация
```

## 3. Поток данных

```
content/**/*.yaml|md ──(npm run content:build)──► content/.build/bundle.json ──► server (в памяти)
        ▲                     Zod + проверки ссылок,                               │
        │                     источников, review, ID-lock                          ▼
   ревью в Git                                                     /api/* (JSON) ──► web (SPA)
        ▲                                                                          │
storage/ (оригиналы, текст) ◄── npm run ingest ◄── PDF/DOCX/PPTX/...      прогресс, попытки ──► PostgreSQL
```

- Сервер читает bundle при старте. В dev он следит за файлом и перечитывает его без перезапуска.
- `contentVersion` — первые 12 символов sha256 от bundle. Каждая попытка хранит версию, на которой её начали (требование 7).
- В prod-сборку (`content:prod`) попадают только `approved` элементы опубликованных курсов. Демо-курс в prod не попадает.

## 4. Стек

| Слой | Технологии |
| --- | --- |
| Язык | TypeScript 5.9 (strict, `noUncheckedIndexedAccess`), ESM, Node 24 LTS (CI и Docker) |
| Схемы | Zod 4 (общие для сборки, сервера и клиента) |
| Backend | Express 5, Prisma 7 (`prisma-client` + `@prisma/adapter-pg`), запуск через `tsx` |
| БД | PostgreSQL 17 |
| Frontend | React 19, React Router 8 (data router, lazy-маршруты), TanStack Query 5, Tailwind CSS 4, Radix (Popover, Dialog), lucide-react, react-markdown + remark-gfm + remark-math + rehype-katex, IBM Plex Sans/Mono |
| Ingestion | pdfjs-dist (текстовый слой PDF), fflate (DOCX/PPTX — это zip), tesseract + pdftoppm (OCR, необязательно) |
| Инфраструктура | Docker Compose, nginx, GitHub Actions (только проверки) |

## 5. Модули и точки расширения

| Нужно добавить | Где менять |
| --- | --- |
| Новый тип вопроса | `shared/src/content.ts` (схема + `toPublicQuestion`) → `server/src/grading.ts` → `web/src/components/QuestionView.tsx` |
| Новый источник документов (E-class, Google Drive…) | реализовать `SourceAdapter` в `ingest/src/adapters.ts`; pipeline не меняется |
| Новый формат файла | `ingest/src/extract.ts` — функция, возвращающая `parts[]` с номерами |
| Новый тип документа | `DocKind` в shared + правило в `ingest/src/classify.ts` |
| Новая проверка контента | `scripts/lib/content.ts` + тест в `scripts/test/` |
| Вход через Telegram | `User.telegramId` уже в схеме; добавить модуль `server/src/modules/auth.ts`, который связывает анонимного пользователя с Telegram |

Принцип: один модуль — один файл, пока файл не превысит ~300 строк. Абстракции появляются, когда у них есть второй потребитель.

## 6. Безопасность

- Анонимная сессия — httpOnly cookie `darslo_uid` с HMAC-подписью (`SESSION_SECRET`), `SameSite=Lax`, `Secure` — когда запрос пришёл по HTTPS (`req.secure` через `trust proxy` и `X-Forwarded-Proto`; локальный Docker работает по http). Пользователь создаётся лениво, при первом действии.
- Правильные ответы не уходят клиенту до ответа: API отдаёт `PublicQuestion`.
- Ввод проверяется Zod-схемой на каждом endpoint. Лимит тела запроса — 100 KB.
- Сообщения об ошибках: rate limit 5 за 10 минут с одного IP (в памяти процесса).
- Админка — Basic auth (`ADMIN_PASSWORD`). Если пароль не задан, админка выключена.
- nginx: заголовки безопасности (`X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy`).
- Секреты только в `.env`, а он в `.gitignore`. В репозитории — только `.env.example` с плейсхолдерами.
- Оригиналы документов (`storage/`, `*.pdf`, `*.docx`, `*.pptx`) не коммитятся.

## 7. Локальный запуск

Весь стек — `docker compose up --build` (Postgres 17 + API + nginx, миграции при старте, данные в volume `pgdata`). Для разработки с hot reload — только БД из compose (`docker compose up -d postgres`, порт `127.0.0.1:54329`) и `npm run dev`. Prisma Dev (PGlite) больше не используется. Подробнее — [DEPLOYMENT](DEPLOYMENT.md).

## 8. Допущения

- [Допущение] Один экземпляр сервера на MVP. Нагрузка — сотни студентов, не тысячи одновременно.
- [Допущение] Bundle целиком помещается в память. 3 курса — это единицы мегабайт.
- [Допущение] `tsx` в production приемлем для MVP. Сборка в JS (`tsc`/esbuild) — когда понадобится быстрый старт.

## 9. Открытые вопросы

1. Rate limit в памяти не работает на нескольких экземплярах. Если их станет больше одного — перенести в nginx (`limit_req`) или Redis.
2. Нужен ли staging-стенд до production (см. [DEPLOYMENT.md](DEPLOYMENT.md))?
