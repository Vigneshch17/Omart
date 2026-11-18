# React admin operations — Stage 5

## Open the operations screen

Restart the Node server after the backend update, then open `http://localhost:3000/store/?admin=1`. Use the existing admin password configured in `.env` or the hosting environment. No new account or browser-local admin bypass has been introduced.

The React admin bundle loads separately from the public storefront. Session checks, product reads/writes, overview and order operations require the same HTTP-only session cookie on the server. Passwords are not saved in browser storage. Expired sessions clear the private screen and return to sign-in.

## Catalog

The product editor supports all existing fields: name, category, SKU, base selling price, MRP, stock, low-stock threshold, pack quantity/group, badge, image path, emoji, descriptions, dates, shelf life, barcode, source, ingredients and storage. It includes an image preview. Existing identifiers/specifications are retained and validation uses the shared catalog contract.

Search and category/stock filters operate on the loaded catalog. A product can be previewed in the React storefront. Delete asks for confirmation and preserves historical order records.

`GET /api/v1/admin/products` still returns the product array, and now includes `X-Catalog-Revision`. `PUT` accepts `{products, revision}`. A stale revision returns 409 inside the serialized write operation. The React editor keeps the revision from when it was opened, so a dashboard refresh does not silently rebase an unfinished edit. Existing HTML admin clients have also been updated to send their captured revisions. Older external API callers that omit revision retain legacy replacement behavior.

## Order operations

The screen displays up to the 100 most recent requests, with reference/customer/phone search and fulfillment-status filtering. Expand a request to inspect delivery details, notes, item snapshots and totals. Payment integration stays excluded.

Allowed status changes are Pending → Processing → Shipped → Delivered, or cancellation from Pending/Processing. Cancellation restores reserved stock once. Terminal states cannot be reopened; shipped requests cannot be cancelled as stock returns through this screen.

Order updates accept `expectedVersion`. The server checks it before mutation and increments the saved version on success. New React clients reject stale saves with 409. Legacy callers can omit the version for compatibility, but the fulfillment transition rules still apply.

## Dashboard

`GET /api/v1/admin/overview` returns real catalog units, product-specific stock alerts, request counts/status counts, and product value of non-cancelled requests. Value is not described as revenue: no payments are collected. Older active requests without stored totals are explicitly counted and excluded from the value.

Dashboard totals cover all recorded requests; request search covers the displayed recent list. The summary query is suitable for the current single-server stage; larger datasets should move to indexed aggregation/pagination during deployment hardening.

## Verification and rollout

Build and 19 test groups pass, including protected endpoints, two writers sharing a catalog revision, preserved stock after a rejected save, stale order versions, status rules, real dashboard arithmetic, catalog/specification retention, and React admin rendering.

The existing `/admin.html` page remains available. Browser visual/interaction review and production cutover remain pending. The single-process and MongoDB transaction limitations documented in `orders-tracking.md` still apply.

## Master admin operations

The React admin suite now includes four telemetry cards (gross non-cancelled retail order value, active patron orders, catalog and stock warnings), calendar-month comparison in India time, recorded paid value and partner review queues. No sample revenue or growth percentage is inserted. A missing prior-month baseline is shown explicitly. Telemetry polls every 15 seconds while visible; the order pipeline also refreshes when its tab is open. Catalog drafts are not replaced by polling.

Order pipeline lists patrons, items, net total, recorded payment details and fulfillment state. Processing orders have one-click Dispatch, using the existing version-protected Shipped transition and customer tracking history. Missing payment mode is shown as unconfirmed; payment integration remains excluded. Customer audit cards retain full delivery address, phone and notes.

Partner operations includes a wholesale PO matrix with membership, terms, units, discount, net value and a link to release review. Vendor / Labs technical audits and accepted-proposal catalog drafts remain available in the same section. Open `/store/?admin=1`; the older standalone admin page remains available but does not contain this new React dashboard.
