# Deployment strategy — Darslo

> v0.1 · 2026-12-02

## 1. Подтверждено

- **В production (AWS) ничего не разворачивается без явного одобрения команды.** Сейчас ничего не развёрнуто.
- CI только проверяет код, деплоя в нём нет.
- Секреты в репозиторий не попадают: `.env` в `.gitignore`, в Git только `.env.example`.

## 1a. Render (выбранный хостинг, решение пользователя)

- Конфиг: `render.yaml` (Blueprint) и `deploy/render.Dockerfile`. Один Docker-сервис `darslo` (API и собранный web на одном домене) и управляемый Postgres `darslo-db`.
- Создание: Render → New → Blueprint → выбрать репозиторий. `SESSION_SECRET` и `ADMIN_PASSWORD` генерирует Render, видны в Environment сервиса. Смена `SESSION_SECRET` разлогинит всех.
- Регион `singapore` задан в `render.yaml` и для сервиса, и для базы. Регион нельзя поменять после создания, а сервис и база в разных регионах не видят друг друга по внутреннему URL.
- Планы платные: бесплатный Postgres удаляется через 30 дней, бесплатный web засыпает через 15 минут. Цены проверьте на странице тарифов Render.
- Контент: по умолчанию `--no-demo`, то есть вопросы-черновики (`review: draft`) видны и помечены как непроверенные. Если нужны только одобренные: в `deploy/render.Dockerfile` поставьте `ARG CONTENT_FLAGS=--prod` (тогда экзамен EC будет пустым).
- Проверка сервиса: `/api/health` (healthCheckPath).
- В этой среде Docker-образ не собирался (сокет Docker недоступен из песочницы). Проверены эквивалентные шаги: typecheck, тесты, сборка web, запуск API с `WEB_DIST` и маршруты SPA/API/ассетов.

## 2. Локально — одна команда

```bash
docker compose up --build         # postgres + server + web(nginx) → http://localhost:8080
```

- Порядок старта по healthcheck: `postgres` (healthy) → `server` (healthy, `/api/health`) → `web`.
- `deploy/server.Dockerfile`: Node 24, `content:build --no-demo` (все курсы, кроме демо, вместе с черновиками — в интерфейсе они помечены), `prisma generate`. Старт — `deploy/server-entrypoint.sh`: `SESSION_SECRET` (генерируется один раз и хранится в volume `serverdata`; compose его намеренно не передаёт, чтобы dev-значение из `.env` не подменило секрет и не разлогинило пользователей) → `prisma migrate deploy` (только новые миграции, без сброса данных) → API.
- `deploy/web.Dockerfile`: `vite build` → nginx. nginx отдаёт SPA и проксирует `/api` на `server:4000`.
- Данные: volume `pgdata` (Postgres) и `serverdata` (секрет cookie). `docker compose down` их сохраняет, `docker compose down -v` удаляет.
- Порты открыты только на `127.0.0.1`: web `8080`, Postgres `54329` (для `npm run dev` и psql).

**Проверено 2026-12-04** (Docker Desktop, macOS arm64): чистый старт с применением миграции, повторный старт с «No pending migrations», прогресс и cookie-сессия после `down` → `up --build` сохраняются.

Разработка с hot reload (необязательно): `docker compose up -d postgres`, `cp .env.example .env`, `npm run db:migrate`, `npm run dev` (API :4000, web :5173, виден и демо-курс).

## 3. Сборка для публичного продакшена

В Docker по умолчанию попадают черновики — это локальный MVP для команды. Для публичного сервера контент собирается только из одобренного:

```bash
docker compose build --build-arg CONTENT_FLAGS=--prod server
```

## 4. Переменные окружения

В Docker все необязательны (значения по умолчанию в `docker-compose.yml`); их можно задать в `.env` рядом с ним.

| Переменная | Где | Назначение |
| --- | --- | --- |
| `POSTGRES_PASSWORD` | compose | пароль БД (`darslo`). Задавать до первого запуска: после создания `pgdata` смена ломает вход в БД (нужен `down -v`, данные сотрутся) |
| `SESSION_SECRET` | dev | ключ подписи cookie, ≥ 16 символов, для `npm run dev`. В Docker не задаётся: генерируется и хранится в `serverdata` (удаление volume = новый секрет, все сессии сбрасываются) |
| `ADMIN_PASSWORD` | оба | пароль admin API. Не задан — админка выключена |
| `WEB_PORT` / `POSTGRES_PORT` | compose | порты на хосте (`8080` / `54329`) |
| `DATABASE_URL` | dev | строка подключения PostgreSQL (в Docker задаётся compose) |
| `PORT`, `CONTENT_BUNDLE` | dev | порт API (4000), путь к bundle |

## 5. Предлагаемый production (требует одобрения)

Вариант для MVP: один экземпляр EC2 / Lightsail + docker compose + бэкап БД, либо RDS PostgreSQL, если бюджет позволяет. TLS — через Caddy или nginx + Let's Encrypt. Регион — ближайший к Узбекистану (например, `eu-central-1`).

Чек-лист перед запуском:

1. Решение команды о деплое, бюджете и регионе — письменно.
2. `npm run content:prod` без ошибок. В prod только одобренные темы.
3. Секреты сгенерированы на сервере, не в репозитории.
4. Ежедневный бэкап БД (`pg_dump`), восстановление проверено.
5. `npm audit` разобран.
6. Домен и TLS.
7. Миграции проверены на PostgreSQL 17.

## 6. Обновление контента в production

Контент меняется через Git: merge в `main` → сборка образа (`content:prod`) → перезапуск. Пользовательские данные не затрагиваются, старые попытки остаются читаемыми.

## 7. Допущения

- [Допущение] Одного экземпляра хватит на MVP.

## 8. Открытые вопросы

1. AWS-аккаунт: чей он, какой бюджет, кто имеет доступ?
2. Домен: нужен ли к 9 декабря?
3. Нужен ли staging?
