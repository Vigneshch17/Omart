# Staff dashboards

The master admin suite and its existing password remain unchanged.

| Role | Login page | Password setting |
| --- | --- | --- |
| Delivery Manager | `/store/?staff=delivery` | `OMART_DELIVERY_PASSWORD` |
| Media manager | `/store/?staff=media` | `OMART_MEDIA_PASSWORD` |

Set two distinct passwords of at least 12 characters in `.env`, different from `OMART_ADMIN_PASSWORD`, and restart `npm start`. Missing credentials disable that role's login. Passwords are never bundled into the frontend. Local setup credentials are recorded in `.local/staff-logins.txt`, which is excluded from Git. For hosting, configure these environment variables in the host's secret settings.

Staff sessions expire after eight hours and use a separate HttpOnly cookie from the master admin. Signing into another staff role replaces the previous staff session in that browser. Separate browser profiles can be used simultaneously. Staff credentials do not authorize any master admin endpoint.

Delivery staff can search/filter the 200 most recent orders, see delivery details and status history, and advance Pending → Processing → Shipped → Delivered. They cannot cancel orders or change payment status. Existing transition rules and version checks prevent stale writes. Master order controls remain available unchanged.

Media staff can search products, preview, upload, replace or unlink images and videos. Images accept JPEG/PNG/WebP up to 10 MB and are decoded, resized and saved as WebP; videos use the existing validated MP4/WebM uploader with a 50 MB limit. Only imageUrl/videoUrl may change. Prices, stock and all other catalog fields are preserved server-side. Catalog revision checks reject stale edits; reload the page to discard a conflicting draft and edit again. Uploaded files publish only after saving media. Unlinking media retains the underlying file. Both dashboards refresh every 15 seconds while visible.

Run `npm run build` after frontend edits. Run `node --test tests/staff.test.mjs tests/admin.test.mjs` to verify permission and data integrity rules.

Media Manager also has abandoned cart WhatsApp follow-up access: view saved carts, open eligible WhatsApp drafts, record follow-ups, dismiss carts, and record requested opt-outs. Existing eligibility, consent and version checks apply. Messages are sent manually in WhatsApp. Delivery Manager has no cart follow-up access.

Master Admin Suite → Sub admin passwords lets only a signed-in master admin change Delivery Manager or Media Manager passwords. Enter and confirm 12–128 characters, different from the master password and the other role. Passwords are stored as salted scrypt hashes in MongoDB or staff-credentials.json in the configured local data directory, and override that role's initial environment password. Existing sessions for the changed role are invalidated. Restart the server after installing this update, then rebuild/refresh the dashboard. Staff dashboards have no password-change permission. Include the local credential file in secure backups when using local storage.
