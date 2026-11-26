# OMart staging QA run - 25 November 2026

Local fix follow-up: see [26 November verification](qa-fixes-2026-11-26.md). Changes are not deployed; original staging Fail results remain open pending retest.

Environment: https://omart.onrender.com (designated staging by the user).
Tester: Codex, in-app browser. Deployed commit/build: not established; do not substitute the local commit.
Scope: initial logged-out smoke and prerequisites for the P0 test pass. This run is incomplete and is not release approval.

## Observed staging evidence

- Render initially displayed its application-waking screen, then the storefront loaded over HTTPS.
- Shop all products opened `/#shop` and rendered the product catalog.
- Groundnut(Palli) opened at `/store/?product=1795288920320`. Refresh returned to the same product after a loading state.
- All product cards observed in the catalog showed SOLD OUT with disabled order buttons and a displayed price of INR 1. The inspected Groundnut product reported 0 units of stock and missing pack/net quantity metadata. No in-stock checkout fixture was available.
- The empty shopping bag showed an empty-state message and a login link. Its Demo payment region explicitly stated: "Live payments are disabled. You can submit a test order request and review it in the admin panel."
- Login and signup forms loaded. Empty submission focused the first required field; no per-field inline error text appeared in the captured DOM. Native popup display and network submission were not fully verified.
- Signup states that a six-digit email code is required. No account was registered and no email was sent.
- Opening Admin operations while logged out showed only the admin password gate, not catalog/order records.
- Captured browser error/warning logs were empty for the navigation session. This is not a complete network audit.

## Handbook results

| Check | Result | Evidence / remaining work |
| --- | --- | --- |
| ENV-02 | Blocked | Demo-payment notice verified, but email/SMS/push test configuration and provider isolation remain unverified. |
| ENV-04 | Blocked | User reports a single OMart site and empty Customers/Orders; independent storage/key isolation evidence remains outstanding. |
| ENV-05 | Blocked | Tested deployed commit/build not established. Obtain from Render deployment details. |
| UI-11 | Blocked | Product deep-link refresh worked; all other routes still require refresh checks. |
| UI-20 | Blocked | Empty login/signup checked in part; required focus worked, inline messages were absent from captured DOM. Complete visual/network verification across forms. |
| UI-41 | Blocked | Empty shopping bag displayed guidance; other empty lists require accounts. |
| UI-04 | Blocked | No captured console errors/warnings; all pages and network responses not yet audited. |
| AUTH-01 / AUTH-05 / AUTH-10 | Blocked | Dedicated verified test accounts and controlled email delivery access required. |
| ROLE checks | Blocked | Logged-out admin gate observed; API enforcement, two-account isolation and each role remain untested. |
| SHOP checkout/payment checks | Blocked | No in-stock product fixture; customer login and order submission not yet exercised. |

Each row above is a partial observation, not a whole-check Pass. No confirmed bug is filed from these prerequisites alone. The missing stock is a test-data blocker until the intended seed state is established. Review the inline-validation observation against UI-20 before classifying it as a bug.

## Next steps

1. User signs into the existing admin gate privately in the testing browser; do not paste passwords into chat.
2. Record the Render deployed commit/build.
3. Prepare clearly labelled QA test products with stock and complete price/pack details; do not overwrite existing catalog records.
4. Arrange dedicated customer, staff and vendor test accounts (two per role for ownership checks) plus a controlled verification mailbox.
5. Run complete P0 scenarios, record evidence and failures against individual handbook IDs, then proceed to P1/regression.

No server-side records, credentials or deployment settings were changed in this initial pass. No payment, WhatsApp message, newsletter subscription or notification was sent.

## Follow-up after private admin sign-in

User completed admin sign-in in the testing browser. The dashboard showed 108 catalog items, 0 available units, 108 sold-out warnings and 0 active orders. Existing partner scopes include demo and suspended partner entries; empty Orders does not imply an entirely empty database.

Created one separate staging fixture, leaving the original catalog unchanged:

