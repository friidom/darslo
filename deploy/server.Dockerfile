# API: Express + Prisma. Контент собирается в prod-режиме (только approved, без демо).
FROM node:24-alpine
WORKDIR /app

COPY package.json package-lock.json ./
COPY shared/package.json shared/
COPY ingest/package.json ingest/
COPY server/package.json server/
COPY web/package.json web/
RUN npm ci --workspace server --workspace shared --include-workspace-root

COPY tsconfig.base.json ./
COPY shared shared
COPY scripts scripts
COPY content content
COPY server server
RUN npm run content:prod && cd server && npx prisma generate

ENV NODE_ENV=production PORT=4000
EXPOSE 4000
USER node
CMD ["sh", "-c", "cd server && npx prisma migrate deploy && npx tsx src/index.ts"]
