# Remaining handbook checks - OMart

Reviewed 25 November 2026 against the 78-page handbook and qa-staging-run-2026-11-25.md. This is a coverage reconciliation, not release approval.

## Coverage accounting

- 552 unique handbook table checks extracted by ID-column position and tier. This supersedes the initial 551-row extraction, which lost REL-08 to a MOB-90 cross-reference.
- 65 numbered project-specific scenarios have results in the staging run. They are not 65 completed handbook checks: many verify only one subcondition.
- 7 handbook IDs have reported/observed failing subrequirements. All other whole-check results remain Blocked pending complete evidence or scope approval. No full handbook Pass or N/A is claimed.
- The deployed commit and browser version are still unrecorded. Local tests are separate developer evidence.

## Next work by dependency

1. Identify the deployed Render commit and freeze a test build. Provision two dedicated accounts per role and controlled data; resume email setup only when the user requests it.
2. Finish authenticated P0 registration/login/session, permission matrix, cart/checkout, duplicate submission, stock and order flows; retain disabled live payments.
3. Complete API validation/status, uploads, concurrency, jobs, notifications and MongoDB integrity/backup checks using isolated fixtures and provider observability.
4. Run the browser/device matrix, screen-reader/contrast/accessibility audits, performance baselines and security baseline with their required tools and budgets.
5. Retest the seven reported defects on a new staging build. Complete release/client approval and rollback evidence before release.

## Complete per-ID disposition

