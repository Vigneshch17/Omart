# Wholesale / Dealer — volume pricing and purchase orders

This replaces manual pricing for **new wholesale submissions**, following the approved screenshot. Customer shopping, Vendor / Labs, and email/password authentication continue to use their existing paths. Payments remain offline.

## Dealer qualification

Admin → Partners → Business applications → open the Wholesale / Dealer business → Dealer qualification & terms:

- Enter the actual GSTIN and assigned dealer code; verify company and registered city against business records.
- Choose Silver, Gold or Platinum membership and Advance or Net-30 credit terms.
- Confirm the manual credential audit and save. This is separate from approving the business status.

An approved business without a verified dealer profile can log in and see its history but cannot quote or submit POs. GSTIN format validation is not registry verification. The implementation does not invent a GSTIN for the demo account: staff must supply real business details. Membership levels do not change the volume tiers below. Net-30 is a recorded term, not an automatic credit facility.

## Price rules

Quantity is the sum of requested units across SKUs; duplicate product lines are merged first.

| Total units | Discount from catalog MRP |
| --- | --- |
| Below 20 | Submission blocked |
| 20–49 | 30% |
| 50–99 | 40% |
| 100+ | 50% |

Retail MRP value = sum of quantity × product MRP. The screenshot formula discounts that reference value, then adds **18% GST to the discounted value**. Arithmetic uses integer paise with rounding at the discount and GST steps. The UI shows reference MRP, volume discount, taxable value, GST, net payable and gross margin before GST. Example: 50 units × ₹100 MRP → ₹5,000 reference value − ₹2,000 discount + ₹540 GST = ₹3,540 payable, with ₹2,000 gross margin before GST and other reseller costs.

This is the explicitly requested blanket screenshot rule, not automatic classification of grocery GST rates or validation of tax-inclusive retail MRP. Confirm tax treatment and eligible input credit against the actual products and business before real invoicing. POs show GSTIN and tax breakdown, but are clearly labeled as purchase orders, not tax invoices. Input tax credit eligibility is not automatically certified and statutory tax invoice issuance remains manual.

## Live calculation, submission and history

The browser requests a server calculation after quantity edits. The server independently recomputes prices and validates the dealer profile. The quote revision covers product values and business terms; stale revisions return 409 and require review. Caller-supplied totals, discounts, GST, claimed status and partner IDs cannot override server rules.

Submission generates a unique `OM-WHL-...` purchase-order reference and stores immutable item, pricing and dealer-term snapshots. Request keys and a saved browser draft make uncertain retries idempotent. Historical manual quotes keep their original workflow and values; they are not converted or repriced.

The partner ledger calculates all its stored wholesale records, while history displays the latest 200. It shows PO count, submitted value excluding declined POs, and lifetime spend represented by release-approved/closed PO values. These labels distinguish PO value from independently reconciled cash receipts. Other businesses cannot access the ledger by supplying a partner ID.

## Admin release workflow

New POs follow Submitted → Reviewing → Release approved → Closed; Submitted may also move directly to Release approved, and unreleased POs can be declined. Manual quote overrides are unavailable for new automated POs.

Release approval requires:

- Business still approved and dealer credentials still verified.
- Offline payment marked verified with a payment reference.
- Freight marked verified with a freight reference.

The server enforces these conditions and current record versions. It stores the verification references and release timestamp. Release approval authorizes warehouse action; actual stock allocation, dispatch and tax invoice issuance remain manual. PO submission and release marking do not automatically alter retail inventory. No online payment integration or credit collection was added.

## API

- `POST /api/v1/partners/wholesale/quote` — authenticated, qualified wholesaler; body `{items}`.
- `GET /api/v1/partners/wholesale/ledger` — own account only.
- `POST /api/v1/partners/requests?role=wholesaler` — items, destination, notes, requestKey and quoteRevision.
- `PUT /api/v1/admin/partners/:id/profile` — admin only; dealer fields and expectedVersion.
- `PUT /api/v1/admin/partner-requests/:id` — current version, allowed next status and release verification fields.

Local JSON and MongoDB persist the same snapshots. Restart the backend after rebuilding. Build and automated tests cover pricing boundaries, rounding, role isolation, dealer audit, stale quotes, idempotency, release gates, ledger totals and the React controls. Interactive browser review and production deployment remain pending.
