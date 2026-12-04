# O’Mart workflow QA — 4 December 2026

## Scope and build

Follow-up to the user-supplied iAgent Labs handbook, using `qa-handbook-checklist.md` and the corrected 552-check inventory in `qa-remaining-handbook-checks.md`. This is a partial execution record, not completion of the handbook or release approval. Password-related checks require adaptation to the current email-code customer/partner scope; they are not silently marked N/A.

Live target: https://omart.onrender.com (previously designated staging by the owner). Local HEAD: `07c10d1` plus uncommitted partner OTP, demo-account removal, and test-fixture changes. Live HTML references `index-CnKSJDJR.js`; the exact deployed commit was not independently established. Live partner forms still display password fields, so the pending local OTP form changes are not deployed.

No real payments, fake business accreditation, customer-order mutations, or public catalog changes were performed. Two requested test inboxes were used with owner-provided one-time codes; codes and cookies are not stored in this report. Admin API checks used the existing configured credential and signed out afterward.

## Automated checks

Production build passed, with warnings about the unresolved category-sheet image reference and a large 3D JavaScript chunk. These need asset/performance review rather than being treated as successful visual checks.

Final isolated suite: **133 tests, 125 passed, 8 failed, 0 cancelled**. Raw log: `../tmp/qa-2026-12-04-final-tests.log`. Earlier unbounded run stalled; bounded rerun exposed two fixture startup failures. The catalog and bundled-photo fixtures copied server.mjs without its newly required Razorpay modules. Both fixtures now copy those modules; the bundled-photo test passes and the catalog test reaches its existing application assertion.

| Remaining failure | Evidence / disposition |
| --- | --- |
| tests/catalog.test.mjs:172 | Partner application returns 400; expected 201. Existing fixture supplies an email different from the authenticated customer. Needs contract/fixture triage; downstream assertions in this test are not executed. |
| tests/storefront.test.mjs:9 | Expects old homepage section ordering / id="shop". Compare with current homepage collections design. |
| tests/storefront.test.mjs:20 | Expects SELECT PACK SIZE copy. Behaviour needs separate verification. |
| tests/storefront.test.mjs:27 | Expects manual-payment copy replaced by Razorpay messaging. |
| tests/storefront.test.mjs:45 | Expects Confirm password, inconsistent with requested email-code signup. |
| tests/storefront.test.mjs:51 | Expects older dealer-verification copy. Live qualification gate was separately observed working. |
| tests/storefront.test.mjs:57 | Expects older accreditation copy. Live technical proposal gate was separately observed working. |
| tests/storefront.test.mjs:69 | Expects No prior-month baseline copy. Requires current dashboard contract review. |

Passing automated coverage includes email OTP expiry/reuse/attempt limits and partner role retention, Razorpay signatures/amount matching/duplicate callbacks/payment recovery, local persistence, product contracts, wholesale pricing and supplier gates. These are local checks, not proof of the corresponding entire handbook checks on staging.

## Live public and permission checks

| Scenario | Result | Observed evidence |
| --- | --- | --- |
| Readiness | Pass for sampled request | HTTP 200, storage=mongo, payments=razorpay. This does not establish test-key or environment isolation. |
| Catalog availability | Pass for sampled request | 110 products, 9 categories, 15 bestseller flags, 4 in-stock products. |
| Deep-link HTTP responses | Partial | Home, account, wholesale and vendor URLs returned HTML 200. Browser title changes were observed for account and partner screens. |
| Unknown public route | Pass for sampled route | HTTP 404 with HTML, rather than the earlier JSON error. |
| Logged-out protected APIs | Pass for sampled routes | Admin orders/partners, customer orders and partner requests each returned 401. Full permission matrix remains incomplete. |
| Robots and sitemap | Observation / staging issue | Both return 200; robots explicitly allows crawling. If this deployment remains staging, ENV-03's noindex requirement is unmet. Owner may instead designate it the public store. |

Read-only evidence: `../tmp/qa-2026-12-04-live.json` and `../tmp/qa-2026-12-04-admin.json`. Neither contains passwords, OTPs, cookies or API keys.

## Wholesale workflow

Account: vignesh.ch1718@gmail.com, Mallikarjuna Traders, Hyderabad. Linked partner `OM-PTN-ADE4DA12CC99`.

1. Requested email sign-in code from normal Login, entered owner-provided code, and observed the authenticated account page with APPROVED wholesale access. **Pass for this sign-in path** (AUTH-10 partial).
2. Opened the wholesale desk and observed its approved profile and empty ledger. Admin API independently confirms status Approved.
3. Selected the existing QA-only 500 g product: 19 units displayed the minimum-20 validation message. At 20 units, preview showed MRP ₹2,400, discount ₹720, subtotal ₹1,680, GST ₹302.40, total ₹1,982.40. **Pass for sampled minimum and pricing boundaries**.
4. Submission stayed disabled pending verified GSTIN, dealer code, tier and credit terms. **Expected qualification gate**; no PO was submitted.
5. Navigating to the vendor desk while signed in as wholesale showed the vendor login form rather than vendor records. This is UI role-isolation evidence only; full authenticated cross-role API checks remain outstanding.
6. Sign-out returned to the email-code login form. **Pass for this browser sign-out path**.

## Vendor workflow

Account: viggi.ch1718@gmail.com, Mallikarjuna Traders, Hyderabad. Linked partner `OM-PTN-D4321F7C6BD6`.

1. Requested and verified a separate email sign-in code, then opened the approved Vendor / Labs desk. **Pass for this sign-in path**. Admin API independently confirms Approved status.
2. Observed empty product workspace, facility accreditation Not submitted, and disabled technical-proposal fields. **Expected accreditation gate**.
3. Added a clearly labelled fixture: **QA TEST ONLY — Vendor workflow 2026-12-04**, category Millets, 500 g. Description explicitly says it is disposable QA data, not a real product offer, and must not be published or fulfilled. No licence, certification or manufacturing evidence was invented; no files were uploaded.
4. Saved it for review. Vendor UI and admin review API both show **Pending review**, ID `OM-VP-b14a8c79720563710dc3d5c4`. **Pass for vendor-to-admin review queue submission**. It remains in the queue for subsequent review testing; it was not published.
5. Sampled vendor layout at effective widths 320, 390, 1024 and 1366 CSS px: no input/textarea/button extended beyond the viewport in DOM bounds checks. A 390 px screenshot was visually inspected. Attempts at 768/1920 did not reliably settle at those widths and are not counted. No real-device, screen-reader or full visual comparison pass is claimed. Temporary viewport override was reset.
6. Captured browser error/warning log sample was empty; this is not a complete network or console audit.

## Outstanding work

- Push/deploy partner OTP forms and demo-seed removal, establish deployed commit, then retest direct partner sign-in and new business signup.
- Provide actual dealer qualification and facility evidence, or a separately designed isolated fixture environment, to test PO submission/release and technical proposal approval without claiming fabricated qualifications.
- Complete normal customer purchase, sandbox payment, order tracking, fulfillment, cancellation/restocking and delivered-product review in a controlled run. Owner previously reported payment success; it was not repeated in this run.
- Exercise uploads, admin review decisions, two-account-per-role isolation, session expiry/replay, invalid/duplicate signup, browser/device matrix and the remaining handbook checks.
- Reconcile the 8 failing automated assertions with current contracts and intended UI. Do not remove assertions simply to obtain a green result.
- Confirm staging/public-site designation, test payment keys, provider configuration and storage isolation before broader transactional testing. This report does not assert environment isolation or release readiness.

No commits or deployments were made during this QA run.
