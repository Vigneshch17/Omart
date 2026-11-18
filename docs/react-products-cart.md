# Product pages and shared cart (Stage 3)

## Review

Open `http://localhost:3000/store/`. Clicking a product now opens `/store/?product=ID` in the React app. Direct links, browser back/forward, and `#product=ID` links are supported. Previous `/product.html?id=ID` links still open the original product page, which uses the same retail pricing.

The cart button opens the React shopping bag. Product quantities, pack-size links, wishlist, description, dates, ingredients, storage instructions, origin, barcode, badge and prices are rendered from the current API catalog. Missing products have a dedicated not-found view; errors have a retry action.

## Shared state

- `state/CartContext.jsx` owns cart mutations, totals, customer reward state and drawer visibility.
- `state/cart.mjs` validates quantities and retains `{ id, quantity }` in `omart-cart-v1`. Duplicate lines are combined; invalid entries are ignored. Stock changes and deleted products are reported rather than silently discarding valid saved lines.
- `state/pricing.mjs` re-exports the shared `commerce-pricing.mjs` / `retail-pricing.js` pricing used by the classic storefront and server checkout. It applies optional per-product offers and the existing one-time 5% welcome reward using integer paise. It does not introduce shipping charges, tax rates or new coupons.
- `state/routes.mjs` and `hooks/useStoreRoute.js` manage in-app product navigation.

Every mutation reads the current browser cart before writing, preserving changes made in another tab. State refreshes on tab focus, visibility changes and cross-tab storage events. Storage failures display an error and do not report a successful add. This is browser-local persistence, not a server cart or a cross-device account.

A native modal drawer supports quantity edits/removal and closes with Escape. It highlights deleted items, sold-out products and quantities exceeding stock or the 100-unit per-product limit. Checkout is disabled while loading, when the catalog has failed, or while availability problems remain.

## Admin product offers

In `/admin.html` or the React catalog editor at `/store/?admin=1`, edit a product and set **Product discount (%)**, then save. The optional `discountPercent` field accepts whole percentages from 0 to 99 and applies to the base selling price (`price`). Use `0` for no product offer. Leave it blank to omit the override and use the existing category default: 10% for Pantry, Oils & Ghee and Natural Care; 0% for other categories. A configured product discount replaces the category default.

The editor previews the resulting customer price. Product cards and detail pages calculate automatic percentage-off badges from MRP and the final customer price, so the displayed saving can differ from the percentage applied to the base price. Custom badge text is independent of pricing. Fresh retail cart totals and server quotes use the saved discount; wholesale pricing is unchanged.

## Checkout boundary

“Continue to checkout” navigates to the existing `/index.html?cart=open` page. It reads the same saved cart and customer reward. Payment, shipping-address handling, authoritative server totals and order tracking are Stage 4. Display totals in this stage are estimates; the existing backend still checks stock on order submission.

## Build and checks

Run `npm run build` after edits. `npm test` builds and runs API, cart, pricing, route and React rendering checks. API tests use a separate temporary catalog, never live inventory. Browser visual and interaction sign-off is still required before making the React app the default homepage.
