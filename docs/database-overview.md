# O’Mart Database and Data Storage

This document describes where O’Mart stores catalog, customer, order, partner, and uploaded media data, and how local development differs from production.

## At a glance

| Data | MongoDB mode | Local mode | Notes |
| --- | --- | --- | --- |
| Products and catalog | `products` collection | `data/store.json` and `data/products.json` | The JSON catalog file is also maintained as a local snapshot. |
| Orders | `orders` collection | `data/store.json` | Includes checkout and payment state. |
| Customers and partner records | `customers`, `partners`, `partnerRequests` | `data/store.json` | Includes wholesale/vendor application and account data. |
| Reviews and saved carts | `reviews`, `customerCarts` | `data/store.json` | Saved carts are separate from the browser’s transient cart state. |
| Vendor workspace | `vendorProducts`, `vendorAssets` | `data/store.json` | Private uploaded vendor files are stored separately from their metadata. |
| Partner pricing and staff credentials | `partnerMarginRules`, `staffCredentials` | `data/store.json`, `data/staff-credentials.json` | Staff passwords are stored as salted hashes. |
| Product images/videos and customer review photos | Cloudflare R2 when configured | R2 when configured; otherwise `media/products/` and `media/reviews/` | MongoDB stores media URLs/keys, not the media bytes. |

## Database workflow

### 1. Server startup and database selection

1. The Node server reads environment variables from the host and, locally, loads `.env` values that are not already set in the process environment.
2. It validates `OMART_STORAGE_MODE` and the required production origin and credentials.
3. In MongoDB mode, it connects to the `omart` database, creates collection handles and indexes, and initializes the catalog. The application uses MongoDB-backed reads and writes for the active session.
4. In local mode, or development `auto` mode when MongoDB is unavailable, it loads the JSON snapshot under `data/`. Changes made in local fallback are not synchronized to Atlas later.
5. In production, a failed MongoDB connection stops startup. This avoids accepting orders into an unintended empty/local database.

### 2. Customer signup and sign-in

1. A customer submits an email and account details through the storefront.
2. The server validates the request and creates an email verification challenge. Challenges are stored as hashes with an expiry and attempt limits; the email provider sends the one-time code.
3. After the code is verified, the customer record is written to `customers` (or the local store) and the server issues a customer session cookie.
4. Later sign-ins use a separate short-lived one-time-code challenge. The server verifies it, consumes it, and issues the session. Passwords are not required for the email-code customer flow.

### 3. Wholesale and vendor onboarding

1. A person signs in or applies using the email-code flow and submits the relevant business details.
2. The server records the account/application and its status in the partner/customer records. Vendor workspace records are kept in `vendorProducts`; related vendor file metadata is kept in `vendorAssets`.
3. Admin reviews the application and updates its approval status. The server enforces approval on protected wholesale actions and vendor product submissions; hiding a button in the browser is not the access control.
4. Once approved, wholesale pricing and related partner settings are read from the partner and margin-rule records. Vendor submissions and review decisions update the vendor workspace records.

### 4. Catalog and product-media changes

1. Admin or Media Manager requests the catalog through the staff API. The server returns product records and a catalog revision used to detect stale edits.
2. Product image/video bytes are validated and uploaded to R2 when configured (otherwise to local `media/products/`). Customer review photos are resized, converted to JPEG, and uploaded under the R2 `reviews/` prefix when configured (otherwise to local `media/reviews/`).
3. The product record is saved in the `products` collection with the stable `/media/products/<object-key>` URL, variants/SKUs, price, quantity, and merchandising fields.
4. The storefront requests that URL from O’Mart. O’Mart fetches the private R2 object and streams it to the browser; the browser does not receive R2 credentials.

### 5. Cart, order, and payment lifecycle

1. The storefront builds a cart and sends the selected product IDs, variants, and quantities to the server.
2. The server reloads the current catalog and validates stock and prices. It calculates the order totals server-side; browser-submitted totals are not trusted.
3. On checkout, the server creates the order record in `orders` (or the local store), with a stable request key to make retries idempotent.
4. If Razorpay is used, the server creates the payment order. The client completes checkout with Razorpay, then the server verifies the payment signature. A signed Razorpay webhook can update payment status as events arrive.
5. Order and payment status are persisted on the server. The customer sees those statuses through authenticated order history/tracking. A payment callback is not treated as proof unless server verification passes.

### 6. Reviews and saved carts

Verified customer actions are checked by the server before review records are written to `reviews`. Saved customer carts are stored in `customerCarts`; cart reminders also use the customer’s recorded consent. Review-photo bytes use R2 when configured. Private vendor attachments use separate local filesystem storage. Review video uploads are not currently supported.

### Data-flow summary

`Storefront / admin -> Node API -> MongoDB Atlas (business records)`

`Admin / Media Manager -> Node API -> Cloudflare R2 (product image/video bytes)`

