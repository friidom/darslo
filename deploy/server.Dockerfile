# API: Express + Prisma. Контент валидируется и собирается при сборке образа.
# По умолчанию — все курсы, кроме демо, включая черновики (в интерфейсе они помечены как непроверенные).
# Для публичного продакшена: --build-arg CONTENT_FLAGS=--prod (только approved).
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

COPY --chmod=755 deploy/server-entrypoint.sh /usr/local/bin/darslo-server
RUN mkdir -p /data && chown node:node /data
ENV NODE_ENV=production PORT=4000
EXPOSE 4000
USER node
CMD ["darslo-server"]
