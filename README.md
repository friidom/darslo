# Darslo

Платформа подготовки к финальным экзаменам университета: roadmap курса, короткие уроки с терминами и чекпоинтами, практика с мгновенным разбором и симулятор экзамена в реальном формате.

> **Статус (2026-12-04):** MVP работает локально. Курсы: **System Analysis (SOC3070)**, **Database (SOC3020)**, **Computer Algorithm (SOC3030)**. Весь учебный контент — **AI-assisted черновики** по материалам E-class: в интерфейсе они помечены как непроверенные, ничего не одобрено. Даты экзаменов не подтверждены. В production ничего не развёрнуто.

## Запуск

Нужен только [Docker Desktop](https://www.docker.com/products/docker-desktop/) (запущенный). Из корня репозитория:

```bash
docker compose up --build
```

Откройте **http://localhost:8080**. Первая сборка — несколько минут, потом быстрее.

- Поднимаются три контейнера: `postgres` → `server` (API) → `web` (nginx + фронтенд). Каждый ждёт, пока предыдущий станет healthy.
- Миграции БД применяются автоматически при старте `server` (`prisma migrate deploy`: только новые миграции, данные не сбрасываются).
- Прогресс и попытки хранятся в Docker volume `pgdata` и **сохраняются между перезапусками**.
- Файл `.env` не нужен. Чтобы сменить порт или пароли — см. `.env.example`.

| Действие | Команда |
| --- | --- |
| Остановить | `Ctrl+C` или `docker compose down` (данные остаются) |
| Запустить в фоне | `docker compose up --build -d` |
| Логи | `docker compose logs -f server` |
| Обновить после правки контента или кода | `docker compose up --build` |
| **Стереть все данные** (прогресс, попытки) | `docker compose down -v` |

Порт занят? `WEB_PORT=3000 docker compose up --build` → http://localhost:3000.

Первая сборка упала с сетевой/DNS-ошибкой (`DNS: transient error`, `unable to select packages`) сразу после запуска Docker Desktop? Просто запустите команду ещё раз.

## Разработка (необязательно)

Для hot reload фронтенда и API на хосте — Node.js 24 LTS (`.nvmrc`), npm 10+. Postgres берётся из того же `docker compose` (порт `127.0.0.1:54329`).

Менеджер пакетов — **только npm** (workspaces: `shared`, `ingest`, `server`, `web`). Один `package-lock.json` в корне; `npm install` запускать только из корня; зависимость в пакет — `npm install <pkg> -w <пакет>`. Подробнее — [TECHNICAL_ARCHITECTURE](docs/TECHNICAL_ARCHITECTURE.md#менеджер-пакетов-npm-workspaces-утверждено-2026-12-02).

```bash
npm install
cp .env.example .env                 # задайте SESSION_SECRET (≥ 16 символов)
docker compose up -d postgres        # только БД
npm run db:migrate
npm run dev                          # API http://localhost:4000 · web http://localhost:5173 (виден и демо-курс)
```

## Команды

| Команда | Что делает |
| --- | --- |
| `npm run dev` | собрать контент, запустить API и web |
| `npm run content:check` | проверить контент (схема, ссылки, источники, ревью) |
| `npm run content:prod` | prod-сборка: только одобренный контент, без демо |
| `npm run course:new -- <id>` | новый курс из шаблона |
| `npm run ingest -- add <файлы> --course <id>` | загрузить документы: текст по страницам, dedup, манифест |
| `npm run ingest -- export <id>` | весь текст курса со страницами — для анализа Shepard |
| `npm run typecheck` · `npm test` | типы · тесты |
| `npm run build` | prod-сборка web |

## Структура

```
shared/   Zod-схемы контента и общие типы      server/  Express 5 API + Prisma (PostgreSQL)
scripts/  сборка и проверка контента           web/     React 19 + Vite + Tailwind 4
ingest/   извлечение текста из документов      content/ курсы: _template, _demo, courses/
storage/  оригиналы документов (не в Git)      docs/    документация
```

## Правила проекта

1. **Ничего не выдумывать.** Даты, форматы и темы экзамена — только из документов, со ссылкой на страницу. Неизвестное — `null` / `unverified`.
2. **AI пишет черновики, человек одобряет.** Контент с `origin: ai-assisted` публикуется только после `review.status: approved` с именем ревьюера.
3. **ID неизменяемы.** Снять с публикации — `retired`, удалять нельзя.
4. **Секреты и оригиналы — не в Git.** `.env`, `storage/`, PDF/DOCX/PPTX исключены в `.gitignore`.
5. **Материалы преподавателей — только с разрешения** (`publishable: false` по умолчанию).
6. **Production — только по явному решению команды.**

## Документация

| Документ | О чём |
| --- | --- |
| [PRODUCT_SPEC](docs/PRODUCT_SPEC.md) | решения D1–D10, функции MVP, вне MVP |
| [TECHNICAL_ARCHITECTURE](docs/TECHNICAL_ARCHITECTURE.md) | монорепозиторий, поток данных, стек, расширение |
| [DATABASE_SCHEMA](docs/DATABASE_SCHEMA.md) | модели Prisma, миграции |
| [API_SPECIFICATION](docs/API_SPECIFICATION.md) | endpoints, форматы, оценивание |
| [FRONTEND_ARCHITECTURE](docs/FRONTEND_ARCHITECTURE.md) | маршруты, компоненты, данные |
| [DESIGN_SYSTEM](docs/DESIGN_SYSTEM.md) | палитра, типографика, компоненты, доступность |
| [CONTENT_SCHEMA](docs/CONTENT_SCHEMA.md) | формат курса, уроков, вопросов, проверки |
| [PDF_INGESTION](docs/PDF_INGESTION.md) | загрузка документов, страницы, OCR |
| [ECLASS_INTEGRATION](docs/ECLASS_INTEGRATION.md) | варианты получения материалов из E-class, адаптеры |
| [TESTING_STRATEGY](docs/TESTING_STRATEGY.md) | что и как проверяется, что не проверено |
| [DEPLOYMENT](docs/DEPLOYMENT.md) | локально, Docker, план production |
| [IMPLEMENTATION_ROADMAP](docs/IMPLEMENTATION_ROADMAP.md) | план до 9 декабря |
| [FIRST_COURSE_GUIDE](docs/FIRST_COURSE_GUIDE.md) | **как добавить первый реальный курс** |
| [NAMING](docs/NAMING.md) | почему Darslo |
