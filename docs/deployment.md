# Reliability and deployment preparation — Stage 7

The shared React storefront is served at `/`, `/index.html` and `/store/`. Responsive browser review is recorded in `artifacts/responsive-review.md` locally. UPI QR payments require manual verification; `VITE_DEMO_MODE=true` disables live payment links in a demo build. For the disposable Render client-demo setup, see `render-client-demo.md`. No successful external application deployment has been verified yet.

## Runtime behavior

- `GET /api/v1/health/live` reports process liveness. `GET /api/v1/health/ready` checks storage, and in production also checks that the frontend build exists. Responses reveal no credentials or filesystem paths.
- `OMART_STORAGE_MODE=local` explicitly selects local JSON snapshots. `mongo` requires a usable `MONGODB_URI` and stops startup if it cannot connect. Development-only `auto` preserves the existing fallback behavior. Production rejects `auto`; it never silently switches to an unrelated local catalog.
- Production requires `OMART_PUBLIC_ORIGIN` with the real HTTPS origin. Browser mutations from other origins are rejected. API scripts without Origin headers still rely on endpoint authentication.
- `OMART_DATA_DIR` selects the persistent data directory. Existing local state is structurally validated before use; invalid state does not silently become demo data. Production starts with no demo catalog on an empty store unless `OMART_SEED_DEMO=1` is intentionally set.
- Local snapshot writes flush the temporary file before atomic replacement. Shutdown stops accepting new requests, lets existing requests drain, waits for queued writes and then closes MongoDB. A 15-second timer closes remaining HTTP connections; deployment managers should allow at least 25 seconds before force-killing the process.
- Request parsing enforces JSON objects, UTF-8 handling, content type and a 1 MB body limit. Connections have header/request timeouts.
- HTML is served with `no-cache`; versioned frontend bundles use immutable caching. Responses include no-sniff, frame-denial and referrer headers.
- Forwarded client IPs are trusted only from explicit peer IP addresses in `OMART_TRUSTED_PROXY_IPS`. Nginx overwrites the forwarded value in the supplied template. Do not use wildcards. With no trusted peers, rate limiting uses the direct connection IP; behind a proxy that groups clients into one bucket.

## Cached browsing

The React catalog uses an 8-second request timeout. A successful public catalog fetch may be saved in browser storage. On a network/server failure, a valid cache up to seven days old can be shown with a saved-at timestamp and a reconnect notice.

Cached product pages, catalog add buttons, checkout and the cart's checkout action are disabled for ordering until live data returns. Existing carts and submitted-request drafts stay on the device. Returning online/focusing the tab retries the live catalog. Authentication/data-validation failures do not silently fall back to cache. Admin data, partner credentials, order details and server writes are never handled as a mock offline backend.

This is cached browsing for an already-loaded/previously cached app, not a service-worker guarantee that a brand-new offline visit can load the whole website. No queued order or partner submission is sent automatically on reconnect.

## Backup and restore — local mode only

These backup files contain contact/order data. Keep them outside public hosting/source control and retain a copy off the application machine. The default `backups/` and local state are ignored by Git and the Docker build context.

Create a backup of the data directory actually used by the server:

```powershell
npm run backup:local -- --data-dir .\data --output-dir .\backups
```

The result contains a validated snapshot, creation timestamp and checksum. It does not include `.env` secrets. An initial catalog-only backup is possible before the first durable state write; such a snapshot has no historical orders.

Check a backup without changing data:

```powershell
npm run restore:local -- --file .\backups\BACKUP.json --data-dir .\data
```

To apply a verified backup, stop the server first, then explicitly run:

```powershell
npm run restore:local -- --file .\backups\BACKUP.json --data-dir .\data --apply --server-stopped
```

`--server-stopped` is an operator assertion, not automatic process detection. The tool preserves the previous state in `data/restore-safety/` before replacement; even a corrupt original is kept as an unverified raw copy. Existing backups are never overwritten. Restart and inspect the storefront, admin, requests and partner records afterward. MongoDB requires its own database-native backup/restore procedure; this tool must not be mistaken for a MongoDB export.

## Local checks

```powershell
npm test
npm run health
```

The test command builds first. The full suite has 28 test groups, using temporary files/servers. Checks include the existing commerce/partner tests plus health responses, origin rejection, request limits, production configuration, cache behavior, checksum verification, dry-run restore and corrupt-original preservation. No live backup restoration was executed.

## Prepared deployment files

- `Dockerfile`: builds Vite, installs only runtime dependencies in the final image, runs Node as the non-root `node` user, and includes a readiness health check.
- `compose.yaml`: one application instance, loopback-bound port 3000, persistent data/backup volumes, and a 25-second shutdown allowance. It requires explicit storage mode and public origin values from local environment configuration.
- `.env.example`: blank secret/configuration template. Keep the existing real `.env` private; do not replace it blindly.
- `deploy/nginx.omart.conf`: HTTPS reverse-proxy template, with placeholder domain/certificate paths. Replace these for the chosen host/domain before enabling it.

Docker and Nginx are not available in this execution environment, so these templates have not been container-built or server-validated here. Validate them on the target host before rollout. Build files reference shared `/img` and root image assets, which are included by the Docker runtime stage.

## Rollout sequence and remaining limits

1. Choose the host/domain and a single-instance persistence mode. Take and verify a backup of current local data, or arrange a native MongoDB backup.
2. Run the documented browser review on desktop and mobile: catalog filtering, images, pack links, shared cart, order submission/retry/tracking, admin save conflicts and partner approval/quote/proposal flow.
3. Configure the private admin password, HTTPS origin, persistent storage and explicit trusted proxy peers. Check volume ownership and writable paths using the non-root runtime user.
4. Build/test the container and reverse proxy on the target host. Restore approved data while the app is stopped, then check readiness and representative stored records.
5. Exercise a controlled test request and its cancellation, an admin update and a partner application without contacting third parties or taking payments. Verify backups and restore again against a separate disposable directory.
6. Decide separately whether `/store/` should become the main homepage. Keep rollback assets and backups before cutover.

The currently supported topology is one Node process with persistent storage. Session maps and rate limits are process-local. MongoDB still uses conditional reservations plus compensation for multi-document operations, not fully crash-atomic transactions; its transaction/migration review remains a gate before a production MongoDB rollout. Multi-instance scaling, certificate/license verification, account/key recovery, automated notifications, shipping/tax rules and payment processing have not been added. These limitations are not resolved by a successful health probe.

Reference documentation: [Vite production builds](https://vite.dev/guide/build.html), [Docker multi-stage builds](https://docs.docker.com/build/building/multi-stage/).
