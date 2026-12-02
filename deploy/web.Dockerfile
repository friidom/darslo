# Frontend: Vite build → статические файлы в nginx, /api проксируется на server.
FROM node:24-alpine AS build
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

FROM nginx:1.29-alpine
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/web/dist /usr/share/nginx/html
