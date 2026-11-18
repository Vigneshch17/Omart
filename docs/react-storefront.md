# Shared OMart storefront

The Node server serves one built React application at /, /index.html and /store/. These entry points have identical content, layout and features. Make all storefront changes in frontend/src and run npm run build. The root index.html is only a redirect fallback for static hosts; it retains query strings and anchors.

Existing /product.html?id=... links redirect to the shared product page. /admin.html redirects to the shared admin suite. Legacy cart=open links still open the saved cart, and the old #story anchor points to Our story. Existing local cart storage, catalog, accounts, admin sessions and order data remain compatible.

Run npm run build and node server.mjs. Restart an already running Node server after changing route handlers. Open http://localhost:3000/ or either other entry point. For development, run npm run dev and open http://127.0.0.1:5173/store/ with the backend on port 3000.

Shared images remain at root paths. Deploy those assets and the backend together with frontend/dist. Product reviews, admin discounts, product videos, checkout, tracking and the animated 3D mark all use the same components at every storefront address.

Tests verify identical HTML responses, served assets, legacy redirects, query preservation, protected APIs and catalog persistence. Run npm test.

Customer cart additions, quantity changes and wishlist changes require a fresh authenticated customer session. Guests are sent to login with a local return path. A pending cart or wishlist action is retained for up to 30 minutes in session storage and consumed once after sign-in or account creation. Product browsing remains public. Checkout navigation also requires sign-in, and signed-out carts do not show a usable payment control. Existing stored carts are preserved. The product.html static compatibility fallback routes into the shared app, so it cannot expose the old guest shopping handlers.

The homepage has an Other websites section below the product bundles and above the newsletter. Configure destinations in frontend/src/data/websiteLinks.json as an array of {name, description, url}. Only absolute HTTP(S) URLs without embedded credentials are shown. Links navigate directly to their destinations in the same tab. An empty list shows a coming-soon space with no fake links. Rebuild after changing the configuration.
