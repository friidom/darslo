# Deployment strategy — Darslo

> v0.1 · 2026-12-02

## 1. Подтверждено

- **В production (AWS) ничего не разворачивается без явного одобрения команды.** Сейчас ничего не развёрнуто.
- CI только проверяет код, деплоя в нём нет.
- Секреты в репозиторий не попадают: `.env` в `.gitignore`, в Git только `.env.example`.

## 2. Локально

```bash
cp .env.example .env              # задайте SESSION_SECRET (≥ 16 символов)
npm install
docker compose up -d postgres     # или: npm run db:dev (без Docker, печатает DATABASE_URL)
npm run db:migrate
npm run dev                       # content:build + API :4000 + web :5173
```

## 3. Полный стек в Docker (как на сервере)

```bash
docker compose --profile app up -d --build    # postgres + server + web(nginx) → http://127.0.0.1:8080
```

- `deploy/server.Dockerfile`: Node 24, `content:prod` (только одобренный контент, без демо), `prisma generate`. При старте — `prisma migrate deploy`.
- `deploy/web.Dockerfile`: `vite build` → nginx. nginx отдаёт SPA и проксирует `/api` на `server:4000`.
- Порты открыты только на `127.0.0.1`.

**Не проверено:** Docker не был запущен на машине разработки 2026-12-02.

## 4. Переменные окружения

| Переменная | Обязательна | Назначение |
| --- | --- | --- |
| `DATABASE_URL` | да | строка подключения PostgreSQL |
| `SESSION_SECRET` | да | ключ подписи cookie, ≥ 16 символов, случайный |
| `ADMIN_PASSWORD` | нет | пароль admin API. Не задан — админка выключена |
| `PORT` | нет | порт API (4000) |
| `CONTENT_BUNDLE` | нет | путь к bundle (по умолчанию `content/.build/bundle.json`) |
| `POSTGRES_PASSWORD` | для compose | пароль БД в docker compose |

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