- Product: QA TEST ONLY - Checkout Millet 500 g
- SKU: QA-20261125-CHECKOUT
- Product ID: 1795597230165
- URL: https://omart.onrender.com/store/?product=1795597230165
- Category: Millets. Pack: 500 g. Stock: 20. Base price: INR 100. MRP: INR 120. Product discount: 10%. Selling price: INR 90.
- Description explicitly labels the record as a disposable QA fixture, not for sale or fulfilment. No photo, barcode or batch dates were fabricated.

### Executed fixture scenarios

| Scenario | Result | Evidence |
| --- | --- | --- |
| OMART-QA-01: Create test product | Pass | Product saved confirmation; catalog count increased to 109; filtered SKU matched exactly one row with 20 units and INR 90 price. |
| OMART-QA-02: Refresh persistence | Pass | Refreshed admin, searched SKU and reopened editor; base 100, MRP 120, discount 10, stock 20 and 500 g persisted. |
| OMART-QA-03: Reject discount above limit | Pass (browser constraint only) | Entered 100% and clicked Save. Editor stayed open; field invalid with max 99. Cancelled the unsaved edit. Server-side bypass not tested. |
| OMART-QA-04: Published product arithmetic | Pass | Public product displayed INR 90, MRP 120, INR 30 savings, 25% off MRP and INR 180/kg. These agree with the configured prices and 500 g pack. |
| OMART-QA-05: Quantity above stock | Pass (browser constraint only) | Quantity 21 reported invalid against max 20. Restored 1. Server-side order enforcement remains untested. |
| OMART-QA-06: Logged-out add-to-cart gate | Pass | Clicking Add to cart redirected to customer login; cart remained at 0. |
| OMART-QA-07: Empty order view | Pass | Admin order tab showed 0 requests, search/status controls and no-orders guidance. |

These are narrowly scoped project-specific scenario results, not complete handbook-check passes. Checkout remains Blocked pending customer authentication. In-stock fixture prerequisite is now resolved. No test orders or payments have been submitted. Retain the labelled fixture for the continuing run; clean it up after testing.

## Signup blocker reported during customer handoff

User screenshot shows: "Email verification is temporarily unavailable. Please try signing up later."

Bug QA-STAGING-001 (AUTH-01), severity S2, open: new customers cannot complete registration on staging. Reproduction: open signup and submit registration; user reports the unavailable verification message instead of receiving a code. Reporter: user; evidence: screenshot supplied in chat. Deployed build remains unidentified. This is a reported staging failure; exact submitted fields, HTTP response and independent reproduction remain pending.

Local source `server.mjs` returns this exact message with HTTP 503 when `welcomeMailer.enabled` is false, before account creation. `welcome-email.mjs` enables the mail transport through server-side SMTP configuration. This supports missing mail configuration as the likely cause; deployed settings and logs have not been independently inspected. Customer authentication and checkout checks remain Blocked. Configure a controlled staging email provider, restart and retest signup, delivery and verification before closing this issue. Do not switch to the temporary demo launcher or bypass verification to conceal this failure.

## Catalog and responsive follow-up

Email verification testing deferred by the user. Continued with logged-out catalog checks in the staging browser. Deployed build remains unknown.

| Scenario | Result | Evidence |
| --- | --- | --- |
| OMART-QA-08: SKU search | Pass | Searching QA-20261125-CHECKOUT showed the single QA product at INR 90 with 500 g pack. |
| OMART-QA-09: Unmatched search | Pass | QA-NO-MATCH-20261125 displayed "No products match your search." |
| OMART-QA-10: Category filter/reset | Pass | With search cleared, Spices became the selected filter and showed turmeric products with no Groundnut result. All products restored the QA product. |
| OMART-QA-11: Catalog horizontal overflow | Pass (measurement only) | At viewport widths 320/390/768/1024/1366/1920, document scrollWidth equalled clientWidth: 305/375/753/1009/1351/1905 respectively. This does not establish visual correctness or a whole RSP-01 Pass across all pages. |
| RSP-03: Mobile menu | Fail | At 390 x 844 the menu opened, but scrolling the page behind it changed scrollY from 5666.4 to 6510.4 while Mobile navigation remained visible. Clicking outside closed it. Rotation/submenus and real-device checks remain pending. |

