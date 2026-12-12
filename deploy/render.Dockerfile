# Render: один сервис — API и собранный web на одном домене (WEB_DIST). Контент собирается при сборке образа.
# Локальный docker compose использует deploy/server.Dockerfile и deploy/web.Dockerfile — здесь они не меняются.

# Сборка web (vite) — статические файлы попадают в финальный образ.
FROM node:24-alpine AS web
WORKDIR /app
COPY package.json package-lock.json ./
COPY shared/package.json shared/
COPY ingest/package.json ingest/
COPY server/package.json server/
COPY web/package.json web/
RUN npm ci --workspace web --workspace shared --include-workspace-root
COPY tsconfig.base.json ./
COPY shared shared
COPY web web
RUN npm run build -w web

# API: Express + Prisma + контент; web раздаётся отсюда же.
FROM node:24-alpine
RUN apk add --no-cache openssl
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
ARG CONTENT_FLAGS=--no-demo
RUN npm run content:build -- $CONTENT_FLAGS && cd server && npx --no-install prisma generate
COPY --from=web /app/web/dist /app/web/dist

COPY --chmod=755 deploy/server-entrypoint.sh /usr/local/bin/darslo-server
RUN mkdir -p /data && chown node:node /data
ENV NODE_ENV=production PORT=4000 WEB_DIST=/app/web/dist
EXPOSE 4000
USER node
CMD ["darslo-server"]