`Browser <- Node media route <- private R2 object`

When local JSON mode is active, business-record writes go to the local `data/` snapshot instead of Atlas. R2 remains a separate media store if its variables are configured.

## MongoDB Atlas

The server connects to the database named `omart` using `MONGODB_URI`. MongoDB mode is selected with `OMART_STORAGE_MODE=mongo`. The app creates the required collections and indexes when it initializes. Unique indexes protect key identifiers such as product, order, customer email, and review ownership.

Production should use MongoDB mode. If the configured production database cannot be reached, the server stops instead of silently switching to local data. In local development, `OMART_STORAGE_MODE=auto` can fall back to the local JSON store when MongoDB is unavailable. Check the server startup log to see which mode is active: a message that MongoDB is unavailable means the app is **not** reading or writing the Atlas database for that run.

For Atlas connectivity, verify that the cluster is running, the database user has appropriate access, the connection string is valid, and the connecting machine/service is permitted by Atlas Network Access. A developer’s current public IP is commonly needed for a local connection; Render needs its outbound IPs or the network rule appropriate to the deployment. Do not use an unrestricted IP rule as a default.

## Local JSON storage

When MongoDB is not selected, O’Mart uses atomic JSON snapshots under `data/` by default. `OMART_DATA_DIR` can point the JSON store to another local directory. This is useful for development and isolated test setups, but it is not a shared multi-instance database. Keep the data directory private and out of Git; it can contain customer, order, and partner information.

Switching from local mode to MongoDB does not automatically migrate every JSON record. The current initialization path can seed an empty MongoDB product collection from the product snapshot, but that is not a complete migration of orders, customers, partners, reviews, carts, or other records. Plan and verify any data migration separately before switching a live store.

## Product media in Cloudflare R2

When all four `OMART_R2_*` variables are configured, O’Mart uploads product images and videos to the `omart-product-media` bucket and serves them through `/media/products/<object-key>`. Customer review photos go to the same bucket under the `reviews/` object prefix and are served through `/media/reviews/<object-key>`. Catalog and review records in MongoDB keep the URLs/object keys; R2 holds the bytes. The R2 bucket can remain private because the application fetches objects using its service credentials. Customer review video uploads are not currently supported by the review form.

Required settings:

- `OMART_R2_ACCOUNT_ID`: the 32-character Cloudflare account ID, not the full endpoint URL.
- `OMART_R2_BUCKET`: the bucket name.
- `OMART_R2_ACCESS_KEY_ID` and `OMART_R2_SECRET_ACCESS_KEY`: credentials for an R2 S3 API token scoped to the required bucket access.

All four settings must be present together. If all are blank, product media uses `media/products/` and review photos use `media/reviews/` on local disk. A partial R2 configuration prevents startup. Never put these credentials in source control or share their values in screenshots or logs.

The migration command `npm run migrate:media-to-r2` previews hashed product images/videos and review photos from `media/products/`, `img/uploaded-products/`, and `media/reviews/`; `npm run migrate:media-to-r2 -- --apply` uploads them while retaining URLs and object keys (review photos use the `reviews/` R2 prefix). It does not delete local source files. The original product-media migration uploaded 110 unique files (about 24.1 MiB); run the migration again to include any existing review photos and any media added since then.

## Backups and recovery

- Back up MongoDB records with an Atlas backup/export process appropriate to the cluster, and periodically verify that a restore works.
- Back up local JSON data separately when using local mode. `npm run backup:local` packages the local store; protect the resulting archive as sensitive data.
- Back up R2 media separately from the database. A database backup preserves references to images, not the image/video bytes.
- Preserve `.env`, database credentials, R2 credentials, customer data, and backups outside Git and restrict access to them.
- Before a storage-mode or deployment change, record the active mode, take the relevant backups, and verify the catalog, orders, account workflows, and product media afterward.

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| Startup says MongoDB is unavailable and local mode is active | Atlas Network Access, cluster status, database user permissions, connection string, and `OMART_STORAGE_MODE`; restart after environment changes. |
| Local catalog differs from Atlas | The running process likely fell back to JSON mode. Check startup logs and reconnect before making edits; local JSON and Atlas are separate stores. |
| Product images or review photos are missing but catalog loads | Check all four local/Render R2 variables, especially that the account ID is only 32 characters; restart/redeploy after changing settings, then inspect the server error for a media request. |
| Existing media are missing after switching to R2 | Confirm objects exist in the configured bucket and that catalog object keys match. Re-run migration only if needed; the migration script retains keys. |
| Media disappears in local-only mode | Product files are in `media/products/` and review photos in `media/reviews/`; local disk cleanup or a fresh checkout can omit ignored uploads. Use R2 or restore a media backup. |

## Related configuration

See [Render deployment setup](../README.md#render-deployment) and the `.env.example` file for environment-variable names. Never commit `.env`.
