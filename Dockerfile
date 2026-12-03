FROM node:22-alpine AS manifests
WORKDIR /app
COPY --chown=node:node package.json package-lock.json ./
COPY --chown=node:node apps/api/package.json ./apps/api/
COPY --chown=node:node apps/web/package.json ./apps/web/
COPY --chown=node:node packages/shared/package.json ./packages/shared/

FROM manifests AS build
RUN npm ci --no-audit --no-fund
COPY tsconfig.base.json ./
COPY apps/ ./apps/
COPY packages/ ./packages/

FROM build AS build-api
RUN npm run build -w @aethelyn/shared && npm run build -w @aethelyn/api

FROM build AS build-web
RUN npm run build -w @aethelyn/shared && npm run build -w @aethelyn/web

FROM nginxinc/nginx-unprivileged:stable-alpine AS web
COPY --chown=nginx:nginx infra/nginx.conf /etc/nginx/conf.d/default.conf
COPY --chown=nginx:nginx --from=build-web /app/apps/web/dist/ /usr/share/nginx/html/
EXPOSE 8080

# Railway builds the final stage by default. Compose selects each target by name.
FROM manifests AS api
ENV NODE_ENV=production
ENV API_HOST=0.0.0.0
RUN npm ci --omit=dev -w @aethelyn/api -w @aethelyn/shared --no-audit --no-fund \
    && npm cache clean --force
COPY --chown=node:node --from=build-api /app/packages/shared/dist ./packages/shared/dist
COPY --chown=node:node --from=build-api /app/apps/api/dist ./apps/api/dist
COPY --chown=node:node --from=build-api /app/apps/api/migrations ./apps/api/migrations
USER node
EXPOSE 3000
CMD ["node", "apps/api/dist/server.js"]
