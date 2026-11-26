from pathlib import Path
from pypdf import PdfReader
import re
from collections import Counter

reader=PdfReader(r'C:\Users\Vignesh\Downloads\iAgent-Labs-QA-Testing-Handbook.pdf')
checks={}
for page_no,page in enumerate(reader.pages[:75],1):
    lines=page.extract_text(extraction_mode='layout').splitlines()
    for i,line in enumerate(lines):
        m=re.match(r'^\s{0,8}([A-Z][A-Z0-9]+)-(\d{2})?\s{2,}.*\b(P[012])\s*$',line)
        if not m: continue
        prefix,num,tier=m.groups()
        if not num:
            n=re.match(r'^\s{0,8}(\d{2})\b',lines[i+1] if i+1<len(lines) else '')
            if not n: raise ValueError((page_no,line))
            num=n.group(1)
        cid=f'{prefix}-{num}'
        if cid in checks: raise ValueError(('duplicate',cid))
        checks[cid]=(prefix,tier,page_no)

fails={'AUTH-01':'QA-STAGING-001: reported signup unavailable; email deferred by user.', 'RSP-03':'QA-STAGING-002: mobile menu allows background scrolling.', 'A11Y-13':'QA-STAGING-003: skip link absent.', 'UI-05':'QA-STAGING-004: homepage/vendor titles identical; other subchecks incomplete.', 'UI-13':'QA-STAGING-005: missing route displays raw JSON.', 'A11Y-12':'QA-STAGING-006: product editor loses focus after Escape; other subchecks incomplete.'}
fails['SEO-03']='QA-STAGING-007: sitemap.xml displays Not found; submission/URL validation not reached.'
reasons={
'ENV':'Render deployment commit, provider configuration, production comparison and isolation/reset evidence required.',
'UI':'Partial UI samples recorded; full page/form/state coverage, approved designs and network/error tests still required.',
'RSP':'Partial six-width measurements recorded; all-page visual, browser matrix and real iPhone/Android/tablet tests still required.',
'AUTH':'Verified dedicated customer accounts, controlled email delivery and session/reset test setup required; email work deferred by user.',
'ROLE':'Two accounts per role, suspended/unverified accounts and endpoint permission matrix required; UI gates alone insufficient.',
'ADM':'Partial catalog/admin scenarios recorded; populated records, complete CRUD/concurrency and audit/export tests still required.',
'SEL':'Authenticated seller/vendor accounts, populated products/orders and isolated second seller required.',
'SHOP':'Verified customer access, populated carts/orders and controlled payment/refund/shipping fixtures required; checkout blocked.',
'API':'Staging API contract/status evidence, role tokens, isolated fixtures and backend/worker observability required.',
'DB':'Deployed MongoDB schema/access, concurrency fixtures, backup/restore and migration evidence required.',
'INT':'Controlled email/SMS/payment/other provider test accounts and delivery/webhook evidence required; email deferred.',
'MOB':'Project-lead applicability review: no native app/build/device access established. Do not mark N/A without approval.',
'PERF':'Agreed workload/budgets, instrumented browser/network runs, load harness and database/server metrics required.',
'SEC':'Dedicated security baseline, role/API checks, response headers and hosting/log/config evidence required; UI samples insufficient.',
'A11Y':'Partial DOM/keyboard checks recorded; full template audit, contrast, screen readers, zoom/media checks required.',
'SEO':'Complete crawl/metadata/status and analytics/Search Console/ownership evidence required; production checks await release.',
'REL':'Deployed commit, signed release/client approval, backup/rollback rehearsal and production-monitoring evidence required.',
'AI':'Project-lead applicability review: no AI feature/evaluation set established. Do not mark N/A without approval.'}
out=['# Remaining handbook checks - OMart', '', 'Reviewed 25 November 2026 against the 78-page handbook and qa-staging-run-2026-11-25.md. This is a coverage reconciliation, not release approval.', '', '## Coverage accounting', '', f'- {len(checks)} unique handbook table checks extracted by ID-column position and tier. This supersedes the initial 551-row extraction, which lost REL-08 to a MOB-90 cross-reference.', '- 65 numbered project-specific scenarios have results in the staging run. They are not 65 completed handbook checks: many verify only one subcondition.', f'- {len(fails)} handbook IDs have reported/observed failing subrequirements. All other whole-check results remain Blocked pending complete evidence or scope approval. No full handbook Pass or N/A is claimed.', '- The deployed commit and browser version are still unrecorded. Local tests are separate developer evidence.', '', '## Next work by dependency', '', '1. Identify the deployed Render commit and freeze a test build. Provision two dedicated accounts per role and controlled data; resume email setup only when the user requests it.', '2. Finish authenticated P0 registration/login/session, permission matrix, cart/checkout, duplicate submission, stock and order flows; retain disabled live payments.', '3. Complete API validation/status, uploads, concurrency, jobs, notifications and MongoDB integrity/backup checks using isolated fixtures and provider observability.', '4. Run the browser/device matrix, screen-reader/contrast/accessibility audits, performance baselines and security baseline with their required tools and budgets.', '5. Retest the six reported defects on a new staging build. Complete release/client approval and rollback evidence before release.', '', '## Complete per-ID disposition', '', '| ID | Tier | PDF page | Result | Remaining evidence / blocker |', '| --- | --- | --- | --- | --- |']
for cid,(prefix,tier,page) in checks.items():
    result='Fail' if cid in fails else 'Blocked'
    out.append(f'| {cid} | {tier} | {page} | {result} | {fails.get(cid,reasons[prefix])} |')
Path('docs/qa-remaining-handbook-checks.md').write_text('\n'.join(out)+'\n',encoding='utf-8')
print('Total',len(checks),'Tiers',dict(Counter(t for _,t,_ in checks.values())))
print('Groups',dict(Counter(p for p,_,_ in checks.values())))

