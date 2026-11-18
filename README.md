# OMart

OMart is a React storefront with a Node.js backend for customer accounts, product reviews, retail orders, wholesale operations, vendor submissions and an admin suite.

## Run locally

Requires Node.js 22.12 or later.

1. Run `npm ci`.
2. Copy `.env.example` to `.env` and set `OMART_ADMIN_PASSWORD` to a unique password of at least 12 characters.
3. For local development, set `OMART_STORAGE_MODE=local`.
4. Run `npm run build`, then `npm start`.
5. Open `http://localhost:3000/`.

The same storefront is available at `/`, `/index.html` and `/store/`. Admin operations are at `/store/?admin=1`; customer, wholesale and vendor access is available through the account and partner pages. The public catalog is initialized with sample products for local development on a fresh store.

## Development and checks

Run `npm run dev` alongside the backend for frontend development. Run `npm test` for the production build and test suite. Tests use a sample catalog and temporary stores, not live customer or order data.

## Hosting

The complete application requires a Node.js runtime, persistent database storage and persistent upload storage. A static frontend upload alone does not activate the backend workflows. See `docs/deployment.md` and `.env.example` for runtime settings. Production requires an explicit storage mode and HTTPS public origin. An empty production store starts without sample products unless `OMART_SEED_DEMO=1` is explicitly selected.

For a free disposable client demonstration with all account roles, use `docs/render-client-demo.md`. Its Render launcher uses isolated temporary data and its demo build disables live payment links. It does not provide durable storage for a live store.

## Private files

Keep `.env`, `.local/`, `data/`, `media/`, backups, logs and generated previews out of source control. These contain credentials, customer records or runtime files. Configure deployment secrets in the hosting provider rather than committing them. Use separate demo accounts and data for client demonstrations.
