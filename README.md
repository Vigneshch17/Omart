# O’Mart Organic

O’Mart is a React storefront and Node.js commerce application for pantry products, customer orders, wholesale purchasing and vendor submissions.

[Live storefront](https://omart.onrender.com/store/)

## Features

- Responsive homepage with category browsing, selected bestsellers and a featured millet collection.
- Dedicated catalog screen, search, category filters and product detail pages.
- Product galleries, pack variants with individual SKUs, stock availability, customer ratings and review photos.
- Customer signup and sign-in using email verification codes, plus cart, wishlist, checkout and order tracking.
- Razorpay checkout with server-side payment verification and signed webhooks, plus configurable manual payment options.
- Wholesale and vendor access through email codes. Business applications require admin approval; qualification and facility checks can further gate submissions.
- Admin catalog and order management, partner review, and separate media and delivery staff workflows.
- Motion-powered category interactions, a scrolling category/product ribbon and an illustrated human journey with camera movement. The journey uses still artwork, not live video.

## Technology

React 18, Vite, Motion, Node.js ES modules, MongoDB and Sharp. The backend serves the built frontend and application APIs. The optional MongoDB connection can use Atlas.

## Run locally

Requires Node.js **22.12 or later** and npm.

```powershell
npm ci
Copy-Item .env.example .env
```

Edit `.env` before starting:

- Set a unique `OMART_ADMIN_PASSWORD` of at least 12 characters.
- Use `OMART_STORAGE_MODE=local` for a local file-backed store, or `mongo` with `MONGODB_URI` for MongoDB.
- Configure email delivery to test customer signup and email-code login.

```powershell
npm run build
npm start
```

Open **http://localhost:3000/store/**. The same storefront is served at `/` and `/index.html`.

For frontend development, keep the backend running and start a second terminal:

```powershell
npm run dev
```

Open **http://localhost:5173/store/**. Vite proxies API and media requests to port 3000. Port 3000 serves the production build; run `npm run build` after frontend edits if you are previewing there.

## Application entry points

| Screen | Path |
| --- | --- |
| Homepage | `/store/` |
| Full catalog | `/store/#shop` |
| Customer login | `/store/?account=login` |
| Customer signup | `/store/?account=signup` |
| Wholesale desk | `/store/?partners=1&role=wholesaler` |
| Vendor desk | `/store/?partners=1&role=supplier` |
| Order tracking | `/store/?track=1` |
| Admin operations | `/store/?admin=1` |

Customer and partner login use email codes. Admin, delivery and media staff have separate password-based access. No customer or partner demo accounts are automatically provisioned. See [staff setup](docs/staff-dashboards.md) for staff credentials and permissions.

## Configuration

Use [.env.example](.env.example) as the configuration reference. Store real values only in `.env` locally or in your hosting provider’s secret settings.

| Area | Settings |
| --- | --- |
| Server | `PORT`, `OMART_PUBLIC_ORIGIN`, `OMART_ADMIN_PASSWORD` |
| Database | `OMART_STORAGE_MODE`, `MONGODB_URI`, `OMART_DATA_DIR` |
| Email | `OMART_EMAIL_PROVIDER`, `OMART_MAIL_FROM`, optional `OMART_MAIL_REPLY_TO` |
| Brevo | `OMART_BREVO_API_KEY` with provider `brevo` |
| Resend | `OMART_RESEND_API_KEY` with provider `resend` |
| SMTP | `OMART_SMTP_HOST`, `OMART_SMTP_PORT`, `OMART_SMTP_USER`, `OMART_SMTP_PASSWORD` |
| Razorpay | `OMART_RAZORPAY_KEY_ID`, `OMART_RAZORPAY_KEY_SECRET`, `OMART_RAZORPAY_WEBHOOK_SECRET` |
| Browser payment options | `VITE_DEMO_MODE`, `VITE_UPI_ID`, `VITE_UPI_NAME` |

`VITE_` settings are public and applied at build time. Never put private API keys in them. Rebuild after changing browser settings. Use `VITE_DEMO_MODE=false` when testing the normal checkout flow; Razorpay Test/Live mode is determined by the configured Razorpay credentials.

See [email setup](docs/welcome-email.md) and [Razorpay integration](docs/razorpay.md), including the webhook URL and events.

## Database and uploaded media

MongoDB stores commerce records and media URLs. **Uploaded files are currently stored on the application server, not in Atlas/GridFS.**

| Content | Filesystem location |
| --- | --- |
| Product images and videos | `media/products/` |
| Review photos | `media/reviews/` |
| Bundled historical product-photo fallback | `img/uploaded-products/` |
| Versioned website illustrations and promotional images | `img/hero/` |

Changing `OMART_STORAGE_MODE` to `mongo` does not move uploaded files into MongoDB. `OMART_DATA_DIR` controls local data files; it does not relocate the upload folder. Atlas GridFS and external object storage have been discussed but are **not implemented**.

On Render or another host with an ephemeral filesystem, new uploads can disappear after a restart or redeploy. Configure durable media storage before relying on uploads in production. Back up the database and uploaded files separately; the local data backup command does not replace an upload or Atlas backup.

## Deploy on Render

Deploy the complete repository as a Node.js web service:

- **Build command:** `npm ci && npm run build`
- **Start command:** `npm start`
- Set `NODE_ENV=production`, `OMART_STORAGE_MODE=mongo`, `MONGODB_URI`, `OMART_PUBLIC_ORIGIN=https://omart.onrender.com` (or your actual HTTPS origin), and the admin password.
- Configure email delivery, payment credentials and persistent upload storage as needed.
- Permit the service to connect to Atlas through the appropriate database user and network access configuration.

Production requires an explicit storage mode and HTTPS public origin. When MongoDB is required and unavailable, startup fails rather than silently switching catalogs. An empty production database starts without sample products unless `OMART_SEED_DEMO=1` is explicitly enabled.

See [deployment details](docs/deployment.md). The [disposable client demo](docs/render-client-demo.md) uses temporary storage and does not provision customer or partner accounts; it is unsuitable for durable business data.

## Checks and backups

```powershell
npm run build
npm test
npm run health
npm run backup:local
```

`npm test` runs a production build before the test suite. Automated tests use temporary/sample stores. Recorded live workflow checks cover only the scenarios documented in their reports; a successful build alone does not establish complete workflow or mobile verification.

See [QA checklist](docs/qa-handbook-checklist.md), [remaining checks](docs/qa-remaining-handbook-checks.md), [partner workflow results](docs/qa-workflow-run-2026-12-04.md) and [customer workflow results](docs/qa-customer-run-2026-12-05.md).

## More documentation

- [Customer accounts](docs/customer-accounts.md)
- [Catalog API](docs/catalog-api.md)
- [Orders and tracking](docs/orders-tracking.md)
- [Reviews and product videos](docs/product-reviews-videos.md)
- [Partner applications](docs/partners.md)
- [Wholesale engine](docs/wholesale-engine.md)
- [Vendor product workspace](docs/vendor-product-workspace.md)
- [Abandoned-cart follow-up](docs/abandoned-cart-followup.md)

## Private files

Keep `.env`, `.local/`, `data/`, `media/`, backups, logs, KYC documents and private QA exports out of Git. Never commit passwords, customer records, MongoDB connection strings or secret API keys. Website assets under `img/` are versioned intentionally.