Bug QA-STAGING-002: Background scroll remains enabled while mobile menu is open. Severity S3 (navigation remains usable; close menu to scroll normally), priority pending project lead, status Open. Browser: in-app browser, 390 x 844 emulated viewport; browser version and deployed build not established. Reproduce: open `/store/#shop`, open Open menu, scroll the page outside the menu. Expected under RSP-03: background page stays fixed. Actual: background moves 844 px while menu remains open; computed body/html overflow were both visible. Evidence: browser scroll measurements and screenshot observed during the run. One measured reproduction. Retest after fix on the new staging build.

Temporary viewport overrides were reset. Search was cleared and All products restored. No server records were modified in this follow-up. No captured console warnings/errors appeared during these checks. Signup, verified customer access and checkout remain Blocked.

## Tracking and partner entry follow-up

Continued on the user-designated staging site with email verification deferred. Build remains unidentified; browser version not recorded.

| Scenario | Result | Evidence / limits |
| --- | --- | --- |
| OMART-QA-12: Empty tracking submission | Pass (required-field focus only) | Track order with both fields empty focused Order reference. No inline messages were observed; full UI-20 requirements remain unverified. |
| OMART-QA-13: Nonexistent order tracking | Pass | Submitted synthetic reference QA-NONEXISTENT-20261125 with synthetic invalid key. Alert: "Order not found. Check the order reference and tracking key." No order details appeared. This does not prove existing-order key isolation. |
| OMART-QA-14: Tracking route refresh | Pass | Refresh retained the tracking route and its two-field form; form inputs reset. |
| OMART-QA-15: Logged-out partner desk | Pass (UI gate only) | Partner with O'Mart opened Stakeholder login with email/password. Empty Login focused Email. Protected records and actions were not shown. API enforcement remains untested. |
| OMART-QA-16: Vendor legacy route | Pass | /vendor.html redirected to /store/?partners=1&role=supplier and displayed Vendor login plus the public application form. Refresh retained the vendor view. |
| OMART-QA-17: Empty vendor application | Pass (required-field focus only) | Submit supplier application with empty fields focused Company / business name. No valid application data, credentials or files were submitted. |

Additional observations for later review: vendor page has one h1 and document language en. No privacy/terms/refund/cookie links were found on that page; legal scope and existence elsewhere require review under UI-52. No captured console warnings/errors appeared. No new confirmed defect was filed from this batch. Existing-order tracking, authenticated partner operations, cross-account permissions and full handbook checks remain outstanding. No records or settings were changed.

## Accessibility basics and public-page details

Tested homepage `/store/` and vendor page `/store/?partners=1&role=supplier` in the staging in-app browser. Deployed build and browser version remain unidentified.

| Scenario | Result | Evidence / limits |
| --- | --- | --- |
| OMART-QA-18: Vendor form label associations | Pass (DOM association only) | All 20 visible main-form inputs, textareas and file controls had associated HTML labels. Screen-reader announcements and error associations remain untested. |
| OMART-QA-19: Basic document structure | Pass (limited) | Homepage and vendor page each had one h1 and language en. Full heading hierarchy and screen-reader traversal remain untested. |
| OMART-QA-20: Image alt attribute presence | Pass (attribute presence only) | Vendor-page images had alt attributes; homepage images also had alt attributes, with empty alt on some decorative images. Text accuracy and decorative classification still need visual review. Initial image load status was sampled during loading/lazy loading and is not evidence of broken images. |
| OMART-QA-21: Mobile menu keyboard open/close | Pass | After refresh, Tab focused Sign up & save, then logo, then menu summary. Enter opened Mobile navigation; Escape closed it and focus stayed on the summary. Full focus containment and every navigation link remain untested. |
| A11Y-13: Skip-to-content link | Fail | First Tab on refreshed homepage focused Sign up & save. DOM contained no skip link on homepage or vendor view. |
| UI-05: Distinct page titles | Fail (title subrequirement) | Homepage and vendor view both used O'Mart Organic — Naturally good, instead of distinct page titles. Favicon/logo subrequirements still need complete checks. |

Bug QA-STAGING-003, severity S3, priority pending, Open: no skip-to-content link (A11Y-13, P2). Reproduce: refresh homepage and press Tab once. Expected: skip link becomes available. Actual: promotion signup link receives focus and no skip link exists. Affects keyboard users needing to bypass repeated navigation. Evidence: focused element and anchor inspection. One keyboard reproduction plus DOM check on two views.

