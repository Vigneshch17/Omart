# Catalog API foundation (Stage 1)

Both route families use the same catalog and authentication:

| Method | Preferred endpoint | Existing compatible endpoint | Result |
| --- | --- | --- | --- |
| GET | /api/v1/products | /api/products | Product array |
| GET | /api/v1/admin/products | /api/admin/products | Product array, admin only |
| PUT | /api/v1/admin/products | /api/admin/products | Replace catalog, admin only |
| POST | /api/v1/admin/login | /api/admin/login | Existing admin cookie session |

PUT body: `{ "products": [...] }`. Success: `{ "saved": true }`. Invalid data returns HTTP 400 and `{ "error": "..." }`. Unauthenticated writes return HTTP 401. Replacement retains the existing whole-catalog behavior; it is not a concurrent editing or merge API.

## Product contract

Existing fields and numeric IDs remain unchanged. `price` remains the base selling price. Retail offers use the optional per-product discount below; the existing category promotion remains the default for products without an override. Coupon and payment rules are unchanged.

New optional fields:

- `mrp`: non-negative amount, at least `price`; defaults to `price` for older records.
- `discountPercent`: optional whole percentage from 0 to 99, applied once to `price`. Set `0` to disable the product offer. Omit the field to use the category default: 10% for Pantry, Oils & Ghee and Natural Care; 0% for other categories. An explicit product discount replaces the category offer; the two percentages are not added together.
- `badge`: up to 60 characters; defaults to empty.
- `lowStockThreshold`: non-negative integer; defaults to 10.

Name, category and SKU must be non-empty; IDs and case-insensitive SKUs must be unique. Stock must be an integer at least zero. Manufacturing/expiry dates must be real ISO dates, in chronological order. Images accept HTTP(S) URLs or relative paths. Existing product details retain their text limits in `product-contract.mjs`.

Both local JSON and MongoDB reads normalize older records without changing their IDs. Local writes persist before replacing the in-memory catalog. Invalid saves leave the saved catalog untouched. Existing pack groups, product URLs and saved cart identifiers stay compatible.

## Verification

Run `npm test`. Tests use a temporary catalog and server, with a test-only password and no production MongoDB connection. They cover backwards-compatible fields, invalid values, duplicate identity, protected writes, equivalent versioned and legacy reads, save/reload persistence, and existing inline-script syntax.

The React/Vite migration is the next stage. No frontend framework or database replacement is included here.

## Catalog CMS update

Base selling price is a positive integer in rupees; MRP must be at least that base price. Stock remains a non-negative integer, with configurable low-stock thresholds defaulting to 10. Price, discount, stock, image path, custom badge and specifications are edited in the catalog form with live image and customer-price previews.

Admin can set each product's **Product discount (%)** in `/admin.html` or the React catalog editor at `/store/?admin=1`. Leave the discount input blank to retain the category default, or enter `0` to remove the product offer. Save the product to publish the change. The input is optional; a blank input is saved by omitting `discountPercent`, rather than sending an empty string or `null`.

Saving products publishes data without a build. React storefronts receive a same-browser tab signal and poll every 15 seconds while visible; the legacy homepage/product page also checks for updates. This is polling rather than server-pushed delivery. Existing offline-cache notices and stale checkout/wholesale quote checks remain enforced. Product cards show square images, calculated MRP savings, custom badges, low-stock messages and sold-out controls. PDP badges and image already use saved product fields.

The classic storefront, React storefront and authoritative server checkout share `retail-pricing.js`, exposed to modules through `commerce-pricing.mjs`. Discounts use integer-paise calculations. The automatic percentage-off badge compares the final customer price with MRP, so it can differ from the percentage applied to the base price. For example, base price ₹500, MRP ₹600 and a 20% product discount yield a ₹400 customer price and a rounded 33% OFF badge. Custom badge text does not change pricing.

Wholesale continues to use the approved MRP-based volume engine. Retail product discounts do not alter wholesale pricing. Supplier catalog drafts with fractional indicative costs need a whole-rupee retail selling price before publication.
