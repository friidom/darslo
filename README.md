# Darslo

Платформа подготовки к финальным экзаменам университета: roadmap курса, короткие уроки с терминами и чекпоинтами, практика с мгновенным разбором и симулятор экзамена в реальном формате.

> **Статус (2026-12-02):** основа проекта готова и работает локально на **демо-данных**. Реальных курсов пока нет: они добавляются по [docs/FIRST_COURSE_GUIDE.md](docs/FIRST_COURSE_GUIDE.md). В production ничего не развёрнуто.

## Быстрый старт

Нужно: Node.js 24 LTS (`.nvmrc`), npm 10+, Docker (или `prisma dev` без Docker).

```bash
npm install
cp .env.example .env                 # задайте SESSION_SECRET (≥ 16 символов)
docker compose up -d postgres        # без Docker: npm run db:dev и DATABASE_URL из его вывода — в .env
npm run db:migrate
npm run dev                          # API http://localhost:4000 · web http://localhost:5173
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