| ID | Tier | PDF page | Result | Remaining evidence / blocker |
| --- | --- | --- | --- | --- |
| ENV-01 | P1 | 5 | Blocked | Render deployment commit, provider configuration, production comparison and isolation/reset evidence required. |
| ENV-02 | P0 | 5 | Blocked | Render deployment commit, provider configuration, production comparison and isolation/reset evidence required. |
| ENV-03 | P1 | 5 | Blocked | Render deployment commit, provider configuration, production comparison and isolation/reset evidence required. |
| ENV-04 | P0 | 5 | Blocked | Render deployment commit, provider configuration, production comparison and isolation/reset evidence required. |
| ENV-05 | P1 | 5 | Blocked | Render deployment commit, provider configuration, production comparison and isolation/reset evidence required. |
| ENV-06 | P2 | 5 | Blocked | Render deployment commit, provider configuration, production comparison and isolation/reset evidence required. |
| UI-01 | P1 | 8 | Blocked | Partial UI samples recorded; full page/form/state coverage, approved designs and network/error tests still required. |
| UI-02 | P1 | 8 | Blocked | Partial UI samples recorded; full page/form/state coverage, approved designs and network/error tests still required. |
| UI-03 | P2 | 8 | Blocked | Partial UI samples recorded; full page/form/state coverage, approved designs and network/error tests still required. |
| UI-04 | P1 | 8 | Blocked | Partial UI samples recorded; full page/form/state coverage, approved designs and network/error tests still required. |
| UI-05 | P2 | 8 | Fail | QA-STAGING-004: homepage/vendor titles identical; other subchecks incomplete. |
| UI-06 | P2 | 8 | Blocked | Partial UI samples recorded; full page/form/state coverage, approved designs and network/error tests still required. |
| UI-07 | P2 | 8 | Blocked | Partial UI samples recorded; full page/form/state coverage, approved designs and network/error tests still required. |
| UI-10 | P1 | 8 | Blocked | Partial UI samples recorded; full page/form/state coverage, approved designs and network/error tests still required. |
| UI-11 | P0 | 8 | Blocked | Partial UI samples recorded; full page/form/state coverage, approved designs and network/error tests still required. |
| UI-12 | P1 | 9 | Blocked | Partial UI samples recorded; full page/form/state coverage, approved designs and network/error tests still required. |
| UI-13 | P2 | 9 | Fail | QA-STAGING-005: missing route displays raw JSON. |
| UI-14 | P1 | 9 | Blocked | Partial UI samples recorded; full page/form/state coverage, approved designs and network/error tests still required. |
| UI-15 | P2 | 9 | Blocked | Partial UI samples recorded; full page/form/state coverage, approved designs and network/error tests still required. |
| UI-16 | P2 | 9 | Blocked | Partial UI samples recorded; full page/form/state coverage, approved designs and network/error tests still required. |
| UI-20 | P0 | 9 | Blocked | Partial UI samples recorded; full page/form/state coverage, approved designs and network/error tests still required. |
| UI-21 | P1 | 9 | Blocked | Partial UI samples recorded; full page/form/state coverage, approved designs and network/error tests still required. |
| UI-22 | P1 | 9 | Blocked | Partial UI samples recorded; full page/form/state coverage, approved designs and network/error tests still required. |
| UI-23 | P0 | 9 | Blocked | Partial UI samples recorded; full page/form/state coverage, approved designs and network/error tests still required. |
| UI-24 | P0 | 9 | Blocked | Partial UI samples recorded; full page/form/state coverage, approved designs and network/error tests still required. |
| UI-25 | P1 | 9 | Blocked | Partial UI samples recorded; full page/form/state coverage, approved designs and network/error tests still required. |
| UI-26 | P1 | 9 | Blocked | Partial UI samples recorded; full page/form/state coverage, approved designs and network/error tests still required. |
| UI-27 | P1 | 10 | Blocked | Partial UI samples recorded; full page/form/state coverage, approved designs and network/error tests still required. |
| UI-28 | P2 | 10 | Blocked | Partial UI samples recorded; full page/form/state coverage, approved designs and network/error tests still required. |
| UI-29 | P2 | 10 | Blocked | Partial UI samples recorded; full page/form/state coverage, approved designs and network/error tests still required. |
| UI-30 | P1 | 10 | Blocked | Partial UI samples recorded; full page/form/state coverage, approved designs and network/error tests still required. |
| UI-31 | P2 | 10 | Blocked | Partial UI samples recorded; full page/form/state coverage, approved designs and network/error tests still required. |
| UI-40 | P1 | 10 | Blocked | Partial UI samples recorded; full page/form/state coverage, approved designs and network/error tests still required. |
| UI-41 | P1 | 10 | Blocked | Partial UI samples recorded; full page/form/state coverage, approved designs and network/error tests still required. |
| UI-42 | P1 | 10 | Blocked | Partial UI samples recorded; full page/form/state coverage, approved designs and network/error tests still required. |
| UI-43 | P1 | 10 | Blocked | Partial UI samples recorded; full page/form/state coverage, approved designs and network/error tests still required. |
| UI-44 | P1 | 10 | Blocked | Partial UI samples recorded; full page/form/state coverage, approved designs and network/error tests still required. |
| UI-45 | P1 | 10 | Blocked | Partial UI samples recorded; full page/form/state coverage, approved designs and network/error tests still required. |
| UI-50 | P1 | 11 | Blocked | Partial UI samples recorded; full page/form/state coverage, approved designs and network/error tests still required. |
| UI-51 | P1 | 11 | Blocked | Partial UI samples recorded; full page/form/state coverage, approved designs and network/error tests still required. |
| UI-52 | P1 | 11 | Blocked | Partial UI samples recorded; full page/form/state coverage, approved designs and network/error tests still required. |
| UI-53 | P1 | 11 | Blocked | Partial UI samples recorded; full page/form/state coverage, approved designs and network/error tests still required. |
| RSP-01 | P0 | 12 | Blocked | Partial six-width measurements recorded; all-page visual, browser matrix and real iPhone/Android/tablet tests still required. |
| RSP-02 | P1 | 12 | Blocked | Partial six-width measurements recorded; all-page visual, browser matrix and real iPhone/Android/tablet tests still required. |
| RSP-03 | P0 | 12 | Fail | QA-STAGING-002: mobile menu allows background scrolling. |
| RSP-04 | P0 | 12 | Blocked | Partial six-width measurements recorded; all-page visual, browser matrix and real iPhone/Android/tablet tests still required. |
| RSP-05 | P1 | 12 | Blocked | Partial six-width measurements recorded; all-page visual, browser matrix and real iPhone/Android/tablet tests still required. |
| RSP-06 | P1 | 13 | Blocked | Partial six-width measurements recorded; all-page visual, browser matrix and real iPhone/Android/tablet tests still required. |
| RSP-07 | P2 | 13 | Blocked | Partial six-width measurements recorded; all-page visual, browser matrix and real iPhone/Android/tablet tests still required. |
| RSP-08 | P1 | 13 | Blocked | Partial six-width measurements recorded; all-page visual, browser matrix and real iPhone/Android/tablet tests still required. |
| RSP-09 | P1 | 13 | Blocked | Partial six-width measurements recorded; all-page visual, browser matrix and real iPhone/Android/tablet tests still required. |
| RSP-10 | P1 | 13 | Blocked | Partial six-width measurements recorded; all-page visual, browser matrix and real iPhone/Android/tablet tests still required. |
| RSP-11 | P1 | 13 | Blocked | Partial six-width measurements recorded; all-page visual, browser matrix and real iPhone/Android/tablet tests still required. |
| RSP-12 | P1 | 13 | Blocked | Partial six-width measurements recorded; all-page visual, browser matrix and real iPhone/Android/tablet tests still required. |
| RSP-13 | P1 | 13 | Blocked | Partial six-width measurements recorded; all-page visual, browser matrix and real iPhone/Android/tablet tests still required. |
| RSP-14 | P1 | 13 | Blocked | Partial six-width measurements recorded; all-page visual, browser matrix and real iPhone/Android/tablet tests still required. |
| RSP-15 | P2 | 13 | Blocked | Partial six-width measurements recorded; all-page visual, browser matrix and real iPhone/Android/tablet tests still required. |
| RSP-16 | P2 | 13 | Blocked | Partial six-width measurements recorded; all-page visual, browser matrix and real iPhone/Android/tablet tests still required. |
| RSP-17 | P2 | 13 | Blocked | Partial six-width measurements recorded; all-page visual, browser matrix and real iPhone/Android/tablet tests still required. |
| RSP-18 | P2 | 13 | Blocked | Partial six-width measurements recorded; all-page visual, browser matrix and real iPhone/Android/tablet tests still required. |
| RSP-19 | P2 | 14 | Blocked | Partial six-width measurements recorded; all-page visual, browser matrix and real iPhone/Android/tablet tests still required. |
| RSP-20 | P2 | 14 | Blocked | Partial six-width measurements recorded; all-page visual, browser matrix and real iPhone/Android/tablet tests still required. |
| AUTH-01 | P0 | 14 | Fail | QA-STAGING-001: reported signup unavailable; email deferred by user. |
| AUTH-02 | P0 | 14 | Blocked | Verified dedicated customer accounts, controlled email delivery and session/reset test setup required; email work deferred by user. |
| AUTH-03 | P1 | 14 | Blocked | Verified dedicated customer accounts, controlled email delivery and session/reset test setup required; email work deferred by user. |
| AUTH-04 | P2 | 14 | Blocked | Verified dedicated customer accounts, controlled email delivery and session/reset test setup required; email work deferred by user. |
| AUTH-05 | P0 | 14 | Blocked | Verified dedicated customer accounts, controlled email delivery and session/reset test setup required; email work deferred by user. |
| AUTH-06 | P1 | 15 | Blocked | Verified dedicated customer accounts, controlled email delivery and session/reset test setup required; email work deferred by user. |
| AUTH-07 | P1 | 15 | Blocked | Verified dedicated customer accounts, controlled email delivery and session/reset test setup required; email work deferred by user. |
| AUTH-08 | P2 | 15 | Blocked | Verified dedicated customer accounts, controlled email delivery and session/reset test setup required; email work deferred by user. |
| AUTH-10 | P0 | 15 | Blocked | Verified dedicated customer accounts, controlled email delivery and session/reset test setup required; email work deferred by user. |
| AUTH-11 | P0 | 15 | Blocked | Verified dedicated customer accounts, controlled email delivery and session/reset test setup required; email work deferred by user. |
| AUTH-12 | P0 | 15 | Blocked | Verified dedicated customer accounts, controlled email delivery and session/reset test setup required; email work deferred by user. |
| AUTH-13 | P0 | 15 | Blocked | Verified dedicated customer accounts, controlled email delivery and session/reset test setup required; email work deferred by user. |
| AUTH-14 | P0 | 15 | Blocked | Verified dedicated customer accounts, controlled email delivery and session/reset test setup required; email work deferred by user. |
| AUTH-15 | P1 | 15 | Blocked | Verified dedicated customer accounts, controlled email delivery and session/reset test setup required; email work deferred by user. |
| AUTH-16 | P2 | 15 | Blocked | Verified dedicated customer accounts, controlled email delivery and session/reset test setup required; email work deferred by user. |
| AUTH-17 | P1 | 16 | Blocked | Verified dedicated customer accounts, controlled email delivery and session/reset test setup required; email work deferred by user. |
| AUTH-18 | P2 | 16 | Blocked | Verified dedicated customer accounts, controlled email delivery and session/reset test setup required; email work deferred by user. |
| AUTH-20 | P0 | 16 | Blocked | Verified dedicated customer accounts, controlled email delivery and session/reset test setup required; email work deferred by user. |
| AUTH-21 | P0 | 16 | Blocked | Verified dedicated customer accounts, controlled email delivery and session/reset test setup required; email work deferred by user. |
| AUTH-22 | P1 | 16 | Blocked | Verified dedicated customer accounts, controlled email delivery and session/reset test setup required; email work deferred by user. |
| AUTH-23 | P0 | 16 | Blocked | Verified dedicated customer accounts, controlled email delivery and session/reset test setup required; email work deferred by user. |
| AUTH-24 | P1 | 16 | Blocked | Verified dedicated customer accounts, controlled email delivery and session/reset test setup required; email work deferred by user. |
| AUTH-25 | P1 | 16 | Blocked | Verified dedicated customer accounts, controlled email delivery and session/reset test setup required; email work deferred by user. |
| AUTH-26 | P1 | 16 | Blocked | Verified dedicated customer accounts, controlled email delivery and session/reset test setup required; email work deferred by user. |
| AUTH-30 | P0 | 17 | Blocked | Verified dedicated customer accounts, controlled email delivery and session/reset test setup required; email work deferred by user. |
| AUTH-31 | P0 | 17 | Blocked | Verified dedicated customer accounts, controlled email delivery and session/reset test setup required; email work deferred by user. |
| AUTH-32 | P1 | 17 | Blocked | Verified dedicated customer accounts, controlled email delivery and session/reset test setup required; email work deferred by user. |
| AUTH-33 | P0 | 17 | Blocked | Verified dedicated customer accounts, controlled email delivery and session/reset test setup required; email work deferred by user. |
| AUTH-34 | P1 | 17 | Blocked | Verified dedicated customer accounts, controlled email delivery and session/reset test setup required; email work deferred by user. |
| AUTH-35 | P1 | 17 | Blocked | Verified dedicated customer accounts, controlled email delivery and session/reset test setup required; email work deferred by user. |
| AUTH-36 | P0 | 17 | Blocked | Verified dedicated customer accounts, controlled email delivery and session/reset test setup required; email work deferred by user. |
| AUTH-40 | P0 | 18 | Blocked | Verified dedicated customer accounts, controlled email delivery and session/reset test setup required; email work deferred by user. |
| AUTH-41 | P0 | 18 | Blocked | Verified dedicated customer accounts, controlled email delivery and session/reset test setup required; email work deferred by user. |
| AUTH-42 | P1 | 18 | Blocked | Verified dedicated customer accounts, controlled email delivery and session/reset test setup required; email work deferred by user. |
| AUTH-43 | P2 | 18 | Blocked | Verified dedicated customer accounts, controlled email delivery and session/reset test setup required; email work deferred by user. |
| AUTH-50 | P0 | 18 | Blocked | Verified dedicated customer accounts, controlled email delivery and session/reset test setup required; email work deferred by user. |
| AUTH-51 | P0 | 18 | Blocked | Verified dedicated customer accounts, controlled email delivery and session/reset test setup required; email work deferred by user. |
| AUTH-52 | P1 | 18 | Blocked | Verified dedicated customer accounts, controlled email delivery and session/reset test setup required; email work deferred by user. |
| AUTH-53 | P1 | 18 | Blocked | Verified dedicated customer accounts, controlled email delivery and session/reset test setup required; email work deferred by user. |
| AUTH-54 | P1 | 18 | Blocked | Verified dedicated customer accounts, controlled email delivery and session/reset test setup required; email work deferred by user. |
| AUTH-55 | P2 | 18 | Blocked | Verified dedicated customer accounts, controlled email delivery and session/reset test setup required; email work deferred by user. |
| ROLE-01 | P0 | 19 | Blocked | Two accounts per role, suspended/unverified accounts and endpoint permission matrix required; UI gates alone insufficient. |
| ROLE-02 | P0 | 19 | Blocked | Two accounts per role, suspended/unverified accounts and endpoint permission matrix required; UI gates alone insufficient. |
| ROLE-03 | P0 | 19 | Blocked | Two accounts per role, suspended/unverified accounts and endpoint permission matrix required; UI gates alone insufficient. |
| ROLE-04 | P0 | 20 | Blocked | Two accounts per role, suspended/unverified accounts and endpoint permission matrix required; UI gates alone insufficient. |
| ROLE-05 | P0 | 20 | Blocked | Two accounts per role, suspended/unverified accounts and endpoint permission matrix required; UI gates alone insufficient. |
| ROLE-06 | P0 | 20 | Blocked | Two accounts per role, suspended/unverified accounts and endpoint permission matrix required; UI gates alone insufficient. |
| ROLE-07 | P0 | 20 | Blocked | Two accounts per role, suspended/unverified accounts and endpoint permission matrix required; UI gates alone insufficient. |
| ROLE-08 | P0 | 20 | Blocked | Two accounts per role, suspended/unverified accounts and endpoint permission matrix required; UI gates alone insufficient. |
| ROLE-09 | P0 | 20 | Blocked | Two accounts per role, suspended/unverified accounts and endpoint permission matrix required; UI gates alone insufficient. |
| ROLE-10 | P0 | 20 | Blocked | Two accounts per role, suspended/unverified accounts and endpoint permission matrix required; UI gates alone insufficient. |
| ROLE-11 | P1 | 20 | Blocked | Two accounts per role, suspended/unverified accounts and endpoint permission matrix required; UI gates alone insufficient. |
| ROLE-12 | P1 | 20 | Blocked | Two accounts per role, suspended/unverified accounts and endpoint permission matrix required; UI gates alone insufficient. |
| ROLE-13 | P2 | 20 | Blocked | Two accounts per role, suspended/unverified accounts and endpoint permission matrix required; UI gates alone insufficient. |
| ROLE-20 | P0 | 20 | Blocked | Two accounts per role, suspended/unverified accounts and endpoint permission matrix required; UI gates alone insufficient. |
| ROLE-21 | P1 | 21 | Blocked | Two accounts per role, suspended/unverified accounts and endpoint permission matrix required; UI gates alone insufficient. |
| ROLE-22 | P1 | 21 | Blocked | Two accounts per role, suspended/unverified accounts and endpoint permission matrix required; UI gates alone insufficient. |
| ROLE-23 | P1 | 21 | Blocked | Two accounts per role, suspended/unverified accounts and endpoint permission matrix required; UI gates alone insufficient. |
| ROLE-24 | P1 | 21 | Blocked | Two accounts per role, suspended/unverified accounts and endpoint permission matrix required; UI gates alone insufficient. |
| ROLE-25 | P1 | 21 | Blocked | Two accounts per role, suspended/unverified accounts and endpoint permission matrix required; UI gates alone insufficient. |
| ROLE-26 | P1 | 21 | Blocked | Two accounts per role, suspended/unverified accounts and endpoint permission matrix required; UI gates alone insufficient. |
| ROLE-30 | P0 | 21 | Blocked | Two accounts per role, suspended/unverified accounts and endpoint permission matrix required; UI gates alone insufficient. |
| ROLE-31 | P0 | 21 | Blocked | Two accounts per role, suspended/unverified accounts and endpoint permission matrix required; UI gates alone insufficient. |
| ROLE-32 | P0 | 21 | Blocked | Two accounts per role, suspended/unverified accounts and endpoint permission matrix required; UI gates alone insufficient. |
| ROLE-33 | P1 | 21 | Blocked | Two accounts per role, suspended/unverified accounts and endpoint permission matrix required; UI gates alone insufficient. |
| ROLE-34 | P1 | 22 | Blocked | Two accounts per role, suspended/unverified accounts and endpoint permission matrix required; UI gates alone insufficient. |
| ROLE-40 | P0 | 22 | Blocked | Two accounts per role, suspended/unverified accounts and endpoint permission matrix required; UI gates alone insufficient. |
| ROLE-41 | P1 | 22 | Blocked | Two accounts per role, suspended/unverified accounts and endpoint permission matrix required; UI gates alone insufficient. |
| ROLE-42 | P1 | 22 | Blocked | Two accounts per role, suspended/unverified accounts and endpoint permission matrix required; UI gates alone insufficient. |
| ADM-01 | P0 | 22 | Blocked | Partial catalog/admin scenarios recorded; populated records, complete CRUD/concurrency and audit/export tests still required. |
| ADM-02 | P1 | 22 | Blocked | Partial catalog/admin scenarios recorded; populated records, complete CRUD/concurrency and audit/export tests still required. |
| ADM-03 | P1 | 22 | Blocked | Partial catalog/admin scenarios recorded; populated records, complete CRUD/concurrency and audit/export tests still required. |
| ADM-04 | P2 | 23 | Blocked | Partial catalog/admin scenarios recorded; populated records, complete CRUD/concurrency and audit/export tests still required. |
| ADM-05 | P1 | 23 | Blocked | Partial catalog/admin scenarios recorded; populated records, complete CRUD/concurrency and audit/export tests still required. |
| ADM-06 | P2 | 23 | Blocked | Partial catalog/admin scenarios recorded; populated records, complete CRUD/concurrency and audit/export tests still required. |
| ADM-10 | P0 | 23 | Blocked | Partial catalog/admin scenarios recorded; populated records, complete CRUD/concurrency and audit/export tests still required. |
| ADM-11 | P0 | 23 | Blocked | Partial catalog/admin scenarios recorded; populated records, complete CRUD/concurrency and audit/export tests still required. |
| ADM-12 | P0 | 23 | Blocked | Partial catalog/admin scenarios recorded; populated records, complete CRUD/concurrency and audit/export tests still required. |
| ADM-13 | P0 | 23 | Blocked | Partial catalog/admin scenarios recorded; populated records, complete CRUD/concurrency and audit/export tests still required. |
| ADM-14 | P0 | 23 | Blocked | Partial catalog/admin scenarios recorded; populated records, complete CRUD/concurrency and audit/export tests still required. |
| ADM-15 | P1 | 23 | Blocked | Partial catalog/admin scenarios recorded; populated records, complete CRUD/concurrency and audit/export tests still required. |
| ADM-16 | P1 | 23 | Blocked | Partial catalog/admin scenarios recorded; populated records, complete CRUD/concurrency and audit/export tests still required. |
| ADM-17 | P1 | 24 | Blocked | Partial catalog/admin scenarios recorded; populated records, complete CRUD/concurrency and audit/export tests still required. |
| ADM-18 | P1 | 24 | Blocked | Partial catalog/admin scenarios recorded; populated records, complete CRUD/concurrency and audit/export tests still required. |
| ADM-19 | P1 | 24 | Blocked | Partial catalog/admin scenarios recorded; populated records, complete CRUD/concurrency and audit/export tests still required. |
| ADM-20 | P2 | 24 | Blocked | Partial catalog/admin scenarios recorded; populated records, complete CRUD/concurrency and audit/export tests still required. |
| ADM-21 | P2 | 24 | Blocked | Partial catalog/admin scenarios recorded; populated records, complete CRUD/concurrency and audit/export tests still required. |
| ADM-30 | P0 | 24 | Blocked | Partial catalog/admin scenarios recorded; populated records, complete CRUD/concurrency and audit/export tests still required. |
| ADM-31 | P0 | 24 | Blocked | Partial catalog/admin scenarios recorded; populated records, complete CRUD/concurrency and audit/export tests still required. |
| ADM-32 | P0 | 24 | Blocked | Partial catalog/admin scenarios recorded; populated records, complete CRUD/concurrency and audit/export tests still required. |
| ADM-33 | P1 | 24 | Blocked | Partial catalog/admin scenarios recorded; populated records, complete CRUD/concurrency and audit/export tests still required. |
| ADM-40 | P0 | 25 | Blocked | Partial catalog/admin scenarios recorded; populated records, complete CRUD/concurrency and audit/export tests still required. |
| ADM-41 | P1 | 25 | Blocked | Partial catalog/admin scenarios recorded; populated records, complete CRUD/concurrency and audit/export tests still required. |
| ADM-42 | P1 | 25 | Blocked | Partial catalog/admin scenarios recorded; populated records, complete CRUD/concurrency and audit/export tests still required. |
| ADM-43 | P1 | 25 | Blocked | Partial catalog/admin scenarios recorded; populated records, complete CRUD/concurrency and audit/export tests still required. |
| ADM-44 | P2 | 25 | Blocked | Partial catalog/admin scenarios recorded; populated records, complete CRUD/concurrency and audit/export tests still required. |
| ADM-50 | P0 | 25 | Blocked | Partial catalog/admin scenarios recorded; populated records, complete CRUD/concurrency and audit/export tests still required. |
| ADM-51 | P0 | 25 | Blocked | Partial catalog/admin scenarios recorded; populated records, complete CRUD/concurrency and audit/export tests still required. |
| ADM-52 | P1 | 25 | Blocked | Partial catalog/admin scenarios recorded; populated records, complete CRUD/concurrency and audit/export tests still required. |
| ADM-53 | P1 | 25 | Blocked | Partial catalog/admin scenarios recorded; populated records, complete CRUD/concurrency and audit/export tests still required. |
| SEL-01 | P0 | 26 | Blocked | Authenticated seller/vendor accounts, populated products/orders and isolated second seller required. |
| SEL-02 | P0 | 26 | Blocked | Authenticated seller/vendor accounts, populated products/orders and isolated second seller required. |
| SEL-03 | P0 | 26 | Blocked | Authenticated seller/vendor accounts, populated products/orders and isolated second seller required. |
| SEL-04 | P0 | 26 | Blocked | Authenticated seller/vendor accounts, populated products/orders and isolated second seller required. |
| SEL-05 | P1 | 26 | Blocked | Authenticated seller/vendor accounts, populated products/orders and isolated second seller required. |
| SEL-06 | P1 | 26 | Blocked | Authenticated seller/vendor accounts, populated products/orders and isolated second seller required. |
| SEL-10 | P0 | 26 | Blocked | Authenticated seller/vendor accounts, populated products/orders and isolated second seller required. |
| SEL-11 | P0 | 26 | Blocked | Authenticated seller/vendor accounts, populated products/orders and isolated second seller required. |
| SEL-12 | P0 | 26 | Blocked | Authenticated seller/vendor accounts, populated products/orders and isolated second seller required. |
| SEL-13 | P0 | 27 | Blocked | Authenticated seller/vendor accounts, populated products/orders and isolated second seller required. |
| SEL-14 | P1 | 27 | Blocked | Authenticated seller/vendor accounts, populated products/orders and isolated second seller required. |
| SEL-15 | P1 | 27 | Blocked | Authenticated seller/vendor accounts, populated products/orders and isolated second seller required. |
| SEL-16 | P1 | 27 | Blocked | Authenticated seller/vendor accounts, populated products/orders and isolated second seller required. |
| SEL-20 | P0 | 27 | Blocked | Authenticated seller/vendor accounts, populated products/orders and isolated second seller required. |
| SEL-21 | P0 | 27 | Blocked | Authenticated seller/vendor accounts, populated products/orders and isolated second seller required. |
| SEL-22 | P0 | 27 | Blocked | Authenticated seller/vendor accounts, populated products/orders and isolated second seller required. |
| SEL-23 | P1 | 27 | Blocked | Authenticated seller/vendor accounts, populated products/orders and isolated second seller required. |
| SEL-24 | P1 | 27 | Blocked | Authenticated seller/vendor accounts, populated products/orders and isolated second seller required. |
| SEL-25 | P1 | 27 | Blocked | Authenticated seller/vendor accounts, populated products/orders and isolated second seller required. |
| SEL-26 | P1 | 27 | Blocked | Authenticated seller/vendor accounts, populated products/orders and isolated second seller required. |
| SEL-30 | P0 | 28 | Blocked | Authenticated seller/vendor accounts, populated products/orders and isolated second seller required. |
| SEL-31 | P0 | 28 | Blocked | Authenticated seller/vendor accounts, populated products/orders and isolated second seller required. |
| SEL-32 | P0 | 28 | Blocked | Authenticated seller/vendor accounts, populated products/orders and isolated second seller required. |
| SEL-33 | P0 | 28 | Blocked | Authenticated seller/vendor accounts, populated products/orders and isolated second seller required. |
| SEL-34 | P0 | 28 | Blocked | Authenticated seller/vendor accounts, populated products/orders and isolated second seller required. |
| SEL-35 | P0 | 28 | Blocked | Authenticated seller/vendor accounts, populated products/orders and isolated second seller required. |
| SEL-36 | P1 | 28 | Blocked | Authenticated seller/vendor accounts, populated products/orders and isolated second seller required. |
| SEL-40 | P2 | 28 | Blocked | Authenticated seller/vendor accounts, populated products/orders and isolated second seller required. |
| SEL-41 | P2 | 28 | Blocked | Authenticated seller/vendor accounts, populated products/orders and isolated second seller required. |
| SHOP-01 | P0 | 29 | Blocked | Verified customer access, populated carts/orders and controlled payment/refund/shipping fixtures required; checkout blocked. |
| SHOP-02 | P0 | 29 | Blocked | Verified customer access, populated carts/orders and controlled payment/refund/shipping fixtures required; checkout blocked. |
| SHOP-03 | P0 | 29 | Blocked | Verified customer access, populated carts/orders and controlled payment/refund/shipping fixtures required; checkout blocked. |
| SHOP-04 | P1 | 29 | Blocked | Verified customer access, populated carts/orders and controlled payment/refund/shipping fixtures required; checkout blocked. |
| SHOP-05 | P1 | 29 | Blocked | Verified customer access, populated carts/orders and controlled payment/refund/shipping fixtures required; checkout blocked. |
| SHOP-06 | P1 | 29 | Blocked | Verified customer access, populated carts/orders and controlled payment/refund/shipping fixtures required; checkout blocked. |
| SHOP-07 | P2 | 29 | Blocked | Verified customer access, populated carts/orders and controlled payment/refund/shipping fixtures required; checkout blocked. |
| SHOP-10 | P0 | 29 | Blocked | Verified customer access, populated carts/orders and controlled payment/refund/shipping fixtures required; checkout blocked. |
| SHOP-11 | P0 | 30 | Blocked | Verified customer access, populated carts/orders and controlled payment/refund/shipping fixtures required; checkout blocked. |
| SHOP-12 | P0 | 30 | Blocked | Verified customer access, populated carts/orders and controlled payment/refund/shipping fixtures required; checkout blocked. |
| SHOP-13 | P0 | 30 | Blocked | Verified customer access, populated carts/orders and controlled payment/refund/shipping fixtures required; checkout blocked. |
| SHOP-14 | P1 | 30 | Blocked | Verified customer access, populated carts/orders and controlled payment/refund/shipping fixtures required; checkout blocked. |
| SHOP-15 | P1 | 30 | Blocked | Verified customer access, populated carts/orders and controlled payment/refund/shipping fixtures required; checkout blocked. |
| SHOP-20 | P0 | 30 | Blocked | Verified customer access, populated carts/orders and controlled payment/refund/shipping fixtures required; checkout blocked. |
| SHOP-21 | P0 | 30 | Blocked | Verified customer access, populated carts/orders and controlled payment/refund/shipping fixtures required; checkout blocked. |
| SHOP-22 | P0 | 30 | Blocked | Verified customer access, populated carts/orders and controlled payment/refund/shipping fixtures required; checkout blocked. |
| SHOP-23 | P0 | 30 | Blocked | Verified customer access, populated carts/orders and controlled payment/refund/shipping fixtures required; checkout blocked. |
| SHOP-24 | P1 | 31 | Blocked | Verified customer access, populated carts/orders and controlled payment/refund/shipping fixtures required; checkout blocked. |
| SHOP-25 | P1 | 31 | Blocked | Verified customer access, populated carts/orders and controlled payment/refund/shipping fixtures required; checkout blocked. |
| SHOP-26 | P1 | 31 | Blocked | Verified customer access, populated carts/orders and controlled payment/refund/shipping fixtures required; checkout blocked. |
| SHOP-30 | P0 | 31 | Blocked | Verified customer access, populated carts/orders and controlled payment/refund/shipping fixtures required; checkout blocked. |
| SHOP-31 | P0 | 31 | Blocked | Verified customer access, populated carts/orders and controlled payment/refund/shipping fixtures required; checkout blocked. |
| SHOP-32 | P0 | 31 | Blocked | Verified customer access, populated carts/orders and controlled payment/refund/shipping fixtures required; checkout blocked. |
| SHOP-33 | P0 | 31 | Blocked | Verified customer access, populated carts/orders and controlled payment/refund/shipping fixtures required; checkout blocked. |
| SHOP-34 | P0 | 31 | Blocked | Verified customer access, populated carts/orders and controlled payment/refund/shipping fixtures required; checkout blocked. |
| SHOP-35 | P0 | 31 | Blocked | Verified customer access, populated carts/orders and controlled payment/refund/shipping fixtures required; checkout blocked. |
| SHOP-36 | P0 | 31 | Blocked | Verified customer access, populated carts/orders and controlled payment/refund/shipping fixtures required; checkout blocked. |
| SHOP-37 | P0 | 32 | Blocked | Verified customer access, populated carts/orders and controlled payment/refund/shipping fixtures required; checkout blocked. |
| SHOP-38 | P0 | 32 | Blocked | Verified customer access, populated carts/orders and controlled payment/refund/shipping fixtures required; checkout blocked. |
| SHOP-39 | P0 | 32 | Blocked | Verified customer access, populated carts/orders and controlled payment/refund/shipping fixtures required; checkout blocked. |
| SHOP-40 | P1 | 32 | Blocked | Verified customer access, populated carts/orders and controlled payment/refund/shipping fixtures required; checkout blocked. |
| SHOP-41 | P1 | 32 | Blocked | Verified customer access, populated carts/orders and controlled payment/refund/shipping fixtures required; checkout blocked. |
| SHOP-42 | P1 | 32 | Blocked | Verified customer access, populated carts/orders and controlled payment/refund/shipping fixtures required; checkout blocked. |
| SHOP-43 | P1 | 32 | Blocked | Verified customer access, populated carts/orders and controlled payment/refund/shipping fixtures required; checkout blocked. |
| SHOP-44 | P0 | 33 | Blocked | Verified customer access, populated carts/orders and controlled payment/refund/shipping fixtures required; checkout blocked. |
| SHOP-45 | P0 | 33 | Blocked | Verified customer access, populated carts/orders and controlled payment/refund/shipping fixtures required; checkout blocked. |
| SHOP-46 | P1 | 33 | Blocked | Verified customer access, populated carts/orders and controlled payment/refund/shipping fixtures required; checkout blocked. |
| SHOP-50 | P0 | 33 | Blocked | Verified customer access, populated carts/orders and controlled payment/refund/shipping fixtures required; checkout blocked. |
| SHOP-51 | P0 | 33 | Blocked | Verified customer access, populated carts/orders and controlled payment/refund/shipping fixtures required; checkout blocked. |
| SHOP-52 | P0 | 33 | Blocked | Verified customer access, populated carts/orders and controlled payment/refund/shipping fixtures required; checkout blocked. |
| SHOP-53 | P0 | 33 | Blocked | Verified customer access, populated carts/orders and controlled payment/refund/shipping fixtures required; checkout blocked. |
| SHOP-54 | P1 | 33 | Blocked | Verified customer access, populated carts/orders and controlled payment/refund/shipping fixtures required; checkout blocked. |
| SHOP-55 | P1 | 33 | Blocked | Verified customer access, populated carts/orders and controlled payment/refund/shipping fixtures required; checkout blocked. |
| SHOP-56 | P1 | 33 | Blocked | Verified customer access, populated carts/orders and controlled payment/refund/shipping fixtures required; checkout blocked. |
| SHOP-57 | P2 | 33 | Blocked | Verified customer access, populated carts/orders and controlled payment/refund/shipping fixtures required; checkout blocked. |
| SHOP-58 | P2 | 34 | Blocked | Verified customer access, populated carts/orders and controlled payment/refund/shipping fixtures required; checkout blocked. |
| API-01 | P0 | 34 | Blocked | Staging API contract/status evidence, role tokens, isolated fixtures and backend/worker observability required. |
| API-02 | P0 | 34 | Blocked | Staging API contract/status evidence, role tokens, isolated fixtures and backend/worker observability required. |
| API-03 | P0 | 34 | Blocked | Staging API contract/status evidence, role tokens, isolated fixtures and backend/worker observability required. |
| API-04 | P0 | 34 | Blocked | Staging API contract/status evidence, role tokens, isolated fixtures and backend/worker observability required. |
| API-05 | P0 | 34 | Blocked | Staging API contract/status evidence, role tokens, isolated fixtures and backend/worker observability required. |
| API-06 | P1 | 34 | Blocked | Staging API contract/status evidence, role tokens, isolated fixtures and backend/worker observability required. |
| API-07 | P1 | 35 | Blocked | Staging API contract/status evidence, role tokens, isolated fixtures and backend/worker observability required. |
| API-08 | P2 | 35 | Blocked | Staging API contract/status evidence, role tokens, isolated fixtures and backend/worker observability required. |
| API-10 | P0 | 35 | Blocked | Staging API contract/status evidence, role tokens, isolated fixtures and backend/worker observability required. |
| API-11 | P0 | 35 | Blocked | Staging API contract/status evidence, role tokens, isolated fixtures and backend/worker observability required. |
| API-12 | P0 | 35 | Blocked | Staging API contract/status evidence, role tokens, isolated fixtures and backend/worker observability required. |
| API-13 | P0 | 35 | Blocked | Staging API contract/status evidence, role tokens, isolated fixtures and backend/worker observability required. |
| API-14 | P0 | 35 | Blocked | Staging API contract/status evidence, role tokens, isolated fixtures and backend/worker observability required. |
| API-15 | P1 | 35 | Blocked | Staging API contract/status evidence, role tokens, isolated fixtures and backend/worker observability required. |
| API-16 | P1 | 35 | Blocked | Staging API contract/status evidence, role tokens, isolated fixtures and backend/worker observability required. |
| API-17 | P1 | 35 | Blocked | Staging API contract/status evidence, role tokens, isolated fixtures and backend/worker observability required. |
| API-20 | P0 | 36 | Blocked | Staging API contract/status evidence, role tokens, isolated fixtures and backend/worker observability required. |
| API-21 | P0 | 36 | Blocked | Staging API contract/status evidence, role tokens, isolated fixtures and backend/worker observability required. |
| API-22 | P0 | 36 | Blocked | Staging API contract/status evidence, role tokens, isolated fixtures and backend/worker observability required. |
| API-23 | P1 | 36 | Blocked | Staging API contract/status evidence, role tokens, isolated fixtures and backend/worker observability required. |
| API-24 | P1 | 36 | Blocked | Staging API contract/status evidence, role tokens, isolated fixtures and backend/worker observability required. |
| API-30 | P0 | 36 | Blocked | Staging API contract/status evidence, role tokens, isolated fixtures and backend/worker observability required. |
| API-31 | P0 | 36 | Blocked | Staging API contract/status evidence, role tokens, isolated fixtures and backend/worker observability required. |
| API-32 | P0 | 36 | Blocked | Staging API contract/status evidence, role tokens, isolated fixtures and backend/worker observability required. |
| API-33 | P1 | 36 | Blocked | Staging API contract/status evidence, role tokens, isolated fixtures and backend/worker observability required. |
| API-34 | P1 | 37 | Blocked | Staging API contract/status evidence, role tokens, isolated fixtures and backend/worker observability required. |
| API-35 | P1 | 37 | Blocked | Staging API contract/status evidence, role tokens, isolated fixtures and backend/worker observability required. |
| API-40 | P0 | 37 | Blocked | Staging API contract/status evidence, role tokens, isolated fixtures and backend/worker observability required. |
| API-41 | P1 | 37 | Blocked | Staging API contract/status evidence, role tokens, isolated fixtures and backend/worker observability required. |
| API-42 | P1 | 37 | Blocked | Staging API contract/status evidence, role tokens, isolated fixtures and backend/worker observability required. |
| API-43 | P1 | 37 | Blocked | Staging API contract/status evidence, role tokens, isolated fixtures and backend/worker observability required. |
| API-44 | P2 | 37 | Blocked | Staging API contract/status evidence, role tokens, isolated fixtures and backend/worker observability required. |
| API-50 | P0 | 37 | Blocked | Staging API contract/status evidence, role tokens, isolated fixtures and backend/worker observability required. |
| API-51 | P0 | 37 | Blocked | Staging API contract/status evidence, role tokens, isolated fixtures and backend/worker observability required. |
| API-52 | P0 | 38 | Blocked | Staging API contract/status evidence, role tokens, isolated fixtures and backend/worker observability required. |
| API-53 | P0 | 38 | Blocked | Staging API contract/status evidence, role tokens, isolated fixtures and backend/worker observability required. |
| API-54 | P1 | 38 | Blocked | Staging API contract/status evidence, role tokens, isolated fixtures and backend/worker observability required. |
| API-55 | P2 | 38 | Blocked | Staging API contract/status evidence, role tokens, isolated fixtures and backend/worker observability required. |
| API-60 | P0 | 38 | Blocked | Staging API contract/status evidence, role tokens, isolated fixtures and backend/worker observability required. |
| API-61 | P1 | 38 | Blocked | Staging API contract/status evidence, role tokens, isolated fixtures and backend/worker observability required. |
| API-62 | P1 | 38 | Blocked | Staging API contract/status evidence, role tokens, isolated fixtures and backend/worker observability required. |
| API-70 | P0 | 38 | Blocked | Staging API contract/status evidence, role tokens, isolated fixtures and backend/worker observability required. |
| API-71 | P1 | 38 | Blocked | Staging API contract/status evidence, role tokens, isolated fixtures and backend/worker observability required. |
| API-72 | P1 | 39 | Blocked | Staging API contract/status evidence, role tokens, isolated fixtures and backend/worker observability required. |
| DB-01 | P0 | 39 | Blocked | Deployed MongoDB schema/access, concurrency fixtures, backup/restore and migration evidence required. |
| DB-02 | P0 | 39 | Blocked | Deployed MongoDB schema/access, concurrency fixtures, backup/restore and migration evidence required. |
| DB-03 | P0 | 39 | Blocked | Deployed MongoDB schema/access, concurrency fixtures, backup/restore and migration evidence required. |
| DB-04 | P1 | 39 | Blocked | Deployed MongoDB schema/access, concurrency fixtures, backup/restore and migration evidence required. |
| DB-05 | P1 | 39 | Blocked | Deployed MongoDB schema/access, concurrency fixtures, backup/restore and migration evidence required. |
| DB-06 | P1 | 39 | Blocked | Deployed MongoDB schema/access, concurrency fixtures, backup/restore and migration evidence required. |
| DB-07 | P1 | 39 | Blocked | Deployed MongoDB schema/access, concurrency fixtures, backup/restore and migration evidence required. |
| DB-08 | P1 | 39 | Blocked | Deployed MongoDB schema/access, concurrency fixtures, backup/restore and migration evidence required. |
| DB-10 | P0 | 40 | Blocked | Deployed MongoDB schema/access, concurrency fixtures, backup/restore and migration evidence required. |
| DB-11 | P0 | 40 | Blocked | Deployed MongoDB schema/access, concurrency fixtures, backup/restore and migration evidence required. |
| DB-12 | P0 | 40 | Blocked | Deployed MongoDB schema/access, concurrency fixtures, backup/restore and migration evidence required. |
| DB-13 | P0 | 40 | Blocked | Deployed MongoDB schema/access, concurrency fixtures, backup/restore and migration evidence required. |
| DB-14 | P1 | 40 | Blocked | Deployed MongoDB schema/access, concurrency fixtures, backup/restore and migration evidence required. |
| DB-20 | P0 | 40 | Blocked | Deployed MongoDB schema/access, concurrency fixtures, backup/restore and migration evidence required. |
| DB-21 | P2 | 40 | Blocked | Deployed MongoDB schema/access, concurrency fixtures, backup/restore and migration evidence required. |
| DB-22 | P2 | 40 | Blocked | Deployed MongoDB schema/access, concurrency fixtures, backup/restore and migration evidence required. |
| DB-30 | P0 | 40 | Blocked | Deployed MongoDB schema/access, concurrency fixtures, backup/restore and migration evidence required. |
| DB-31 | P0 | 41 | Blocked | Deployed MongoDB schema/access, concurrency fixtures, backup/restore and migration evidence required. |
| DB-32 | P0 | 41 | Blocked | Deployed MongoDB schema/access, concurrency fixtures, backup/restore and migration evidence required. |
| DB-33 | P1 | 41 | Blocked | Deployed MongoDB schema/access, concurrency fixtures, backup/restore and migration evidence required. |
| DB-34 | P1 | 41 | Blocked | Deployed MongoDB schema/access, concurrency fixtures, backup/restore and migration evidence required. |
| DB-40 | P1 | 41 | Blocked | Deployed MongoDB schema/access, concurrency fixtures, backup/restore and migration evidence required. |
| DB-41 | P1 | 41 | Blocked | Deployed MongoDB schema/access, concurrency fixtures, backup/restore and migration evidence required. |
| DB-42 | P1 | 41 | Blocked | Deployed MongoDB schema/access, concurrency fixtures, backup/restore and migration evidence required. |
| DB-43 | P2 | 41 | Blocked | Deployed MongoDB schema/access, concurrency fixtures, backup/restore and migration evidence required. |
| DB-50 | P0 | 41 | Blocked | Deployed MongoDB schema/access, concurrency fixtures, backup/restore and migration evidence required. |
| DB-51 | P0 | 42 | Blocked | Deployed MongoDB schema/access, concurrency fixtures, backup/restore and migration evidence required. |
| DB-52 | P0 | 42 | Blocked | Deployed MongoDB schema/access, concurrency fixtures, backup/restore and migration evidence required. |
| DB-53 | P1 | 42 | Blocked | Deployed MongoDB schema/access, concurrency fixtures, backup/restore and migration evidence required. |
| INT-01 | P0 | 42 | Blocked | Controlled email/SMS/payment/other provider test accounts and delivery/webhook evidence required; email deferred. |
| INT-02 | P0 | 42 | Blocked | Controlled email/SMS/payment/other provider test accounts and delivery/webhook evidence required; email deferred. |
| INT-03 | P1 | 42 | Blocked | Controlled email/SMS/payment/other provider test accounts and delivery/webhook evidence required; email deferred. |
| INT-04 | P1 | 42 | Blocked | Controlled email/SMS/payment/other provider test accounts and delivery/webhook evidence required; email deferred. |
| INT-05 | P1 | 42 | Blocked | Controlled email/SMS/payment/other provider test accounts and delivery/webhook evidence required; email deferred. |
| INT-10 | P0 | 43 | Blocked | Controlled email/SMS/payment/other provider test accounts and delivery/webhook evidence required; email deferred. |
| INT-11 | P0 | 43 | Blocked | Controlled email/SMS/payment/other provider test accounts and delivery/webhook evidence required; email deferred. |
| INT-12 | P0 | 43 | Blocked | Controlled email/SMS/payment/other provider test accounts and delivery/webhook evidence required; email deferred. |
| INT-13 | P0 | 43 | Blocked | Controlled email/SMS/payment/other provider test accounts and delivery/webhook evidence required; email deferred. |
| INT-14 | P0 | 43 | Blocked | Controlled email/SMS/payment/other provider test accounts and delivery/webhook evidence required; email deferred. |
| INT-15 | P0 | 43 | Blocked | Controlled email/SMS/payment/other provider test accounts and delivery/webhook evidence required; email deferred. |
| INT-16 | P1 | 43 | Blocked | Controlled email/SMS/payment/other provider test accounts and delivery/webhook evidence required; email deferred. |
| INT-20 | P0 | 43 | Blocked | Controlled email/SMS/payment/other provider test accounts and delivery/webhook evidence required; email deferred. |
| INT-21 | P0 | 44 | Blocked | Controlled email/SMS/payment/other provider test accounts and delivery/webhook evidence required; email deferred. |
| INT-22 | P1 | 44 | Blocked | Controlled email/SMS/payment/other provider test accounts and delivery/webhook evidence required; email deferred. |
| INT-23 | P1 | 44 | Blocked | Controlled email/SMS/payment/other provider test accounts and delivery/webhook evidence required; email deferred. |
| INT-24 | P1 | 44 | Blocked | Controlled email/SMS/payment/other provider test accounts and delivery/webhook evidence required; email deferred. |
| INT-25 | P2 | 44 | Blocked | Controlled email/SMS/payment/other provider test accounts and delivery/webhook evidence required; email deferred. |
| INT-30 | P0 | 44 | Blocked | Controlled email/SMS/payment/other provider test accounts and delivery/webhook evidence required; email deferred. |
| INT-31 | P0 | 44 | Blocked | Controlled email/SMS/payment/other provider test accounts and delivery/webhook evidence required; email deferred. |
| INT-32 | P1 | 44 | Blocked | Controlled email/SMS/payment/other provider test accounts and delivery/webhook evidence required; email deferred. |
| INT-33 | P2 | 44 | Blocked | Controlled email/SMS/payment/other provider test accounts and delivery/webhook evidence required; email deferred. |
| INT-40 | P0 | 45 | Blocked | Controlled email/SMS/payment/other provider test accounts and delivery/webhook evidence required; email deferred. |
| INT-41 | P0 | 45 | Blocked | Controlled email/SMS/payment/other provider test accounts and delivery/webhook evidence required; email deferred. |
| INT-42 | P0 | 45 | Blocked | Controlled email/SMS/payment/other provider test accounts and delivery/webhook evidence required; email deferred. |
| INT-43 | P1 | 45 | Blocked | Controlled email/SMS/payment/other provider test accounts and delivery/webhook evidence required; email deferred. |
| INT-44 | P1 | 45 | Blocked | Controlled email/SMS/payment/other provider test accounts and delivery/webhook evidence required; email deferred. |
| INT-45 | P2 | 45 | Blocked | Controlled email/SMS/payment/other provider test accounts and delivery/webhook evidence required; email deferred. |
| INT-46 | P2 | 45 | Blocked | Controlled email/SMS/payment/other provider test accounts and delivery/webhook evidence required; email deferred. |
| INT-50 | P0 | 45 | Blocked | Controlled email/SMS/payment/other provider test accounts and delivery/webhook evidence required; email deferred. |
| INT-51 | P1 | 45 | Blocked | Controlled email/SMS/payment/other provider test accounts and delivery/webhook evidence required; email deferred. |
| INT-52 | P1 | 45 | Blocked | Controlled email/SMS/payment/other provider test accounts and delivery/webhook evidence required; email deferred. |
| INT-53 | P1 | 46 | Blocked | Controlled email/SMS/payment/other provider test accounts and delivery/webhook evidence required; email deferred. |
| INT-54 | P1 | 46 | Blocked | Controlled email/SMS/payment/other provider test accounts and delivery/webhook evidence required; email deferred. |
| INT-55 | P2 | 46 | Blocked | Controlled email/SMS/payment/other provider test accounts and delivery/webhook evidence required; email deferred. |
| INT-56 | P2 | 46 | Blocked | Controlled email/SMS/payment/other provider test accounts and delivery/webhook evidence required; email deferred. |
| MOB-01 | P0 | 47 | Blocked | Project-lead applicability review: no native app/build/device access established. Do not mark N/A without approval. |
| MOB-02 | P0 | 47 | Blocked | Project-lead applicability review: no native app/build/device access established. Do not mark N/A without approval. |
| MOB-03 | P1 | 47 | Blocked | Project-lead applicability review: no native app/build/device access established. Do not mark N/A without approval. |
| MOB-04 | P1 | 47 | Blocked | Project-lead applicability review: no native app/build/device access established. Do not mark N/A without approval. |
| MOB-05 | P1 | 47 | Blocked | Project-lead applicability review: no native app/build/device access established. Do not mark N/A without approval. |
| MOB-06 | P2 | 47 | Blocked | Project-lead applicability review: no native app/build/device access established. Do not mark N/A without approval. |
| MOB-07 | P2 | 47 | Blocked | Project-lead applicability review: no native app/build/device access established. Do not mark N/A without approval. |
| MOB-10 | P0 | 47 | Blocked | Project-lead applicability review: no native app/build/device access established. Do not mark N/A without approval. |
| MOB-11 | P0 | 47 | Blocked | Project-lead applicability review: no native app/build/device access established. Do not mark N/A without approval. |
| MOB-12 | P0 | 48 | Blocked | Project-lead applicability review: no native app/build/device access established. Do not mark N/A without approval. |
| MOB-13 | P1 | 48 | Blocked | Project-lead applicability review: no native app/build/device access established. Do not mark N/A without approval. |
| MOB-14 | P1 | 48 | Blocked | Project-lead applicability review: no native app/build/device access established. Do not mark N/A without approval. |
| MOB-15 | P1 | 48 | Blocked | Project-lead applicability review: no native app/build/device access established. Do not mark N/A without approval. |
| MOB-20 | P0 | 48 | Blocked | Project-lead applicability review: no native app/build/device access established. Do not mark N/A without approval. |
| MOB-21 | P0 | 48 | Blocked | Project-lead applicability review: no native app/build/device access established. Do not mark N/A without approval. |
| MOB-22 | P1 | 48 | Blocked | Project-lead applicability review: no native app/build/device access established. Do not mark N/A without approval. |
| MOB-23 | P1 | 48 | Blocked | Project-lead applicability review: no native app/build/device access established. Do not mark N/A without approval. |
| MOB-24 | P1 | 48 | Blocked | Project-lead applicability review: no native app/build/device access established. Do not mark N/A without approval. |
| MOB-25 | P2 | 48 | Blocked | Project-lead applicability review: no native app/build/device access established. Do not mark N/A without approval. |
| MOB-26 | P2 | 49 | Blocked | Project-lead applicability review: no native app/build/device access established. Do not mark N/A without approval. |
| MOB-27 | P2 | 49 | Blocked | Project-lead applicability review: no native app/build/device access established. Do not mark N/A without approval. |
| MOB-30 | P0 | 49 | Blocked | Project-lead applicability review: no native app/build/device access established. Do not mark N/A without approval. |
| MOB-31 | P0 | 49 | Blocked | Project-lead applicability review: no native app/build/device access established. Do not mark N/A without approval. |
| MOB-32 | P1 | 49 | Blocked | Project-lead applicability review: no native app/build/device access established. Do not mark N/A without approval. |
| MOB-33 | P1 | 49 | Blocked | Project-lead applicability review: no native app/build/device access established. Do not mark N/A without approval. |
| MOB-34 | P1 | 49 | Blocked | Project-lead applicability review: no native app/build/device access established. Do not mark N/A without approval. |
| MOB-35 | P1 | 49 | Blocked | Project-lead applicability review: no native app/build/device access established. Do not mark N/A without approval. |
| MOB-36 | P2 | 49 | Blocked | Project-lead applicability review: no native app/build/device access established. Do not mark N/A without approval. |
| MOB-40 | P0 | 49 | Blocked | Project-lead applicability review: no native app/build/device access established. Do not mark N/A without approval. |
| MOB-41 | P0 | 50 | Blocked | Project-lead applicability review: no native app/build/device access established. Do not mark N/A without approval. |
| MOB-42 | P1 | 50 | Blocked | Project-lead applicability review: no native app/build/device access established. Do not mark N/A without approval. |
| MOB-43 | P1 | 50 | Blocked | Project-lead applicability review: no native app/build/device access established. Do not mark N/A without approval. |
| MOB-44 | P1 | 50 | Blocked | Project-lead applicability review: no native app/build/device access established. Do not mark N/A without approval. |
| MOB-45 | P1 | 50 | Blocked | Project-lead applicability review: no native app/build/device access established. Do not mark N/A without approval. |
| MOB-46 | P1 | 50 | Blocked | Project-lead applicability review: no native app/build/device access established. Do not mark N/A without approval. |
| MOB-47 | P1 | 50 | Blocked | Project-lead applicability review: no native app/build/device access established. Do not mark N/A without approval. |
| MOB-48 | P1 | 50 | Blocked | Project-lead applicability review: no native app/build/device access established. Do not mark N/A without approval. |
| MOB-50 | P1 | 50 | Blocked | Project-lead applicability review: no native app/build/device access established. Do not mark N/A without approval. |
| MOB-51 | P1 | 50 | Blocked | Project-lead applicability review: no native app/build/device access established. Do not mark N/A without approval. |
| MOB-52 | P1 | 50 | Blocked | Project-lead applicability review: no native app/build/device access established. Do not mark N/A without approval. |
| MOB-53 | P1 | 51 | Blocked | Project-lead applicability review: no native app/build/device access established. Do not mark N/A without approval. |
| MOB-54 | P2 | 51 | Blocked | Project-lead applicability review: no native app/build/device access established. Do not mark N/A without approval. |
| MOB-55 | P2 | 51 | Blocked | Project-lead applicability review: no native app/build/device access established. Do not mark N/A without approval. |
| MOB-60 | P0 | 51 | Blocked | Project-lead applicability review: no native app/build/device access established. Do not mark N/A without approval. |
| MOB-61 | P0 | 51 | Blocked | Project-lead applicability review: no native app/build/device access established. Do not mark N/A without approval. |
| MOB-62 | P0 | 51 | Blocked | Project-lead applicability review: no native app/build/device access established. Do not mark N/A without approval. |
| MOB-63 | P0 | 51 | Blocked | Project-lead applicability review: no native app/build/device access established. Do not mark N/A without approval. |
| MOB-64 | P0 | 51 | Blocked | Project-lead applicability review: no native app/build/device access established. Do not mark N/A without approval. |
| MOB-65 | P2 | 51 | Blocked | Project-lead applicability review: no native app/build/device access established. Do not mark N/A without approval. |
| MOB-70 | P0 | 52 | Blocked | Project-lead applicability review: no native app/build/device access established. Do not mark N/A without approval. |
| MOB-71 | P1 | 52 | Blocked | Project-lead applicability review: no native app/build/device access established. Do not mark N/A without approval. |
| MOB-72 | P2 | 52 | Blocked | Project-lead applicability review: no native app/build/device access established. Do not mark N/A without approval. |
| MOB-73 | P2 | 52 | Blocked | Project-lead applicability review: no native app/build/device access established. Do not mark N/A without approval. |
| MOB-80 | P0 | 52 | Blocked | Project-lead applicability review: no native app/build/device access established. Do not mark N/A without approval. |
| MOB-81 | P0 | 52 | Blocked | Project-lead applicability review: no native app/build/device access established. Do not mark N/A without approval. |
| MOB-82 | P0 | 52 | Blocked | Project-lead applicability review: no native app/build/device access established. Do not mark N/A without approval. |
| MOB-83 | P0 | 52 | Blocked | Project-lead applicability review: no native app/build/device access established. Do not mark N/A without approval. |
| MOB-84 | P0 | 53 | Blocked | Project-lead applicability review: no native app/build/device access established. Do not mark N/A without approval. |
| MOB-85 | P0 | 53 | Blocked | Project-lead applicability review: no native app/build/device access established. Do not mark N/A without approval. |
| MOB-86 | P0 | 53 | Blocked | Project-lead applicability review: no native app/build/device access established. Do not mark N/A without approval. |
| MOB-87 | P0 | 53 | Blocked | Project-lead applicability review: no native app/build/device access established. Do not mark N/A without approval. |
| MOB-88 | P0 | 53 | Blocked | Project-lead applicability review: no native app/build/device access established. Do not mark N/A without approval. |
| MOB-89 | P1 | 53 | Blocked | Project-lead applicability review: no native app/build/device access established. Do not mark N/A without approval. |
| MOB-90 | P1 | 53 | Blocked | Project-lead applicability review: no native app/build/device access established. Do not mark N/A without approval. |
| PERF-01 | P1 | 54 | Blocked | Agreed workload/budgets, instrumented browser/network runs, load harness and database/server metrics required. |
| PERF-02 | P1 | 54 | Blocked | Agreed workload/budgets, instrumented browser/network runs, load harness and database/server metrics required. |
| PERF-03 | P1 | 54 | Blocked | Agreed workload/budgets, instrumented browser/network runs, load harness and database/server metrics required. |
| PERF-04 | P1 | 54 | Blocked | Agreed workload/budgets, instrumented browser/network runs, load harness and database/server metrics required. |
| PERF-05 | P2 | 55 | Blocked | Agreed workload/budgets, instrumented browser/network runs, load harness and database/server metrics required. |
| PERF-06 | P2 | 55 | Blocked | Agreed workload/budgets, instrumented browser/network runs, load harness and database/server metrics required. |
| PERF-07 | P2 | 55 | Blocked | Agreed workload/budgets, instrumented browser/network runs, load harness and database/server metrics required. |
| PERF-08 | P2 | 55 | Blocked | Agreed workload/budgets, instrumented browser/network runs, load harness and database/server metrics required. |
| PERF-09 | P1 | 55 | Blocked | Agreed workload/budgets, instrumented browser/network runs, load harness and database/server metrics required. |
| PERF-10 | P0 | 56 | Blocked | Agreed workload/budgets, instrumented browser/network runs, load harness and database/server metrics required. |
| PERF-11 | P1 | 56 | Blocked | Agreed workload/budgets, instrumented browser/network runs, load harness and database/server metrics required. |
| PERF-12 | P1 | 56 | Blocked | Agreed workload/budgets, instrumented browser/network runs, load harness and database/server metrics required. |
| PERF-13 | P1 | 56 | Blocked | Agreed workload/budgets, instrumented browser/network runs, load harness and database/server metrics required. |
| PERF-14 | P1 | 56 | Blocked | Agreed workload/budgets, instrumented browser/network runs, load harness and database/server metrics required. |
| PERF-15 | P1 | 56 | Blocked | Agreed workload/budgets, instrumented browser/network runs, load harness and database/server metrics required. |
| PERF-16 | P2 | 57 | Blocked | Agreed workload/budgets, instrumented browser/network runs, load harness and database/server metrics required. |
| PERF-17 | P2 | 57 | Blocked | Agreed workload/budgets, instrumented browser/network runs, load harness and database/server metrics required. |
| SEC-01 | P0 | 58 | Blocked | Dedicated security baseline, role/API checks, response headers and hosting/log/config evidence required; UI samples insufficient. |
| SEC-02 | P1 | 58 | Blocked | Dedicated security baseline, role/API checks, response headers and hosting/log/config evidence required; UI samples insufficient. |
| SEC-03 | P1 | 58 | Blocked | Dedicated security baseline, role/API checks, response headers and hosting/log/config evidence required; UI samples insufficient. |
| SEC-04 | P1 | 58 | Blocked | Dedicated security baseline, role/API checks, response headers and hosting/log/config evidence required; UI samples insufficient. |
| SEC-05 | P2 | 58 | Blocked | Dedicated security baseline, role/API checks, response headers and hosting/log/config evidence required; UI samples insufficient. |
| SEC-10 | P0 | 58 | Blocked | Dedicated security baseline, role/API checks, response headers and hosting/log/config evidence required; UI samples insufficient. |
| SEC-11 | P0 | 58 | Blocked | Dedicated security baseline, role/API checks, response headers and hosting/log/config evidence required; UI samples insufficient. |
| SEC-12 | P0 | 58 | Blocked | Dedicated security baseline, role/API checks, response headers and hosting/log/config evidence required; UI samples insufficient. |
| SEC-13 | P1 | 58 | Blocked | Dedicated security baseline, role/API checks, response headers and hosting/log/config evidence required; UI samples insufficient. |
| SEC-14 | P1 | 59 | Blocked | Dedicated security baseline, role/API checks, response headers and hosting/log/config evidence required; UI samples insufficient. |
| SEC-15 | P2 | 59 | Blocked | Dedicated security baseline, role/API checks, response headers and hosting/log/config evidence required; UI samples insufficient. |
| SEC-20 | P0 | 59 | Blocked | Dedicated security baseline, role/API checks, response headers and hosting/log/config evidence required; UI samples insufficient. |
| SEC-21 | P0 | 59 | Blocked | Dedicated security baseline, role/API checks, response headers and hosting/log/config evidence required; UI samples insufficient. |
| SEC-22 | P0 | 59 | Blocked | Dedicated security baseline, role/API checks, response headers and hosting/log/config evidence required; UI samples insufficient. |
| SEC-23 | P0 | 59 | Blocked | Dedicated security baseline, role/API checks, response headers and hosting/log/config evidence required; UI samples insufficient. |
| SEC-24 | P1 | 59 | Blocked | Dedicated security baseline, role/API checks, response headers and hosting/log/config evidence required; UI samples insufficient. |
| SEC-25 | P1 | 59 | Blocked | Dedicated security baseline, role/API checks, response headers and hosting/log/config evidence required; UI samples insufficient. |
| SEC-26 | P2 | 59 | Blocked | Dedicated security baseline, role/API checks, response headers and hosting/log/config evidence required; UI samples insufficient. |
| SEC-30 | P0 | 60 | Blocked | Dedicated security baseline, role/API checks, response headers and hosting/log/config evidence required; UI samples insufficient. |
| SEC-31 | P0 | 60 | Blocked | Dedicated security baseline, role/API checks, response headers and hosting/log/config evidence required; UI samples insufficient. |
| SEC-32 | P0 | 60 | Blocked | Dedicated security baseline, role/API checks, response headers and hosting/log/config evidence required; UI samples insufficient. |
| SEC-33 | P1 | 60 | Blocked | Dedicated security baseline, role/API checks, response headers and hosting/log/config evidence required; UI samples insufficient. |
| SEC-34 | P1 | 60 | Blocked | Dedicated security baseline, role/API checks, response headers and hosting/log/config evidence required; UI samples insufficient. |
| SEC-40 | P1 | 61 | Blocked | Dedicated security baseline, role/API checks, response headers and hosting/log/config evidence required; UI samples insufficient. |
| SEC-41 | P1 | 61 | Blocked | Dedicated security baseline, role/API checks, response headers and hosting/log/config evidence required; UI samples insufficient. |
| SEC-42 | P1 | 61 | Blocked | Dedicated security baseline, role/API checks, response headers and hosting/log/config evidence required; UI samples insufficient. |
| SEC-43 | P1 | 61 | Blocked | Dedicated security baseline, role/API checks, response headers and hosting/log/config evidence required; UI samples insufficient. |
| SEC-44 | P1 | 61 | Blocked | Dedicated security baseline, role/API checks, response headers and hosting/log/config evidence required; UI samples insufficient. |
| A11Y-01 | P1 | 61 | Blocked | Partial DOM/keyboard checks recorded; full template audit, contrast, screen readers, zoom/media checks required. |
| A11Y-10 | P1 | 62 | Blocked | Partial DOM/keyboard checks recorded; full template audit, contrast, screen readers, zoom/media checks required. |
| A11Y-11 | P1 | 62 | Blocked | Partial DOM/keyboard checks recorded; full template audit, contrast, screen readers, zoom/media checks required. |
| A11Y-12 | P1 | 62 | Fail | QA-STAGING-006: product editor loses focus after Escape; other subchecks incomplete. |
| A11Y-13 | P2 | 62 | Fail | QA-STAGING-003: skip link absent. |
| A11Y-20 | P1 | 62 | Blocked | Partial DOM/keyboard checks recorded; full template audit, contrast, screen readers, zoom/media checks required. |
| A11Y-21 | P1 | 62 | Blocked | Partial DOM/keyboard checks recorded; full template audit, contrast, screen readers, zoom/media checks required. |
| A11Y-22 | P1 | 62 | Blocked | Partial DOM/keyboard checks recorded; full template audit, contrast, screen readers, zoom/media checks required. |
| A11Y-23 | P1 | 62 | Blocked | Partial DOM/keyboard checks recorded; full template audit, contrast, screen readers, zoom/media checks required. |
| A11Y-24 | P2 | 62 | Blocked | Partial DOM/keyboard checks recorded; full template audit, contrast, screen readers, zoom/media checks required. |
| A11Y-25 | P2 | 62 | Blocked | Partial DOM/keyboard checks recorded; full template audit, contrast, screen readers, zoom/media checks required. |
| A11Y-26 | P2 | 63 | Blocked | Partial DOM/keyboard checks recorded; full template audit, contrast, screen readers, zoom/media checks required. |
| A11Y-30 | P1 | 63 | Blocked | Partial DOM/keyboard checks recorded; full template audit, contrast, screen readers, zoom/media checks required. |
| A11Y-31 | P1 | 63 | Blocked | Partial DOM/keyboard checks recorded; full template audit, contrast, screen readers, zoom/media checks required. |
| A11Y-32 | P2 | 63 | Blocked | Partial DOM/keyboard checks recorded; full template audit, contrast, screen readers, zoom/media checks required. |
| A11Y-33 | P2 | 63 | Blocked | Partial DOM/keyboard checks recorded; full template audit, contrast, screen readers, zoom/media checks required. |
| A11Y-34 | P2 | 63 | Blocked | Partial DOM/keyboard checks recorded; full template audit, contrast, screen readers, zoom/media checks required. |
| A11Y-40 | P2 | 63 | Blocked | Partial DOM/keyboard checks recorded; full template audit, contrast, screen readers, zoom/media checks required. |
| A11Y-41 | P2 | 63 | Blocked | Partial DOM/keyboard checks recorded; full template audit, contrast, screen readers, zoom/media checks required. |
| A11Y-42 | P2 | 63 | Blocked | Partial DOM/keyboard checks recorded; full template audit, contrast, screen readers, zoom/media checks required. |
| A11Y-43 | P2 | 63 | Blocked | Partial DOM/keyboard checks recorded; full template audit, contrast, screen readers, zoom/media checks required. |
| SEO-01 | P0 | 64 | Blocked | Complete crawl/metadata/status and analytics/Search Console/ownership evidence required; production checks await release. |
| SEO-02 | P0 | 64 | Blocked | Complete crawl/metadata/status and analytics/Search Console/ownership evidence required; production checks await release. |
| SEO-03 | P1 | 64 | Fail | QA-STAGING-007: sitemap.xml displays Not found; submission/URL validation not reached. |
| SEO-04 | P1 | 64 | Blocked | Complete crawl/metadata/status and analytics/Search Console/ownership evidence required; production checks await release. |
| SEO-05 | P1 | 64 | Blocked | Complete crawl/metadata/status and analytics/Search Console/ownership evidence required; production checks await release. |
| SEO-06 | P1 | 64 | Blocked | Complete crawl/metadata/status and analytics/Search Console/ownership evidence required; production checks await release. |
| SEO-10 | P1 | 64 | Blocked | Complete crawl/metadata/status and analytics/Search Console/ownership evidence required; production checks await release. |
| SEO-11 | P1 | 64 | Blocked | Complete crawl/metadata/status and analytics/Search Console/ownership evidence required; production checks await release. |
| SEO-12 | P2 | 65 | Blocked | Complete crawl/metadata/status and analytics/Search Console/ownership evidence required; production checks await release. |
| SEO-13 | P2 | 65 | Blocked | Complete crawl/metadata/status and analytics/Search Console/ownership evidence required; production checks await release. |
| SEO-14 | P2 | 65 | Blocked | Complete crawl/metadata/status and analytics/Search Console/ownership evidence required; production checks await release. |
| SEO-15 | P2 | 65 | Blocked | Complete crawl/metadata/status and analytics/Search Console/ownership evidence required; production checks await release. |
| SEO-16 | P2 | 65 | Blocked | Complete crawl/metadata/status and analytics/Search Console/ownership evidence required; production checks await release. |
| SEO-17 | P2 | 65 | Blocked | Complete crawl/metadata/status and analytics/Search Console/ownership evidence required; production checks await release. |
| SEO-20 | P1 | 65 | Blocked | Complete crawl/metadata/status and analytics/Search Console/ownership evidence required; production checks await release. |
| SEO-21 | P1 | 65 | Blocked | Complete crawl/metadata/status and analytics/Search Console/ownership evidence required; production checks await release. |
| SEO-22 | P1 | 65 | Blocked | Complete crawl/metadata/status and analytics/Search Console/ownership evidence required; production checks await release. |
| SEO-23 | P1 | 65 | Blocked | Complete crawl/metadata/status and analytics/Search Console/ownership evidence required; production checks await release. |
| SEO-24 | P2 | 65 | Blocked | Complete crawl/metadata/status and analytics/Search Console/ownership evidence required; production checks await release. |
| SEO-25 | P2 | 65 | Blocked | Complete crawl/metadata/status and analytics/Search Console/ownership evidence required; production checks await release. |
| SEO-26 | P1 | 66 | Blocked | Complete crawl/metadata/status and analytics/Search Console/ownership evidence required; production checks await release. |
| SEO-30 | P0 | 66 | Blocked | Complete crawl/metadata/status and analytics/Search Console/ownership evidence required; production checks await release. |
| SEO-31 | P0 | 66 | Blocked | Complete crawl/metadata/status and analytics/Search Console/ownership evidence required; production checks await release. |
| SEO-32 | P1 | 66 | Blocked | Complete crawl/metadata/status and analytics/Search Console/ownership evidence required; production checks await release. |
| SEO-33 | P2 | 66 | Blocked | Complete crawl/metadata/status and analytics/Search Console/ownership evidence required; production checks await release. |
| REL-01 | P0 | 67 | Blocked | Deployed commit, signed release/client approval, backup/rollback rehearsal and production-monitoring evidence required. |
| REL-02 | P0 | 68 | Blocked | Deployed commit, signed release/client approval, backup/rollback rehearsal and production-monitoring evidence required. |
| REL-03 | P0 | 68 | Blocked | Deployed commit, signed release/client approval, backup/rollback rehearsal and production-monitoring evidence required. |
| REL-04 | P0 | 68 | Blocked | Deployed commit, signed release/client approval, backup/rollback rehearsal and production-monitoring evidence required. |
| REL-05 | P0 | 68 | Blocked | Deployed commit, signed release/client approval, backup/rollback rehearsal and production-monitoring evidence required. |
| REL-06 | P0 | 68 | Blocked | Deployed commit, signed release/client approval, backup/rollback rehearsal and production-monitoring evidence required. |
| REL-07 | P0 | 68 | Blocked | Deployed commit, signed release/client approval, backup/rollback rehearsal and production-monitoring evidence required. |
| REL-08 | P0 | 68 | Blocked | Deployed commit, signed release/client approval, backup/rollback rehearsal and production-monitoring evidence required. |
| REL-09 | P1 | 68 | Blocked | Deployed commit, signed release/client approval, backup/rollback rehearsal and production-monitoring evidence required. |
| REL-10 | P1 | 68 | Blocked | Deployed commit, signed release/client approval, backup/rollback rehearsal and production-monitoring evidence required. |
| REL-11 | P1 | 68 | Blocked | Deployed commit, signed release/client approval, backup/rollback rehearsal and production-monitoring evidence required. |
| REL-20 | P0 | 69 | Blocked | Deployed commit, signed release/client approval, backup/rollback rehearsal and production-monitoring evidence required. |
| REL-21 | P0 | 69 | Blocked | Deployed commit, signed release/client approval, backup/rollback rehearsal and production-monitoring evidence required. |
| REL-22 | P0 | 69 | Blocked | Deployed commit, signed release/client approval, backup/rollback rehearsal and production-monitoring evidence required. |
| REL-23 | P0 | 69 | Blocked | Deployed commit, signed release/client approval, backup/rollback rehearsal and production-monitoring evidence required. |
| REL-24 | P0 | 69 | Blocked | Deployed commit, signed release/client approval, backup/rollback rehearsal and production-monitoring evidence required. |
| REL-25 | P0 | 69 | Blocked | Deployed commit, signed release/client approval, backup/rollback rehearsal and production-monitoring evidence required. |
| REL-26 | P0 | 69 | Blocked | Deployed commit, signed release/client approval, backup/rollback rehearsal and production-monitoring evidence required. |
| REL-27 | P0 | 69 | Blocked | Deployed commit, signed release/client approval, backup/rollback rehearsal and production-monitoring evidence required. |
| REL-28 | P1 | 69 | Blocked | Deployed commit, signed release/client approval, backup/rollback rehearsal and production-monitoring evidence required. |
| REL-30 | P0 | 70 | Blocked | Deployed commit, signed release/client approval, backup/rollback rehearsal and production-monitoring evidence required. |
| REL-31 | P0 | 70 | Blocked | Deployed commit, signed release/client approval, backup/rollback rehearsal and production-monitoring evidence required. |
| REL-32 | P1 | 70 | Blocked | Deployed commit, signed release/client approval, backup/rollback rehearsal and production-monitoring evidence required. |
| REL-33 | P1 | 70 | Blocked | Deployed commit, signed release/client approval, backup/rollback rehearsal and production-monitoring evidence required. |
| REL-34 | P2 | 70 | Blocked | Deployed commit, signed release/client approval, backup/rollback rehearsal and production-monitoring evidence required. |
| AI-01 | P0 | 72 | Blocked | Project-lead applicability review: no AI feature/evaluation set established. Do not mark N/A without approval. |
| AI-02 | P0 | 73 | Blocked | Project-lead applicability review: no AI feature/evaluation set established. Do not mark N/A without approval. |
| AI-03 | P1 | 73 | Blocked | Project-lead applicability review: no AI feature/evaluation set established. Do not mark N/A without approval. |
| AI-04 | P1 | 73 | Blocked | Project-lead applicability review: no AI feature/evaluation set established. Do not mark N/A without approval. |
| AI-10 | P0 | 73 | Blocked | Project-lead applicability review: no AI feature/evaluation set established. Do not mark N/A without approval. |
| AI-11 | P0 | 73 | Blocked | Project-lead applicability review: no AI feature/evaluation set established. Do not mark N/A without approval. |
| AI-12 | P0 | 73 | Blocked | Project-lead applicability review: no AI feature/evaluation set established. Do not mark N/A without approval. |
| AI-13 | P1 | 73 | Blocked | Project-lead applicability review: no AI feature/evaluation set established. Do not mark N/A without approval. |
| AI-20 | P0 | 73 | Blocked | Project-lead applicability review: no AI feature/evaluation set established. Do not mark N/A without approval. |
| AI-21 | P0 | 73 | Blocked | Project-lead applicability review: no AI feature/evaluation set established. Do not mark N/A without approval. |
| AI-22 | P0 | 74 | Blocked | Project-lead applicability review: no AI feature/evaluation set established. Do not mark N/A without approval. |
| AI-23 | P0 | 74 | Blocked | Project-lead applicability review: no AI feature/evaluation set established. Do not mark N/A without approval. |
| AI-24 | P1 | 74 | Blocked | Project-lead applicability review: no AI feature/evaluation set established. Do not mark N/A without approval. |
| AI-30 | P0 | 74 | Blocked | Project-lead applicability review: no AI feature/evaluation set established. Do not mark N/A without approval. |
| AI-31 | P0 | 74 | Blocked | Project-lead applicability review: no AI feature/evaluation set established. Do not mark N/A without approval. |
| AI-32 | P1 | 74 | Blocked | Project-lead applicability review: no AI feature/evaluation set established. Do not mark N/A without approval. |
| AI-33 | P1 | 74 | Blocked | Project-lead applicability review: no AI feature/evaluation set established. Do not mark N/A without approval. |
| AI-34 | P1 | 74 | Blocked | Project-lead applicability review: no AI feature/evaluation set established. Do not mark N/A without approval. |
| AI-40 | P0 | 75 | Blocked | Project-lead applicability review: no AI feature/evaluation set established. Do not mark N/A without approval. |
| AI-41 | P1 | 75 | Blocked | Project-lead applicability review: no AI feature/evaluation set established. Do not mark N/A without approval. |
| AI-42 | P1 | 75 | Blocked | Project-lead applicability review: no AI feature/evaluation set established. Do not mark N/A without approval. |
| AI-43 | P1 | 75 | Blocked | Project-lead applicability review: no AI feature/evaluation set established. Do not mark N/A without approval. |
| AI-44 | P1 | 75 | Blocked | Project-lead applicability review: no AI feature/evaluation set established. Do not mark N/A without approval. |
| AI-45 | P1 | 75 | Blocked | Project-lead applicability review: no AI feature/evaluation set established. Do not mark N/A without approval. |
| AI-46 | P1 | 75 | Blocked | Project-lead applicability review: no AI feature/evaluation set established. Do not mark N/A without approval. |
| AI-47 | P1 | 75 | Blocked | Project-lead applicability review: no AI feature/evaluation set established. Do not mark N/A without approval. |

