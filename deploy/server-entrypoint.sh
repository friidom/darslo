#!/bin/sh
# Старт API в контейнере: секрет cookie → миграции → сервер.
set -e

if [ -z "$SESSION_SECRET" ]; then
  # ponytail: секрет создаётся один раз и хранится в volume /data; задайте SESSION_SECRET в .env, чтобы управлять им явно
  [ -s /data/session-secret ] || node -e "process.stdout.write(require('crypto').randomBytes(32).toString('hex'))" > /data/session-secret
  SESSION_SECRET=$(cat /data/session-secret)
  export SESSION_SECRET
fi

cd /app/server
# migrate deploy применяет только новые миграции и никогда не сбрасывает данные
npx --no-install prisma migrate deploy
exec node --import tsx src/index.ts
