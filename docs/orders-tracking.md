# Order requests and tracking — Stage 4

Online payment integration is excluded at the user's request. There is no gateway, UPI QR, payment countdown or automatic payment verification in this stage. New requests carry the manual record `Not collected online`. Historical payment statuses remain readable by the admin.

## Customer flow

1. Add products in `/store/`, open the shopping bag, then select **Enter delivery details**.
2. Checkout at `/store/?checkout=1` requests a fresh server quote and collects name, Indian mobile number, address, city, state, PIN code and optional email/notes.
3. Submit an order request. The response contains its reference, private tracking key, product total and current status. Delivery charges are not invented: OMart confirms them manually before fulfillment.
4. The confirmation is saved on this device when browser storage permits. Keep the tracking key private. `/store/?track=1` accepts a reference and key; it does not expose contact/address data.
5. Admin reviews the request and address in the existing admin orders table and advances Pending → Processing → Shipped → Delivered. Customer tracking reflects those states. Cancellation is supported before shipping and restores reserved stock once. Completed/cancelled requests cannot be reopened through this flow.

## API

- `POST /api/v1/checkout/quote`: body `{items:[{id,quantity}],customer:{phone},welcomeOffer}`. Prices and product discounts are read from the catalog. Returns item snapshots, product-offer savings in the compatible `categorySavings` field, eligible welcome savings, product total, delivery note and a quote revision.
- `POST /api/v1/orders`: body `{customer,items,welcomeOffer,revision,requestKey,trackingToken}`. Full customer addresses are required for the new customer-object format. Older name/phone order calls remain accepted for compatibility. Incoming prices, totals and statuses are ignored.
- `POST /api/v1/orders/track`: body `{orderId,trackingToken}`. Returns only fulfillment information, item names/quantities and product total. Invalid credentials return the same not-found response. Attempts are rate limited.

Unversioned API aliases remain available. Admin routes retain their session protection. Private state, environment files and backend source are excluded from static serving.

## Integrity and persistence

- Product totals use the same integer-paise pricing in `retail-pricing.js` / `commerce-pricing.mjs` as the classic and React storefronts. An optional catalog `discountPercent` is a whole number from 0 to 99 applied to the base `price`; `0` disables the offer. When omitted, the existing default remains 10% for Pantry, Oils & Ghee and Natural Care, and 0% for other categories. A product override replaces that default. The compatible `categorySavings` field includes both default and overridden product offers. MRP-based storefront badges display savings against MRP, which may differ from the configured percentage against the base price. The welcome discount is evaluated server-side against non-cancelled prior requests for the normalized phone number, rather than trusting the browser's used flag. Phone ownership is not authenticated in this stage; account/OTP verification is a later identity concern.
- Duplicate SKU lines are combined before stock checks. Orders reserve the requested quantity, with a 100-unit maximum per product.
- A supplied quote revision must still match at submission; changed prices or welcome eligibility require review and resubmission.
- Browser-generated request and tracking keys survive uncertain submissions in session storage. Retry uses the same immutable body and request key. The server returns the existing request and never deducts inventory twice for that key. Changed content with the same key is rejected.
- Only the tracking-key hash is persisted. A response-lost retry sends the same client-generated key. Keys are not placed in URLs.
- Local mode atomically replaces one `data/store.json` snapshot containing inventory and orders. The in-memory state changes only after the durable write succeeds. A secondary `products.json` preview is updated afterward.
- Writes are serialized within the Node process. MongoDB reservations use conditional stock updates and compensation on ordinary failures. This is a single-application-process implementation; multi-instance deployment and crash-atomic MongoDB reservations/cancellation require transactional hardening before production rollout.

Admin publishes product offers through **Product discount (%)** in `/admin.html` or `/store/?admin=1`. A blank editor value restores the category default. Saved changes apply to fresh retail quotes; wholesale pricing is unchanged.

## Validation and stage boundary

Run `npm test`. Tests use isolated files and a temporary server. They cover server prices, merged quantities, delivery validation, private tracking, duplicate submissions, parallel same-key requests, over-stock rejection, stale quotes, cancellation release, admin tracking updates, persistence reload and denied private-file access, as well as existing catalog/cart/React checks.

Browser visual/interaction review is still outstanding. Real requests notify no third party automatically; staff use the admin page to review them. Courier integration, automatic notifications, payment collection and production cutover are not included.
