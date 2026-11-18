# Abandoned carts and manual WhatsApp follow-up

Signed-in cart changes are saved to the active OMart database from the original homepage, original product page and React storefront. Anonymous carts remain browser-local. Snapshots contain only product IDs and quantities; customer identity and phone are resolved from the authenticated account. Client prices and caller-supplied customer contact information are never trusted.

The **Abandoned carts · WhatsApp follow-up** panel appears in `admin.html`, the inventory admin view in `index.html`, and `/store/?admin=1`. The default inactivity threshold is 60 minutes, configurable with `OMART_ABANDONED_CART_MINUTES`. The panel's threshold input changes the current admin view (between 1 minute and 7 days). Only actual cart item/quantity changes restart the inactivity clock. Repeated synchronization, page visits and sign-in do not count as shopping activity.

Customers can explicitly enable or disable WhatsApp cart reminders using the checkbox in their shopping bag or account page. Permission is off by default and is stored per account. All signed-in saved carts can be tracked, but WhatsApp draft actions require an active customer, elapsed inactivity, a valid registered phone and current reminder permission.

Admins can:

- Review customer name, phone, items, current availability, estimated product value and last activity.
- Open a WhatsApp draft for an eligible cart. The server rechecks eligibility when the draft is opened, including opt-outs and order completion.
- Send the message themselves in WhatsApp, then **Mark followed up** in OMart. This is an admin record, not provider delivery confirmation.
- Dismiss a cart, or **Record requested opt-out** after a customer replies STOP or otherwise withdraws permission. Admins cannot opt customers into reminders through this panel.

Opening a draft does not send it and does not mark it sent. No WhatsApp API provider is connected, and no automatic messages are sent. Followed-up and dismissed carts do not become eligible again until their contents change. The panel displays up to 500 recently updated non-empty saved carts.

Completed order requests subtract submitted items from the account's captured cart. Fully submitted or emptied carts are suppressed; newly remaining items retain their own follow-up eligibility. Version checks reject stale synchronization and stale admin updates. The admin read path also checks newer orders before offering a draft. Customer cart access is owner-only and admin follow-up access requires the existing admin session.

When `OMART_PUBLIC_ORIGIN` is a public HTTPS storefront origin, the message includes `/store/?recoverCart=1`. Customers sign in to their own account and explicitly choose whether to replace the current device bag with their saved cart. A recovery URL contains no customer identifiers, access tokens or private tracking keys. When no HTTPS public origin is configured, the draft omits the recovery URL rather than giving customers a localhost link. Lookup, capture and recovery require the running Node server; sync failures retry while the page remains open. Browser termination before a save completes can prevent capture.

Data is stored in local `store.json` under `customerCarts`, or MongoDB's `customerCarts` collection. Customer records hold the reminder opt-in flag and its update timestamp. JSON backup and restore retain these records. Earlier browser-only abandoned carts cannot be reconstructed retroactively.

API:

- `GET /api/v1/customers/cart` — current account's snapshot and version.
- `PUT /api/v1/customers/cart` — items, expected version and the expected signed-in account ID.
- `PUT /api/v1/customers/cart-reminders` — the customer's own reminder preference.
- `GET /api/v1/admin/abandoned-carts?delayMinutes=60` — admin queue.
- `GET /api/v1/admin/abandoned-carts/:id/draft` — revalidate, then redirect to a WhatsApp draft.
- `PUT /api/v1/admin/abandoned-carts/:id` — record Followed up or Dismissed with expected version.
- `PUT /api/v1/admin/abandoned-carts/:id/opt-out` — record an explicitly requested customer opt-out.

Restart the existing OMart server and refresh the browser after installing this change. Future automatic messaging requires a WhatsApp Business API provider and approved message setup; the current workflow is intentionally manual as requested.
