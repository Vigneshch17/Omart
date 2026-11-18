# Vendor login and product workspace

Open `/vendor.html` or choose **Partner Console → Vendor login** on either homepage. This opens the supplier-role login separately from customer and Wholesale / Dealer login. Existing assigned vendor email/password credentials are used; customer sign-up does not grant vendor access.

After signing in, the vendor can create and edit entries under **Products, media & documents**. Entries contain product name, category, pack/unit, description, manufacturing process, ingredients, origin and licence reference. Vendors can upload, preview, replace or detach:

| Attachment | Formats | Per-file limit | Per-product limit |
| --- | --- | --- | --- |
| Photos | JPEG, PNG, WebP | 5 MB | 6 |
| Videos | MP4, WebM | 50 MB | 2 |
| Licences / documents | PDF, JPEG, PNG, WebP | 10 MB | 5 |

Saving creates a **Pending review** entry. Admins see **Vendor products & uploads** in `admin.html`, the admin inventory view of `index.html`, and the React admin panel. They can approve or request changes with feedback. Any vendor update resets the product's status to Pending review. Existing facility accreditation, technical proposals and supply contracts retain their separate workflows. Reviewing a product does not automatically publish it, change retail inventory or verify a licence's authenticity.

Each vendor can see and modify only its own entries and attachments. Uploads live under `OMART_DATA_DIR/vendor-assets/` (default `data/vendor-assets/`), outside public static media. Authenticated file URLs check current vendor ownership or an admin session on every request. Suspended/declined vendor access is blocked. PDFs and document images download as attachments; images are decoded, resized and stripped of embedded metadata; videos support authenticated range playback. Uploads are size-limited, type-checked and rate-limited. These checks are not an antivirus service or document certification.

The local JSON store or MongoDB retains `vendorProducts` and `vendorAssets` records. Product updates and admin reviews require a current version to prevent lost edits. Creating an entry uses a request key so retrying the same save does not create duplicate products. Owner IDs, review decisions and company identity come from the server and cannot be supplied by the vendor. The UI lists the 200 most recently updated entries.

Back up the private `vendor-assets` directory as well as JSON/database records. JSON backup/restore retains attachment metadata and product entries, not binary files. Unattached uploads are retained privately; removing an attachment does not delete its stored file.

API routes (also available under `/api/v1`):

- `GET` / `POST /api/partners/supplier/products`
- `PUT /api/partners/supplier/products/:id`
- `POST /api/partners/supplier/assets?kind=photo|video|document` — raw file body with its media content type and optional encoded `X-File-Name`.
- `GET` / `HEAD /api/vendor-assets/:id` — vendor owner or admin only.
- `GET /api/admin/vendor-products`
- `PUT /api/admin/vendor-products/:id/review`

Restart the existing OMart Node server after installing this update, then refresh the browser. No extra background server is required.
