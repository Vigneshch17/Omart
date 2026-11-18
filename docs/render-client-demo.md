# Free temporary client demo on Render

Create a Node Web Service from the private OMart GitHub repository. Use the Free instance for this disposable demonstration. No persistent disk or MongoDB connection is used. Data and uploads can reset after service restarts or redeploys.

Settings:

| Field | Value |
| --- | --- |
| Branch | main |
| Language / runtime | Node |
| Root directory | Leave empty |
| Build command | npm ci --include=dev && npm run build |
| Start command | node scripts/start-render-demo.mjs |
| Instance type | Free |
| Health check path | /api/v1/health/ready |

Set these environment variables in Render before deployment:

| Key | Value |
| --- | --- |
| NODE_VERSION | 24 |
| VITE_DEMO_MODE | true |
| OMART_ADMIN_PASSWORD | Choose a private 12–128 character admin password |
| OMART_DEMO_PASSWORD | Choose a private 12–128 character password for the three demo customer accounts |

The launcher obtains the HTTPS origin from Render, creates a fresh sample catalog on an empty store, and provisions the demonstration accounts. Credentials are not committed or printed in deployment logs. Do not upload your local .env or real customer/order data.

| Role | Sign-in |
| --- | --- |
| Admin | /store/?admin=1 — use OMART_ADMIN_PASSWORD; no username |
| Customer | customer.demo@omart.test — use OMART_DEMO_PASSWORD |
| Wholesale / Dealer | wholesale.demo@omart.test — use OMART_DEMO_PASSWORD |
| Vendor / Labs | vendor.demo@omart.test — use OMART_DEMO_PASSWORD |

Customer accounts sign in through the normal Login page. Wholesale/vendor roles have approved account access; business qualification, facility accreditation, purchase-order release and product approval still use the normal admin review flows. All records are demonstration data. VITE_DEMO_MODE removes the payment QR and UPI app links; rebuild if changing it.

Wait for “Client demo ready” in the logs, then open Render's actual HTTPS service URL. Free services can take time to wake after inactivity. This setup is for a client demonstration, not a durable live store. Keep real payments disabled.

Reference: https://render.com/docs/deploy-node-express-app
