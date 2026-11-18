# Partner operations — Stage 6

Wholesale pricing is manual, as requested. No automatic minimum order quantity, discount tiers, GST rate or shipping fees have been assumed. Payment integration stays excluded.

## Review the portals

Restart the Node server and open:

- Public partner desk: `http://localhost:3000/store/?partners=1`
- Admin operations: `http://localhost:3000/store/?admin=1` → **Partners**

The storefront footer includes **Partner with O’Mart**. Existing catalog, cart, order and tracking routes remain in place.

## Business access

1. A wholesaler or supplier submits a business application with contact details and optional registration/certification references.
2. The application starts **Pending**, regardless of status values supplied by a caller. Business records must be linked to the assigned customer account for access. Public application forms have been removed from stakeholder pages.
3. Admin manually reviews the business in the Partners tab and approves or declines it. Approval enables only that account's chosen role.
4. Partner sign-in uses the assigned customer email and password. An HTTP-only, SameSite=Strict customer cookie identifies the session. Each protected request reloads the assigned business role and current status from the server.
5. Suspension immediately blocks new submissions, including from already-open sessions. Partners can still see their own feedback/history. They cannot read another business's records or approve themselves.

Only an access-key hash is persisted. Keys are not embedded in links, stored in the application record as plaintext, or included in admin lists. Application retries use immutable request keys and session drafts. There is no email/OTP identity verification or automatic key recovery yet; staff must verify company/license claims independently. Losing a private key requires manual contact and a new reviewed application at this stage.

## Wholesale manual quotes

Approved wholesalers choose catalog products and requested quantities plus a delivery destination. Quote requests can exceed current retail stock: they are inquiries, not reserved stock or retail orders. They contain product/SKU/pack snapshots and unit counts, with no automatic prices or discounts.

Admin can move requests through Submitted → Reviewing → Quoted → Closed, or decline before quoting. A quote requires an explicit amount and written terms covering tax, delivery and validity. The partner sees the quote and feedback in their desk. Accepting a contract, placing a purchase order, stock reservation and payment collection are not automated.

## Supplier intake

Approved suppliers can submit product/category, supply unit and capacity, indicative unit cost, lead time, origin, production method, ingredients, shelf life, pack size and test/certificate references. These are grocery/natural-care fields; skincare chemistry and lab-accreditation logic from the reference blueprint have not been copied blindly.

Admin reviews proposals and approves or declines them. An approved proposal offers **Create catalog draft**. The draft retains the proposal reference, starts retail stock at zero and requires a SKU and admin review before saving. Offered supply capacity is never added to retail inventory automatically. Indicative supply prices are not verified retail prices.

Certificate inputs are references only. File uploads, certificate validation, automatic supplier notifications and procurement contracts are not included.

## API and state

Public / partner-session endpoints (all also available without `/v1`):

- `POST /api/v1/partners/apply`
- `POST /api/v1/customers/login` and `/logout` for email/password sessions. The retired `/partners/login` returns 410; old partner cookies cannot authorize requests.
- `GET /api/v1/partners/session`
- `GET /api/v1/partners/requests` (only the signed-in account's records)
- `POST /api/v1/partners/requests` (approved roles only)

Admin-cookie-protected endpoints:

- `GET /api/v1/admin/partners`
- `GET /api/v1/admin/partner-requests`
- `PUT /api/v1/admin/partners/:id`
- `PUT /api/v1/admin/partner-requests/:id`

Review updates require the current record version and an allowed status transition; stale decisions return 409. Declines and suspensions require feedback. Application and request keys prevent duplicate inserts, and content changes with a reused key are rejected. Public access/submission attempts are rate limited.

Local mode stores partner accounts/requests in the same atomic `data/store.json` snapshot as inventory and orders. Older snapshots without partner arrays still load. MongoDB mode uses `partners` and `partnerRequests` collections with unique identifiers/request keys. APIs return at most the latest 200 records in each list; pagination is a later scaling task. Existing deployment/transaction limits in `orders-tracking.md` still apply.

## Checks

Build and 24 test groups pass. Coverage includes role spoofing, pending gates, account isolation, approval/suspension, request-key replay, stale reviews, manual quote terms, secret-field exclusion, no wholesale inventory reservation, no automatic supplier publication, snapshot reload, catalog drafts and React forms/review rendering. Test writes are confined to an isolated temporary catalog.

Browser visual/interaction review and production cutover remain pending. The next stage is reliability, deployment hardening and rollout review.

## Customer-login access

The main-page Partner Console now offers separate wholesale/dealer and vendor/lab entries. Applications created while signed in are linked to that customer account and can be opened through email/password login. Approval is still required for submissions. Private-key login is disabled; older unlinked business records require staff assignment to a customer account. See [Customer accounts](customer-accounts.md).

## Current wholesale flow

The approved screenshot now replaces manual quotes for **new Wholesale / Dealer submissions** with a 20-unit MOQ, tiered MRP discounts, configured 18% GST, purchase orders and admin release approval. Historical manual quote records remain unchanged. See [Wholesale engine](wholesale-engine.md) for dealer verification, exact formulas, tax assumptions and the warehouse/payment limits.

## Current Vendor / Labs flow

The later approved supplier/formulation-lab screenshot now adds facility onboarding, manual accreditation, scientific intake and CoA metrics, In lab audit / Approved / Rejected review, structured rejection feedback, revisions, accepted-material history and active supply-contract records. See [Vendor / Labs](vendor-labs.md) for required evidence, workflow and limits. Existing email/password credentials are unchanged.
