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
| Product media | `OMART_R2_ACCOUNT_ID`, `OMART_R2_BUCKET`, `OMART_R2_ACCESS_KEY_ID`, `OMART_R2_SECRET_ACCESS_KEY` |
| Email | `OMART_EMAIL_PROVIDER`, `OMART_MAIL_FROM`, optional `OMART_MAIL_REPLY_TO` |
| Brevo | `OMART_BREVO_API_KEY` with provider `brevo` |
| Resend | `OMART_RESEND_API_KEY` with provider `resend` |
| SMTP | `OMART_SMTP_HOST`, `OMART_SMTP_PORT`, `OMART_SMTP_USER`, `OMART_SMTP_PASSWORD` |
| Razorpay | `OMART_RAZORPAY_KEY_ID`, `OMART_RAZORPAY_KEY_SECRET`, `OMART_RAZORPAY_WEBHOOK_SECRET` |
| Browser payment options | `VITE_DEMO_MODE`, `VITE_UPI_ID`, `VITE_UPI_NAME` |

`VITE_` settings are public and applied at build time. Never put private API keys in them. Rebuild after changing browser settings. Use `VITE_DEMO_MODE=false` when testing the normal checkout flow; Razorpay Test/Live mode is determined by the configured Razorpay credentials.

See [email setup](docs/welcome-email.md) and [Razorpay integration](docs/razorpay.md), including the webhook URL and events.

## Database and uploaded media

MongoDB stores commerce records and media URLs; it does not store uploaded file bytes. See the [database and storage overview](docs/database-overview.md) for collections, local fallback behavior, R2 configuration, migration, and backup guidance.

| Content | Filesystem location |
| --- | --- |
| Product images and videos | Cloudflare R2 when configured; otherwise `media/products/` |
| Customer review photos | Cloudflare R2 when configured; otherwise `media/reviews/` |
| Bundled historical product-photo fallback | `img/uploaded-products/` |
| Versioned website illustrations and promotional images | `img/hero/` |

Product image and video uploads from Admin and Media Manager, plus customer review photos, use Cloudflare R2 when all four `OMART_R2_*` variables are configured. Create an R2 S3 API token scoped to the media bucket with Object Read & Write permission. Product media is served through `/media/products/<object-key>` and review photos through `/media/reviews/<object-key>`. The bucket stays private; O’Mart streams objects, including byte-range video playback. MongoDB stores product/review records and their stable URLs. The existing product media was migrated to R2; run the migration script to include any older review photos. If all R2 variables are blank, local media storage remains enabled. Partial R2 configuration prevents server startup.

New uploads go to R2 after configuration. R2 credentials belong in the Render service environment, never in the browser or repository.

To bulk-migrate existing local product and review media while keeping their URLs, place the four `OMART_R2_*` values from Render in your ignored local `.env` file, then run `npm run migrate:media-to-r2` to preview and `npm run migrate:media-to-r2 -- --apply` to upload. It scans `media/products/`, `img/uploaded-products/`, and `media/reviews/`; it does not delete local files. Never commit `.env`.

Changing `OMART_STORAGE_MODE` to `mongo` does not move uploaded files into MongoDB. `OMART_DATA_DIR` controls local data files; it does not relocate the upload folder. Atlas GridFS is not implemented.

Private vendor attachments still use local filesystem storage and are not covered by the R2 migration. On Render or another host with an ephemeral filesystem, such files can disappear after a restart or redeploy. Customer review video uploads are not currently supported. Back up the database and uploaded files separately; the local data backup command does not replace an upload or Atlas backup.

## Deploy on Render

### Service settings

In Render, create or open a **Web Service** connected to this repository. Use these settings for a native Node deployment:

| Setting | Value |
| --- | --- |
| Branch | `main` |
| Language/runtime | Node |
| Root directory | Leave blank (repository root) |
| Build command | `npm ci --include=dev && npm run build` |
| Start command | `node server.mjs` |
| Health check path | `/api/v1/health/ready` |
| Node version | A supported Node version satisfying `>=22.12.0`; pin it in Render if needed |

The build installs development dependencies explicitly because Vite is needed even when `NODE_ENV=production`. Deploy the backend and frontend together; do not use a Static Site or set the root directory to `frontend`. Let Render supply `PORT`; the server reads it automatically.

