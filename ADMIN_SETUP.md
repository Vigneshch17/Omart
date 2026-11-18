# Omart admin access

The storefront and admin page must be served by `server.mjs`. A static preview such as VS Code Live Server (usually port 5500) cannot provide the admin API, so sign-in and stock loading will fail there.

## Run locally

Use Node.js 22.5 or newer (the backend uses Node's built-in SQLite support). In PowerShell, set a private password of at least 12 characters and start the server:

```powershell
$env:OMART_ADMIN_PASSWORD = 'replace-this-with-a-long-private-password'
node server.mjs
```

Open `http://localhost:3000/admin.html` and sign in with the password in `.env` (or the environment variable you set) to add, edit, and delete products; change stock quantities and prices; and update order fulfillment and payment statuses. Products and orders are stored in the MongoDB database named `omart`, in the `products` and `orders` collections. On first startup, `data/products.json` is imported when the MongoDB products collection is empty; otherwise the built-in sample catalog is used.

Checkout records order requests and delivery details without collecting online payment. Staff review requests and confirm delivery manually.

Set `OMART_ADMIN_PASSWORD` in the hosting provider’s secret/environment settings for deployment. Serve the site over HTTPS in production; the server marks the admin session cookie Secure when `NODE_ENV=production`.

The admin password is never included in the page. Admin sessions expire after eight hours and are cleared if the server restarts. The current setup supports one shared admin password; individual admin accounts and password resets need an account service or database-backed identity provider.

## Product detail pages

Every catalog item opens at `product.html?id=PRODUCT_ID`. In either admin screen, edit the product to set its pack quantity, manufacturing and expiry dates, description, short description, product image URL or local path, barcode, shelf life, ingredients, storage instructions, and origin.

To offer different pack sizes, create a separate inventory product for each size (with its own SKU, price, and stock). Give those products the same **Pack group** value, such as `forest-honey`. Their product pages will show links to each available pack size.

Use an image path such as `img/honey.jpg`, or a public HTTPS image URL. Missing information displays as “Not specified”; product photos must be supplied by the admin. The wishlist is saved on the current browser/device.

## Stage 4: order requests and tracking (payments excluded)

Payment integration is explicitly skipped. The React bag links to `/store/?checkout=1`, which collects delivery details and submits an order request. Customers track fulfillment at `/store/?track=1` using their order reference and private tracking key. The original homepage bag also links to this flow; the old UPI/QR prompts have been removed.

The Node server must be restarted after these backend changes. `data/store.json` is the canonical durable snapshot for local-mode products and orders; `data/products.json` is maintained as a preview snapshot. Both are private on the Node server. In MongoDB mode, orders remain in the existing orders collection.

## Reliability / hosting preparation

Production requires an explicit `OMART_STORAGE_MODE` (`local` or `mongo`) and real HTTPS `OMART_PUBLIC_ORIGIN`. Development can retain the existing `auto` mode. Do not replace your real `.env` with the blank `.env.example` template.

After restarting the server, `npm run health` checks readiness. See `docs/deployment.md` for cached browsing, local backups/restoration, persistent data paths, shutdown behavior, deployment templates and remaining rollout gates. The provided templates have not been deployed.

## Customer accounts on the main page

The main page includes Login / Sign up and Partner Console. Restart the server after building to enable the new customer APIs. New customer accounts can apply for wholesale/dealer or vendor/lab access; approve applications in React admin → Partners. Existing browser-only welcome-offer sign-ups must create a password account. See [customer account setup](docs/customer-accounts.md).

## Wholesale / Dealer qualification and release

New wholesale POs use volume pricing. In React admin → Partners → Business applications, open the wholesale business and complete Dealer qualification & terms with actual GSTIN, dealer code, membership tier and credit terms. Confirm the credential audit before the account can order. In Wholesale purchase orders, verify offline payment and freight references before Release approved. Details: [wholesale engine](docs/wholesale-engine.md).

## Vendor / Labs accreditation and technical audit

Vendors sign in with their existing email/password and submit facility identity, ISO/GMP evidence reference and technical lead details. In admin → Partners → Business applications, manually review accreditation. Verified and approved suppliers can submit technical proposals. Admin → Vendor / Labs proposals manages lab audit, pass/fail feedback, acceptance and confirmed contract references. Rejected proposals can be revised under a new reference. See [Vendor / Labs](docs/vendor-labs.md).
