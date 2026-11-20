# Customer accounts and main-page access

The main page and React storefront have **Login / Sign up** and a **Partner Console**. Use the Node-served site at http://localhost:3000/ or http://localhost:3000/store/. VS Code Live Server on port 5500 does not host the account API or built React routes.

## Use it

1. Run `npm run build`, then restart the backend with `npm start`.
2. Choose Login / Sign up, then Create an account. Supply a name, email, mobile number and password of 12–128 characters. New registrations receive a six-digit email verification code. Verify the code, then log in. SMTP must be configured before new registrations are accepted.
3. My account shows orders placed while signed in, first-order offer eligibility and only the business desks already linked to that account. Earlier guest orders remain available with their private tracking keys.
4. Choose Wholesale partner / dealer or Vendor & labs in the Partner Console to open assigned access. Public stakeholder screens no longer offer Apply to partner, application forms or business-role choices during customer sign-up. Contact OMart for business access; use the assigned stakeholder email and password.
5. Admin reviews applications under `/store/?admin=1` → Partners. Pending, declined or suspended applications cannot submit requests. Approved and credential-verified wholesalers submit volume-priced purchase orders; approved vendors/labs submit supply proposals and certificate references. Refresh the desk after a review.
6. Customer email/password login opens linked role-specific desks. Private-key partner login has been removed. Older unlinked applications require staff to assign a customer account; matching email alone never transfers business access.

Older welcome-offer sign-ups existed only in browser storage and did not create passwords. Those users must create a password account, preferably with the same email. Browser records alone never authenticate a user.

## Storage and sessions

Passwords use a random salt and Node scrypt; only hashes are stored. Customer sessions use HTTP-only, SameSite=Strict cookies with an eight-hour expiry and Secure in production. Login rotates the current customer session and clears the obsolete partner cookie. Logout revokes the customer session. Old partner cookies are ignored. Sessions are held in memory, so a backend restart requires login again.

Local storage mode uses snapshot version 3 in `data/store.json`, including customers. Versions 1 and 2 still load. MongoDB uses a `customers` collection with unique email and ID indexes. Business links and order ownership come from the server session, never caller-provided IDs or roles. Backups contain personal information and password hashes and must remain private.

Guest checkout remains available. The 5% welcome offer now requires an authenticated customer with no non-cancelled account or delivery-phone orders. Account history contains only orders explicitly created under that account; entering an existing customer's email/phone never claims their orders.

Mobile verification, password reset, account recovery, certificate uploads and automatic certificate verification are not implemented. Administrator access continues to use the separate admin password. No payment integration has been added; wholesale quotes remain manual.

## API

All routes also work without `/v1`:

- `POST /api/v1/customers/register` — name, email, phone, password.
- `POST /api/v1/customers/login` — email, password.
- `POST /api/v1/customers/logout`.
- `GET /api/v1/customers/session` — public profile, offer eligibility, linked role statuses.
- `GET /api/v1/customers/orders` — latest 100 account-owned order summaries.
- Partner session/request endpoints accept `?role=wholesaler` or `?role=supplier`; status is rechecked on every protected submission.

Build, contract, isolated API and server-rendered form checks cover these features. Interactive browser review and production deployment remain pending.

## Stakeholder groups

Business access has exactly two roles: **Wholesale / Dealer** (`wholesaler`) and **Vendor / Labs** (`supplier`). Each group has one shared demo login in `.local/stakeholder-access.json`; customer and admin remain separate. The former standalone dealer and lab demo accounts are disabled, with records preserved. Their business records are suspended. Wholesale and vendor demo accounts retain their passwords and serve the combined groups.

Wholesale rules and dealer qualification: [Wholesale engine](wholesale-engine.md).

## Demo login after a storage fallback

If development falls back from MongoDB to local storage, the local store may not yet contain the demo accounts. The saved credential file is not an account database. Run `node scripts/provision-stakeholders.mjs --role wholesaler` to provision and verify only the Wholesale / Dealer demo login in the active store, using its existing saved password. The script also accepts `--role supplier` or `--role customer`; omitting the option checks all three demo groups.

The script registers only a missing account. If an account already exists but rejects the saved password, it stops without changing that password or reactivating a disabled account. Previous customer/partner references are retained in the credential file's identity history when switching stores. It does not migrate MongoDB orders, dealer qualification, supplier accreditation or other business records into the local store.
