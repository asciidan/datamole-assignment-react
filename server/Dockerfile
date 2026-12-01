# syntax=docker/dockerfile:1.7

FROM node:26-alpine AS builder
WORKDIR /workspace

RUN npm install --global --ignore-scripts pnpm@12.25.1

COPY .npmrc package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY server/package.json ./server/package.json
COPY client/package.json ./client/package.json

RUN pnpm install --frozen-lockfile --ignore-scripts

COPY server/tsconfig.json ./server/tsconfig.json
COPY server/src ./server/src

RUN pnpm --filter @datamole/react-assignment-server build \
    && pnpm --filter @datamole/react-assignment-server deploy --prod --legacy --ignore-scripts /deploy

FROM node:26-alpine AS prod
WORKDIR /app

ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=3000 \
    DB_PATH=/data/db.json \
    SEED_DB_PATH=/app/seed/db.json \
    OPENAPI_PATH=/app/api/openapi.yaml

RUN mkdir -p /app/api /app/seed /data && chown -R node:node /app /data

COPY --from=builder --chown=node:node /deploy/package.json /app/package.json
COPY --from=builder --chown=node:node /deploy/node_modules /app/node_modules
COPY --from=builder --chown=node:node /workspace/server/dist /app/dist
COPY --chown=node:node api/openapi.yaml /app/api/openapi.yaml
COPY --chown=node:node server/db.json /app/seed/db.json

USER node
EXPOSE 3000

HEALTHCHECK --interval=10s --timeout=3s --start-period=5s --retries=3 \
    CMD node -e 'fetch("http://127.0.0.1:3000/health").then((r) => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))'

CMD ["node", "/app/dist/index.js"]