Bug QA-STAGING-004, severity S4, priority pending, Open: homepage and vendor view have identical document titles (UI-05, P2). Reproduce: visit homepage, note browser title, then vendor view and compare. Expected: each page has its own title. Actual: both use the generic brand title. Evidence: document.title inspection on both views. One navigation comparison; no code changes made.

UI-52 scope review: no privacy, terms, refund or cookie anchors appeared on either inspected view. Their required scope and existence elsewhere remain unverified; do not mark this check Pass. Full accessibility audit, contrast, screen readers and real-device checks remain outstanding. No server-side records or settings changed in this batch.

## Shopping bag and FAQ keyboard follow-up

| Scenario | Result | Evidence / limits |
| --- | --- | --- |
| OMART-QA-22: Bag initial focus | Pass | Opening Cart 0 focused Close shopping bag. Tab moved to the login link within the bag. |
| OMART-QA-23: Bag Escape and focus restoration | Pass | Escape closed the dialog and restored focus to the Cart button. |
| OMART-QA-24: FAQ toggle | Pass | Clicking What can I shop for at O'Mart? opened the answer. Enter on the focused summary closed it. |

A11Y-12 remains incomplete: reverse-tab focus containment needs further verification. A Shift+Tab probe from the close button left the focused element outside the queried role-based dialog; the next Tab returned to Close shopping bag. Because native dialog semantics/browser chrome focus were not distinguished in that probe, this is inconclusive and is not filed as a confirmed defect. No records or settings changed. Email and checkout remain deferred/Blocked.

## History, newsletter validation and missing page

| Scenario | Result | Evidence / limits |
| --- | --- | --- |
| OMART-QA-25: Empty newsletter | Pass (required-field constraint only) | Subscribe with no email focused Enter your email and the field matched :invalid. No email address submitted; delivery/subscription persistence untested. |
| OMART-QA-26: Product browser history | Pass | Opened Groundnut from homepage; Back restored homepage and Forward restored the same product URL/content. This does not establish multi-step form preservation. |
| UI-13: Missing-page presentation | Fail | Visiting /qa-missing-page-20261125 showed raw JSON {"error":"Not found."}, with no custom error page or navigation back. HTTP status not independently inspected. |

Bug QA-STAGING-005, S3, Open, priority pending: unknown public route renders API-style JSON instead of a helpful 404 page (UI-13, P2; also relevant SEO-17). Staging URL https://omart.onrender.com/qa-missing-page-20261125. Expected: custom missing-page view with a way back. Actual: only raw error JSON. One reproduction in in-app browser; build/version unidentified. Returned to the prior product and verified Groundnut heading visible. No records/settings changed.

## Product section links and unavailable-product recovery

| Scenario | Result | Evidence / limits |
| --- | --- | --- |
| OMART-QA-27: Ingredients deep link | Pass | Groundnut Ingredients & care link set #ingredientsTitle; target existed and product query ID 1795288920320 and heading were retained. Refresh restored the product with the same hash. |
| OMART-QA-28: Product image loads | Pass (single image) | Groundnut main image complete with natural width 1086 and descriptive alt. No full asset audit implied. |
| OMART-QA-29: Sold-out product controls | Pass (UI only) | Groundnut stock 0 matched Currently out of stock; quantity controls and both Sold out buttons were disabled. Server-side stock enforcement not tested. |
| OMART-QA-30: Nonexistent product recovery | Pass (presentation only) | Synthetic ID 999999999999999 displayed Product not found with a removal explanation and Back to shop. Clicking returned to /store/#shop and visible Shop our collection heading. HTTP status not independently checked; SEO-17 remains unverified. |

No new confirmed defect in this batch. Missing Groundnut pack/ingredients metadata remains a catalog-completeness observation; QA fixture data is separate. No server-side data/settings changed. Build/version remains unidentified and authenticated flows remain Blocked.

## Search edge cases and product reflow

