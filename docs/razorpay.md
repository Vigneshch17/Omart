# Razorpay setup

The server uses Razorpay Orders and Standard Checkout. Amounts come from saved, server-priced O’Mart orders, in INR paise. Customer sign-in is required to start or verify a payment. Existing manual UPI checkout remains available when Razorpay is not configured.

## Render environment

Set these on the O’Mart web service, then redeploy:

```
OMART_RAZORPAY_KEY_ID=your_test_key_id
OMART_RAZORPAY_KEY_SECRET=your_test_key_secret
OMART_RAZORPAY_WEBHOOK_SECRET=your_random_webhook_secret
```

Do not prefix secrets with VITE_, put them in frontend files, or commit them. The public key ID is returned by the backend when checkout starts. VITE_DEMO_MODE=true disables the gateway.

## Dashboard configuration

1. Stay in Test Mode and configure automatic capture in Razorpay payment capture settings.
2. Add a webhook URL: `https://omart.onrender.com/api/v1/payments/razorpay/webhook`.
3. Enter the same webhook secret as the Render variable. This is a separate secret you choose, not the API key secret.
4. Subscribe to `payment.captured` and `order.paid`.
5. Place a test order using an in-stock product and a normal customer account. Click Pay / check payment status on the saved order.
6. Test success, failure, cancellation, closing the page after payment, and duplicate webhook delivery. Order tracking offers payment recovery for Awaiting payment orders; sign in to the purchasing account to use it.
7. Verify the payment status and reference in the admin order view. No real payment is collected using test keys.

Only captured, matching-amount INR payments are marked Paid. A checkout signature alone is insufficient; the server fetches payment details. Webhook signatures are verified against raw request bytes and payment details are fetched again. Duplicate confirmations are safe, and a failed attempt cannot downgrade a paid order.

Unpaid orders reserve stock under the existing order workflow. Admin must cancel abandoned unpaid orders to release it; automatic expiration is not implemented. Product totals exclude delivery charges, which are confirmed separately. Refunds remain a Razorpay Dashboard operation and must be reconciled manually in O’Mart. A captured payment on a cancelled order is flagged paymentNeedsReview for manual refund/reconciliation; it does not reopen fulfillment.

After account activation and website approval, switch to live keys and configure a matching Live Mode webhook. Test and live settings are separate. Deployment and real gateway testing have not been performed by the code change alone.
