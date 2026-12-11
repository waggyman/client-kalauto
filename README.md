# kalAuto

Static site for kalAuto (car batteries delivered and fitted on the spot, 24 h), served at
`https://client.bizpace.cloud/kalauto`. Product context: `PRODUCT.md`.

## Build

```sh
node build.mjs          # writes dist/kalauto/… (Node 22, no dependencies)
cd dist && python3 -m http.server 8765   # open http://127.0.0.1:8765/kalauto/
```

Content lives in `src/data.mjs` (areas, topics, car → battery list), the page templates in `build.mjs`,
styles and the order-form script in `src/assets/`.

- **Domain move:** set `BASE_URL` (Docker build arg / env) or `SITE.baseUrl` in `src/data.mjs`. Canonicals,
  sitemap, JSON-LD and the output folder all follow it. Then 301-redirect the old `/kalauto` path.
- **Car → battery list** (`CARS` in `src/data.mjs`) is a draft: the technician must check it.

## Deploy

Same pattern as the other Bizpace apps: GitHub Actions builds the image, ships it over SSH and starts it in
`/opt/apps/kalauto` on the shared `edge` network. The image keeps the `/kalauto` prefix.

One-time setup:

1. **Caddy** (`/opt/infra` Caddyfile), then reload Caddy:

   ```caddy
   client.bizpace.cloud {
   	handle /kalauto* {
   		reverse_proxy kalauto:80
   	}
   }
   ```

   If a `client.bizpace.cloud` block already exists, add only the `handle` block inside it.
2. **GitHub secrets** on this repo: `VPS_HOST`, `VPS_USER`, `VPS_SSH_KEY`, `VPS_KNOWN_HOSTS` (same values as
   the other apps). Without them pushes only run the build check.

Logs: `cd /opt/apps/kalauto && ./dc logs -f web`.