### Required environment variables

Enter values directly in Render’s Environment settings, without surrounding quote characters. Do not upload the local `.env` file to GitHub.

| Variable | Value or purpose |
| --- | --- |
| `NODE_ENV` | `production` |
| `OMART_STORAGE_MODE` | `mongo` |
| `MONGODB_URI` | Your Atlas connection string with an authorised database user |
| `OMART_PUBLIC_ORIGIN` | `https://omart.onrender.com`, or the actual HTTPS origin; no `/store/` path |
| `OMART_ADMIN_PASSWORD` | A unique secret of at least 12 characters |
| `OMART_SEED_DEMO` | `0` for the business store |
| `VITE_DEMO_MODE` | `false` for normal checkout; rebuild when changing it |

The application currently selects the MongoDB database named `omart`. Check Atlas Database Access permissions and allow the service’s outbound connections in Atlas Network Access. MongoDB connection failure stops production startup; it does not switch to a local catalog.

For email-code login with Brevo, also set `OMART_EMAIL_PROVIDER=brevo`, `OMART_BREVO_API_KEY` and `OMART_MAIL_FROM` using a verified sender. Set `OMART_MAIL_REPLY_TO` if needed. See [email configuration](docs/welcome-email.md).

For Razorpay, set `OMART_RAZORPAY_KEY_ID`, `OMART_RAZORPAY_KEY_SECRET` and `OMART_RAZORPAY_WEBHOOK_SECRET`. Use Test Mode keys for testing. Configure the matching webhook at `https://omart.onrender.com/api/v1/payments/razorpay/webhook` with `payment.captured` and `order.paid`; substitute your real origin when different. See [Razorpay setup](docs/razorpay.md). Staff role credentials are configured separately as described in [staff setup](docs/staff-dashboards.md).

### Preserve uploaded media

Atlas currently preserves database records only. With the current native Node source layout, uploads are written beneath `/opt/render/project/src/media`.

To keep uploads across restarts/deploys, attach a persistent disk to a **paid Render service** and mount it at **`/opt/render/project/src/media`**. Only files under the mount path persist. Copy any existing uploads into durable storage separately; mounting an empty disk does not restore lost files. Back up existing media before making storage changes.

A disk mounted at `/var/data` does not automatically protect uploads in this app, and setting `OMART_DATA_DIR` does not change the media path. Render Free does not support persistent disks. Until GridFS or external media storage is implemented, free hosting cannot provide durable new uploads. See [Render persistent disks](https://render.com/docs/disks).

### Deploy and verify

1. Save the settings and deploy the latest `main` commit. If auto-deploy is enabled, later pushes can trigger deployments automatically.
2. Confirm the build completes and the logs show a MongoDB connection, then wait for Render’s live status.
3. Check `https://omart.onrender.com/api/v1/health/ready` and open `https://omart.onrender.com/store/` using your service’s actual hostname.
4. Check email-code login, catalog images and a controlled Test Mode checkout. Verify new uploads survive a redeploy only after durable storage has been configured.

An empty production database remains empty unless sample seeding is explicitly enabled. No customer or partner demo accounts are automatically created.

### Common deployment problems

- **Vite not found:** use the build command above with `--include=dev`.
- **Configured MongoDB is unavailable:** check Atlas user permissions, network access, connection-string password encoding and whether the cluster is running. Do not change to local storage to conceal a database outage.
- **Email-code login fails:** confirm the provider key, verified sender and email configuration; inspect provider/server errors.
- **Images disappear after deployment:** database persistence does not preserve `media/`; configure the disk or implement external file storage.
- **Old frontend remains visible:** check the deployed commit and build status, then refresh the browser. `VITE_` changes require a new build.
- **Requests rejected after a domain change:** update `OMART_PUBLIC_ORIGIN` to the new plain HTTPS origin and update external webhook URLs.

These are deployment instructions, not confirmation that a specific Render service has these settings. See [runtime and backup details](docs/deployment.md) and [Render Node deployment guidance](https://render.com/docs/deploy-node-express-app). The [disposable client demo](docs/render-client-demo.md) uses temporary storage and is unsuitable for durable business data.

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