| Scenario | Result | Evidence / limits |
| --- | --- | --- |
| OMART-QA-31: Case-insensitive search | Pass | groundnut and GROUNDNUT both showed Groundnut(Palli). |
| OMART-QA-32: Search surrounding spaces | Pass | Two spaces before and after Groundnut still matched the product. |
| OMART-QA-33: Literal script-shaped search | Pass (single UI input only) | Entering <script>alert(1)</script> as search text produced the no-products message and no observed execution. This is not a general XSS/security assessment. |
| OMART-QA-34: QA product horizontal reflow | Pass (measurement only) | At actual measured viewport widths 320/390/768/1024/1366/1920, document scrollWidth equalled clientWidth (305/375/753/1009/1351/1905). Initial resize probes sampled stale widths; missing widths were rerun with a DOM snapshot before measurement. |

At 320 px, screenshot inspection showed the product heading wrapping and the sticky 500 g / INR 90 / Add to bag control visible. Only the initial viewport was visually inspected; all-page reflow and real-device usability are not established. QA fixture used its emoji image fallback. Temporary viewport overrides reset. No new defect confirmed and no server records/settings changed.

## Product quantity boundaries

OMART-QA-35: Pass (HTML constraints only). QA fixture quantity min 1, max 20, step 1: values 0 and -1 invalid (underflow); 1.5 invalid (step mismatch); 20 valid; 21 invalid (overflow). No cart submission used these values. This does not establish rejection by the cart handler or API.

OMART-QA-36: Pass. Increase button disabled at 20; decrease button disabled at 1. Normal increase changed 1 to 2 and decrease restored 1. An attempted click at the upper limit was correctly blocked by the disabled control. Quantity restored to 1. No new confirmed defect; no server records/settings changed. Authenticated checkout and server-side stock enforcement remain Blocked.

## Footer links and homepage navigation

| Scenario | Result | Evidence / limits |
| --- | --- | --- |
| OMART-QA-37: Story footer link | Pass (destination) | From the product view, Our Story opened /store/#our-way, rendered the homepage and had a matching target element. |
| OMART-QA-38: Values footer link | Pass (destination) | Our Values opened /store/#values with a matching target element. |
| OMART-QA-39: Contact footer link | Pass (destination) | Contact Us opened /store/#contact with a matching target element. |
| OMART-QA-40: Brand logo home link | Pass | Logo opened /store/#home with home target and homepage h1. |
| OMART-QA-41: Homepage external-link attributes | Pass (attributes only) | Five HTTPS anchors had target _blank and rel noopener noreferrer. Destinations were not opened and no messages sent. No href exactly # anchors appeared. |

These sampled links do not complete UI-10 for every page or certify third-party destination behaviour under UI-16. No new defect confirmed; no server records/settings changed. Authentication-dependent scenarios and broader release evidence remain outstanding.

## Admin catalog combined filters

Existing admin session was still active. Dashboard showed 109 products, 20 units, 108 sold-out warnings and zero active orders.

| Scenario | Result | Evidence |
| --- | --- | --- |
| OMART-QA-42: In-stock filter | Pass | Exactly one result: QA fixture, 20 units, INR 90. |
| OMART-QA-43: Combined empty filter | Pass | In stock plus Spices showed 0 of 109 products and a no-matching-products message. |
| OMART-QA-44: Combined populated filter | Pass | Out of stock plus Spices showed 28 of 109 products; sampled rows were Spices, 0 units and Out of stock. |
| OMART-QA-45: Saved fixture inspection | Pass | SKU search found one fixture; editor retained base 100, MRP 120, discount 10, stock 20 and pack 500 g. Cancelled without saving. |
| OMART-QA-46: Reset filters | Pass | All categories, All stock levels and blank search restored 109 of 109 products. |

No server records/settings changed and no new defect confirmed. This is not a complete admin or permission-matrix pass. Build remains unidentified; customer login/checkout remain Blocked.

## Admin cancellation and editor keyboard dismissal

| Scenario | Result | Evidence |
| --- | --- | --- |
| OMART-QA-47: Cancel unsaved price edit | Pass | Changed QA fixture base price from 100 to 110 in the editor, clicked Cancel, reopened; base price remained 100. No Save performed. |
| OMART-QA-48: Escape closes editors | Pass (dismissal only) | Escape closed Edit product and Add a product dialogs. Catalog count remained 109. |
| A11Y-12: Editor focus restoration | Fail (return-focus subrequirement) | After opening Edit from the filtered QA product row and dismissing with Escape, document.activeElement was BODY rather than the Edit button. |

