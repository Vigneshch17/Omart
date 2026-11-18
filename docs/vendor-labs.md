# Vendor / Labs — accreditation, technical intake and supply history

The Vendor / Labs stakeholder now follows the approved supplier/formulation-lab screenshot. Its existing email/password credentials remain unchanged. There is no private-key login, public business application form or new stakeholder role. Wholesale / Dealer remains a separate desk.

## Facility onboarding and accreditation

An assigned Vendor / Labs user signs in and saves:

- Facility/entity name and manufacturing address.
- ISO/GMP license or accreditation reference.
- Technical lead name, qualifications, email and mobile.

Facility submissions start **Pending**. Only admin can mark accreditation **Verified** or **Needs changes**, with evidence feedback. Changes made by the vendor reset accreditation to Pending; they cannot self-verify through supplied fields. Business approval remains a separate requirement. Both an Approved business and Verified facility are required for new technical proposals and final proposal acceptance.

Use real facility and professional details. OMart stores a manual evidence review; it does not verify official registries or issue accreditation. The demo account has no fabricated ISO/GMP license or certification.

## Formulation intake

Required fields include product/category, INCI or botanical scientific name, extraction methodology, batch capacity in Kg or Litres, positive unit supply price, whole-day lead time, pH 0–14, non-negative viscosity index, active compound concentration 0–100%, and a certificate of analysis reference. Extraction choices are Steam distillation, Cold press, Supercritical CO2 and Other; Other requires process details.

Chromatography references, origin, making details, ingredients, shelf life, pack size and notes can also be supplied. Numerical ranges reject malformed data but do not establish scientific validity. The supplier must enter measured batch values using documented methods. These technical fields should not be filled with invented values for products where measurements are unavailable; obtain the applicable batch evidence first.

CoA, chromatography and accreditation inputs are **evidence references**, not file uploads. Document storage, external lab testing, certification verification, laboratory instruments and automatic purity judgments are not integrated.

Each new technical proposal receives an `OM-PROP-...` reference and stores its original measured values and verified facility snapshot. Request keys prevent duplicate submissions after uncertain responses. The browser preserves an immutable pending draft for retry.

## Admin technical audit

Admin → Partners → Business applications: inspect the supplier's facility and technical lead, then record accreditation review.

Admin → Partners → Vendor / Labs proposals:

1. **Submitted → In lab audit** requires audit/sample requirements and an explicit sample-testing-required flag.
2. **In lab audit → Approved** records Pass, chromatography/analytical review, purity assessment, verified physical batch, completion of any required sample test, agreed commercial terms and a confirmed supply-contract reference. No purity threshold is invented by the software: reviewers record the specification they actually checked.
3. **In lab audit → Rejected** records Fail, a structured reason (purity, commercial terms, documentation, audit failure or Other) and explanatory feedback.

Direct approval from Submitted is blocked. Admin updates require the current version. Supplier fields cannot spoof approval, audit results or contracts.

Rejected proposals show **Revise & resubmit**. Revision creates a fresh Submitted proposal linked to the original; the rejected audit remains unchanged. Only a supplier's own rejected technical proposals can be referenced this way. A new audit is required after revision.

## Accepted materials, contracts and catalog

The supply track record counts all proposals, accepted materials, proposals in lab audit, rejected proposals and active contracts. It lists the latest 200 accepted materials and active contract records for the signed-in supplier only.

Approval marks the confirmed reference Active. Admin can later mark a contract Completed or Terminated with a closing note. Stale updates and reopening terminal contracts are blocked. This records agreed supply arrangements; legal signing, payments and inventory receipt remain separate operations.

Approved materials offer **Create catalog draft** in admin. Scientific naming can populate missing ingredient text and extraction details can populate missing descriptions. Drafts start with zero stock and require admin product review/save. Approval never publishes a product or adds inventory automatically.

Historical supplier proposals keep their original workflow and remain visible; they are not retroactively assigned fabricated measurements or contracts.

## API

All endpoints also support the unversioned `/api` prefix:

- `PUT /api/v1/partners/supplier/profile` — assigned supplier; facility fields and expectedVersion.
- `GET /api/v1/partners/supplier/ledger` — own accepted-material/contract history.
- `POST /api/v1/partners/requests?role=supplier` — technical fields, requestKey and optional resubmissionOf.
- `PUT /api/v1/admin/partners/:id/accreditation` — admin accreditation decision, feedback and expectedVersion.
- `PUT /api/v1/admin/partner-requests/:id` — admin audit transitions and evidence attestations.
- `PUT /api/v1/admin/partner-requests/:id/contract` — admin contract closure and expectedVersion.

Data is persisted in the existing MongoDB collections or atomic local snapshot. Automated tests use an isolated temporary server/catalog. Build, contract, API and server-rendered UI checks cover validation, ownership, accreditation resets, audit gates, rejected revisions, contracts, history and catalog drafts. Interactive browser review and production rollout remain pending.
