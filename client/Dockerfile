# syntax=docker/dockerfile:1.7

FROM node:26-alpine AS builder
WORKDIR /workspace

RUN npm install --global --ignore-scripts pnpm@12.25.1

COPY .npmrc package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY client/package.json ./client/package.json
COPY server/package.json ./server/package.json

RUN pnpm install --frozen-lockfile --ignore-scripts

COPY client/index.html client/tsconfig.json client/tsconfig.node.json client/vite.config.ts ./client/
COPY client/src ./client/src

RUN pnpm --filter @datamole/react-assignment-client build

FROM nginxinc/nginx-unprivileged:1.27-alpine AS prod

COPY --chown=nginx:nginx client/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder --chown=nginx:nginx /workspace/client/dist /usr/share/nginx/html

USER nginx
EXPOSE 8080

HEALTHCHECK --interval=10s --timeout=3s --start-period=5s --retries=3 \
    CMD wget -qO- http://127.0.0.1:8080/ >/dev/null || exit 1