Bug QA-STAGING-006, S3, Open, priority pending: product editor does not return focus to its opener after Escape. Reproduction: admin search QA-20261125-CHECKOUT, click Edit, press Escape, inspect focus. Expected: focus returns to Edit. Actual: BODY receives focus, forcing keyboard users to find their place again. One observed reproduction in staging in-app browser; deployed build/version unidentified. Other A11Y-12 requirements remain incompletely tested. Cleared search after the checks. No records/settings saved or deleted.

## Admin product numeric and required-field constraints

| Scenario | Result | Evidence / limits |
| --- | --- | --- |
| OMART-QA-49: Stock numeric constraints | Pass (HTML only) | -1 and 1.5 invalid; 0 and 20 valid. Field min 0, step 1. No saves attempted with these values. |
| OMART-QA-50: Discount numeric constraints | Pass (HTML only) | -1 and 100 invalid; 0 and 99 valid. Field min 0, max 99, step 1. |
| OMART-QA-51: Required product name | Pass (constraint/focus only) | Cleared name and clicked Save. Editor remained open with empty invalid required name focused. No successful save; cancelled. Inline-message requirements remain incompletely tested. |
| OMART-QA-52: Fixture unaffected by validation tests | Pass | Reopened editor and confirmed original name, base 100, MRP 120, discount 10, stock 20, pack 500 g. Cancelled and cleared catalog search. |

Price scope question: Base selling price has min 1 and step 1; -1, 0 and 0.01 all invalid. Whether fractional-rupee base prices should be accepted requires the agreed pricing specification; record as an observation, not an assumed Pass/Fail. Server validation and API/UI parity remain untested for these boundaries. No persisted data/settings changes or new confirmed defect in this batch.

## Admin responsive layout measurements

OMART-QA-53: Pass (page-width measurement only). Admin catalog at actual viewport widths 320, 390, 768, 1024, 1366 and 1920 had document scrollWidth equal to clientWidth: 305, 375, 753, 1009, 1351 and 1905 respectively. No page-level horizontal overflow measured.

OMART-QA-54: Pass (table container structure only). The catalog table was 1108 px wide at smaller widths and its parent used overflow-x auto with widths 271/342/703/959 px. At 1366 and 1920, table and parent measured 1270 px. This provides contained horizontal scrolling rather than page widening; actual touch/keyboard scrolling to every action remains untested under RSP-11.

A settled 390 x 844 screenshot of the currently visible admin password/abandoned-cart section showed labels wrapping and controls fitting within the viewport. No credentials entered or settings changed. Initial screenshot during resize was stale and was superseded by a settled DOM/width observation and screenshot. Whole-page visual review, other admin tabs and real-device checks remain incomplete. Viewport override reset; no new confirmed defect.

## Admin partner subviews and empty-order filters

| Scenario | Result | Evidence / limits |
| --- | --- | --- |
| OMART-QA-55: Partner list loads | Pass | Partners tab transitioned from loading to five business records with Approved/Suspended statuses. No status changes or record actions performed. |
| OMART-QA-56: Wholesale empty subview | Pass | Wholesale purchase orders displayed table headings and no-matching-orders guidance. Actual PO lifecycle remains untested. |
| OMART-QA-57: Vendor proposal empty subview | Pass | Vendor / Labs proposals displayed no-matching-records guidance. Actual proposal lifecycle remains untested. |
| OMART-QA-58: Empty retail order filters | Pass (empty-state handling only) | Nonexistent QA reference plus Shipped status kept the empty list stable with no-orders guidance. Because there are no orders, correctness of filtering populated records is not established. |

Cleared order search, reset All statuses, returned to Catalog showing 109 of 109. No captured console warnings/errors. No new defect confirmed and no records/settings changed. Partner approvals, payment/release actions, populated-order filtering and role isolation remain outstanding.

## Pack variant editor preparation and cancellation

