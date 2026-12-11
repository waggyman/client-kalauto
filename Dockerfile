# Builds the static pages, then serves them with Caddy. The image keeps the /kalauto prefix
# (dist/kalauto/...), so the shared edge Caddy proxies /kalauto* here without stripping it.
FROM node:22-alpine AS build
WORKDIR /app
COPY build.mjs ./
COPY src ./src
ARG BASE_URL=https://client.bizpace.cloud/kalauto
RUN BASE_URL=$BASE_URL node build.mjs

FROM caddy:2-alpine
COPY deploy/Caddyfile /etc/caddy/Caddyfile
COPY --from=build /app/dist /srv
