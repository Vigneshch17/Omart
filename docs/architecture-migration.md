# OMart architecture migration

Reference: Good Bee Architecture Blueprint (GB-ARCH-BLUEPRINT-2026), supplied by the user.

## Stage 1: architecture mapping and migration boundaries

Status: reviewed and mapped. No application migration performed yet.

| Layer | Current OMart | Target adapted from blueprint |
| --- | --- | --- |
| Frontend | HTML pages and inline JavaScript | React + Vite, reusable storefront and admin components |
| Styling | Existing OMart styles and warm orange branding | Preserve the design; adopt shared design tokens and component styles |
| Backend | Node HTTP server with authenticated admin endpoints | Modular Node REST API; retain existing API compatibility during migration |
| Persistence | MongoDB or local JSON catalog; local orders in memory | Server-owned product and order persistence; MongoDB retained initially |
| Catalog | name, price, quantity, imageUrl, packQuantity, dates and product specifications | Add explicit MRP, badge and low-stock threshold; retain current IDs and all details |
| Cart | Browser localStorage and shared storefront calculations | Shared cart store with server-validated final pricing and stock |
| Checkout | UPI link / QR and buyer order form | Retail checkout, payment state and shipping address, with configurable delivery rules |
| Tracking | Admin fulfillment updates | Customer order tracking tied to server order state |
| Partners | Browser-local product submissions | Authenticated wholesale and food / natural-care supplier workflows |
| Offline use | Static catalog fallback | Cache browsing and local cart drafts; confirm orders and admin writes only after server acceptance |

## Staged implementation

1. Catalog contract and API foundation: preserve existing products, define MRP and stock rules, introduce shared validation and a documented versioned API.
2. React/Vite foundation: migrate the storefront shell and catalog, retaining OMart branding, section order, imagery, links, and responsive behavior.
3. Product pages and cart: migrate detail pages and pack-size relationships, centralize cart state and totals, keep existing URLs and saved carts compatible.
4. Checkout and tracking: persist full order records, validate totals and stock on the server, introduce customer tracking and separate payment verification.
5. Admin operations: migrate authenticated product editing and fulfillment management, test saved changes through to storefront rendering.
6. Partner operations: add approved dealer accounts, configurable volume pricing and grocery-appropriate supplier intake.
7. Reliability and deployment: test offline browsing, retries, persistence and recovery; prepare deployment configuration after hosting is chosen.

Each stage must have focused checks and a reviewable result before the next stage begins.

## Decisions carried forward

- Preserve OMart warm orange, cream and brown colors, generated image assets, product specification fields, and the agreed homepage section order.
- Retain MongoDB initially; the blueprint permits MongoDB and does not require a database replacement.
- Keep product IDs, SKUs and localStorage cart compatibility during migration.
- Do not copy Good Bee-specific product concerns, skincare chemistry forms, coupon codes, shipping prices, dealer discounts or taxes as OMart business rules.
- Treat those commercial rules as configurable and establish them when the relevant stage begins.
- A local cache cannot authenticate administrators or verify UPI payments. Offline changes remain drafts until accepted by the server.
- A payment QR / countdown is a payment request, not proof of payment.
- Use one server / origin for storefront and admin to prevent the previous Live Server versus Node catalog mismatch.

## Next stage acceptance checks

- Existing catalog records and all current details survive normalization and reload.
- Selling price cannot exceed the explicit MRP; stock is a non-negative integer.
- Admin-only writes remain protected.
- Saved catalog edits appear in both the shop and product detail pages.
- Existing URLs and carts continue to resolve products.

## Stage 1 completion

Implemented shared catalog normalization and validation, backwards-compatible `/api/v1` routes, MRP/badge/low-stock fields in both admin forms, storefront MRP and badge display, and isolated contract/API regression checks. Legacy data defaults are supplied on read; no bulk rewrite of the live catalog or database was performed. See `catalog-api.md` for contracts and validation commands. Next: Stage 2, React/Vite foundation.

## Stage 2 foundation delivered

React 18 and Vite are installed. The React storefront is available at `/store/` after rebuilding/restarting the server. It preserves the homepage section order, warm orange theme, image assets, live catalog filtering, category counts, product details links and the existing cart/checkout bridge. The original homepage remains available. Production build, API/bundle routing and React server-rendering checks pass; visual browser sign-off and switching the default route are outstanding. See `react-storefront.md`.

## Stage 3 implementation delivered

React product detail pages and an application-wide cart context are implemented in `/store/`. Product cards use React routes; previous standalone product URLs remain supported. The cart drawer edits quantities, computes the existing offers, retains saved cart/customer/wishlist keys, flags stock/catalog changes, and bridges to the existing checkout. See `react-products-cart.md`. Payment/checkout backend migration remains Stage 4; production cutover remains pending browser review.

## Stage 4 delivered — payment integration skipped

Checkout now records delivery details and server-priced order requests. Customers have private-key fulfillment tracking, and admins can review full addresses and advance requests. Durable local snapshots, request-key replay protection and stock reservation/cancellation behavior have been added. The user explicitly excluded payment integration; delivery charges remain manually confirmed. See `orders-tracking.md` for API contracts, verification and deployment limits.

## Stage 5 delivered

The React operations screen is available at `/store/?admin=1`, using existing server-protected sessions. It includes real inventory/request metrics, catalog search and stock filtering, all product specification fields with image preview, confirmed deletion, request/address review and fulfillment controls. Catalog revision and order-version checks reject stale edits. Both legacy admin clients now send catalog revisions as well. Build and 19 test groups pass; browser review remains pending. See `react-admin.md`. Partner operations remain Stage 6; payment integration stays excluded.

## Stage 6 delivered — manual wholesale quotes

Wholesale/supplier applications, approval-gated private-key partner sessions, role-scoped submissions and admin review are implemented. The user chose manual wholesale quotes. Admins enter explicit quote amounts and terms; suppliers submit grocery-appropriate product/capacity details. Approved supplier proposals can become zero-stock catalog drafts for manual completion, without publishing or reserving stock automatically. Local snapshots retain partner records alongside products and orders. Build and 24 test groups pass; browser review is pending. See `partners.md`. Next: Stage 7 reliability and deployment hardening; payments remain excluded.

## Stage 7 preparation delivered

Implemented explicit production storage selection, fail-closed Mongo startup, health/readiness endpoints, bounded JSON request handling, origin checks, graceful shutdown, validated local state, flushed atomic writes, public catalog cache with offline ordering disabled, and backup/check/restore tools. Prepared Docker/Compose/Nginx/environment templates without deploying or changing secrets. Build and 28 test groups pass. See `deployment.md`. Browser visual review, target-host container/proxy validation, MongoDB transaction review where applicable, hosting/domain selection and production cutover remain outstanding; the overall rollout is not marked complete.

## Main-page customer login and Partner Console

Customer registration, password login, account-owned orders and linked business-role access are implemented. See [Customer accounts](customer-accounts.md) for setup, migration from browser-only welcome sign-ups, approval rules and current limitations. Wholesale quotes remain manual and payments remain excluded.

## Wholesale pricing update

The later approved screenshot supersedes the earlier manual-quote choice for new POs. Wholesale / Dealer now uses volume pricing and admin release gates; see [Wholesale engine](wholesale-engine.md). Vendor / Labs remains supply-proposal access. Payments remain excluded.

## Vendor / Labs technical portal

The approved supplier screenshot is implemented as facility accreditation plus technical intake and admin lab audits. See [Vendor / Labs](vendor-labs.md). Approval queues a zero-stock catalog draft; certificate uploads and external lab/certification integrations remain separate work.
