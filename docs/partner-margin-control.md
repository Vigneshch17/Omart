# Partner / Margin Control

Sign in at `/admin.html`, open the admin inventory view in `/index.html`, or use `/store/?admin=1`. Each includes the same **Partner / Margin Control** panel.

Select a product / pack unit and either its all-partners default or a specific partner. Configure the unit gross margin percentage and enable commission. The initial automatic schedule is:

| Unit gross margin | Partner share |
| --- | --- |
| 20% to below 50% | 30% |
| 50% through 80% | 70% |

Admins can edit both partner percentages per product / unit, enter a fixed percentage override, disable a rule, or remove it. Margins below 20% or above 80% require an explicit override when enabled. Percentages accept at most two decimal places. Each SKU/pack is one inventory unit; variants can have different rules.

The default basis is the partner's share of gross margin: a ₹100 unit with a 40% gross margin and 30% partner share earns ₹12 per unit for the partner and retains ₹28 of gross margin for OMart. The admin can instead select share of selling price. That setting is shown explicitly and previews a warning if the resulting partner amount exceeds gross margin. Unit margin is supplied by the admin; the system does not infer cost or verify profitability.

The preview accepts a unit selling price and quantity. Amounts are calculated in integer paise: gross margin is rounded per unit, partner commission is rounded per unit, then multiplied by quantity. Prices exclude GST. Saving stores the percentages, basis and enabled state; the preview price and quantity are not saved.

A partner-specific rule takes priority over the product default. A disabled partner-specific rule blocks that partner's commission even when a product default is enabled. Removing an override restores the product default; removing a product default leaves any partner-specific rules intact.

New wholesale quotes calculate configured partner commission per unit using the wholesale selling price after volume discount and before GST. Commission is recorded separately from the purchase-order invoice amount; it does not automatically deduct from the invoice or send money. A setting change affecting a pending quote changes its revision, requiring the partner to review and submit a fresh quote. Submitted orders retain immutable commission snapshots with rule references, percentages, amounts and versions. Replaying an existing purchase-order request retains its original snapshot.

Admin endpoints are `GET`, `PUT`, and `DELETE /api/v1/admin/partner-margins`, plus `POST /api/v1/admin/partner-margins/preview`. Writes require the current `expectedVersion` to prevent overwriting a concurrent edit. Rules are stored separately from the public catalog, in the local store's `partnerMarginRules` list or MongoDB's `partnerMarginRules` collection. JSON backup/restore retains them. No commission is enabled for a product until the admin saves an enabled rule.