OMART-QA-59: Pass (editor preparation only). From QA fixture Edit, Add pack variant opened an Add product form explaining that a new size, unique SKU, price and stock are needed. Name/category/descriptions/care data copied from the original. SKU and pack quantity cleared, stock reset to 0, base/MRP reset to 1, and a draft pack-group value packs-1795597230165 appeared. Discount 10% was inherited. These are observed defaults; no new variant saved and saved variant linking remains untested.

OMART-QA-60: Pass. Cancelled the draft variant, reopened original, confirmed original SKU QA-20261125-CHECKOUT, stock 20 and blank original pack group. Cancelled and cleared search; total remained 109 products. No unintended pack linkage or new product persisted. No new defect confirmed.

## Saved QA pack variant and storefront switching

Created a second clearly labelled QA fixture through Add pack variant: QA TEST ONLY - Checkout Millet 1 kg, SKU QA-20261125-CHECKOUT-1KG, ID 1795599784577. Base INR 200, MRP INR 240, inherited discount 10%, selling price INR 180, stock 5. Retained QA-only descriptions; no real goods/payment/order involved. Catalog now 110 items and 25 units; dashboard correctly showed 1 low-stock warning plus 108 sold-out items.

OMART-QA-61: Pass. Saved variant appeared alongside original under SKU search; separate price, pack and stock values matched inputs. The 5-unit variant was labelled Low stock against the 10-unit threshold.

OMART-QA-62: Pass. Storefront 1 kg product showed both pack links, INR 180, MRP 240, INR 60 savings, 25% off MRP and INR 180/kg.

OMART-QA-63: Pass. Switching to 500 g changed URL to original product, showed INR 90 add button and quantity max 20. Switching back to 1 kg restored variant URL and max 5. No cart/order submission. Both labelled fixtures retained for ongoing QA and eventual cleanup. Full pack checkout and persisted order-line verification remain Blocked by customer authentication. No new defect confirmed.

## Duplicate SKU save attempt

OMART-QA-64: Pass. Opened the 1 kg QA fixture and replaced its SKU with the existing 500 g SKU QA-20261125-CHECKOUT, then clicked Save. Editor remained open and displayed "Product 110: SKU is already in use." This was an actual staging save attempt; HTTP status was not independently captured.

OMART-QA-65: Pass. Error retained attempted SKU and 1 kg pack so data was not lost. Cancelled, reopened the 1 kg fixture and confirmed saved SKU remained QA-20261125-CHECKOUT-1KG and stock 5. No conflicting SKU persisted; clearing search showed 110 of 110 products. No new confirmed defect. This tests one exact duplicate, not case/whitespace/concurrent collision handling.

## Full handbook reconciliation and endpoint checks

Rebuilt the check inventory from PDF layout/ID columns: 552 unique checks (224 P0, 240 P1, 88 P2). Initial text extraction omitted REL-08 when a MOB-90 reference was treated as a row. Corrected per-ID results and evidence dependencies are in qa-remaining-handbook-checks.md. The 65 project-specific scenarios are not 65 completed whole handbook checks. No whole-check Pass or lead-approved N/A is claimed.

Readiness endpoint /api/v1/health/ready displayed status ready, storage mongo and payments disabled. Healthy-state observation only; failure injection/HTTP status not checked, so API-35 remains Blocked.

/robots.txt and /sitemap.xml both displayed the Not found JSON body. Homepage DOM had no robots/googlebot meta tag, canonical link or description at the sampled observation; no visible build identification in footer. Response headers, indexing status and other build endpoints were not checked. ENV-03/ENV-05 remain Blocked pending complete evidence; do not infer noindex headers from DOM absence.

Bug QA-STAGING-007, S3, Open, priority pending: sitemap endpoint missing (SEO-03, P1). One staging browser request to /sitemap.xml rendered {"error":"Not found."} instead of an XML sitemap. Expected sitemap existence; Search Console submission and canonical URL validity could not be checked. Build/version remains unidentified. Treat launch SEO relevance as needing project-lead review because the current environment is staging. No data/settings changed.

Remaining work requires verified accounts/controlled email, two-account role fixtures, deployed commit identification, API/database/provider access, browser and real-device matrix, performance/security tooling and release/backup/rollback/client evidence. Email-dependent tests remain deferred by the user. No release approval is implied.
