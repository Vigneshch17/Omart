# Customer workflow QA — 4–5 December 2026

Follow-up to `qa-workflow-run-2026-12-04.md` and the user-supplied QA handbook. Target: https://omart.onrender.com, previously designated staging. Customer: vigneshcheripally977@gmail.com. This is partial workflow evidence, not a full handbook pass or release approval. Exact deployed commit remains unverified.

## Customer account and shopping

- Email-code sign-in succeeded with an owner-provided code. Account name and existing order history appeared; no business role was displayed.
- Linked QA product variants switched correctly between 500 g and 1 kg, with distinct SKU, price and available stock.
- Added the labelled QA 500 g pack. Cart changed from 1 × ₹90 to 2 × ₹90 = ₹180, then back to ₹90. Quantity decrement was disabled at one.
- Checkout required-field submission focused the missing street address. PIN 502032 filled Medak district and Telangana state; the UI requested review of that result. This verifies lookup behaviour, not current postal district correctness.
- Created only the labelled QA order **OM-ORD-0573CFC70681**, one 500 g QA pack, total ₹90. Delivery address and notes explicitly said QA TEST ONLY / DO NOT FULFIL. No real dispatch was requested.
- The account already had earlier orders, so no first-order welcome discount appeared. This was observed, not a complete eligibility matrix test.
- Creation cleared the submitted cart and reduced the QA SKU stock from 20 to 19. Existing customer orders were not changed.

## Razorpay sandbox

- Checkout visibly displayed Test Mode, and the provider's mock-bank URL used a test key. No real-money payment was made.
- Closing checkout returned a retry message for the same order.
- Mock bank Failure produced a visible declined-payment message and O’Mart's same-order retry guidance. Order remained Awaiting payment.
- Retried through the mock bank Success option. Razorpay's callback page returned `BAD_REQUEST_ERROR` / `Too many requests`. Checkout stayed processing; admin API still reported Awaiting payment and no payment reference. **Successful capture and webhook completion are blocked by this provider response**, not counted as a pass.
- No payment status was manually changed to Paid. Do not simulate delivery of this unpaid order to bypass the review gate.

## Tracking and cancellation

- Browser-saved receipt prefilled the order ID and private tracking key; valid tracking showed the pending QA order and payment retry option.
- An incorrect tracking key returned Order not found without exposing details.
- Admin API cancellation was scoped to the exact QA order, matching product, pending/unpaid status and QA-only notes, with expected version 1. Returned 200; order became Cancelled, version 2, and QA stock returned to 20.
- On 5 December, reloading tracking from its browser-saved receipt displayed This request was cancelled. No payment retry control was shown for the cancelled order. Payment label remains Awaiting payment; this may be confusing and needs UX review, although fulfillment status is correctly cancelled.
- Evidence file: `../tmp/qa-2026-12-04-customer.json`. Its `sameRequestOrders: 0` value is **not evidence of duplicate suppression**: the admin projection omits request keys. No duplicate-submission pass is claimed from that field.
- Review UI was unavailable before delivery, as expected. Review submission/photos and delivered-product rating updates were not tested on live data.

## Continuation prerequisites

The prior customer session was no longer valid on 5 December. A new sign-in code was requested to continue account-history checks and a new controlled sandbox success attempt. Do not retry payment against the cancelled order.

Remaining: successful sandbox capture/webhook verification, fulfilment transitions on a paid QA order, review/photo submission, customer cross-account API isolation, actual device coverage and complete handbook regression. No application code was changed or deployed during the customer run.

## Continuation — successful sandbox payment and delivery

The first renewed code was rejected with the standard incorrect/expired/used message. A replacement code successfully signed into the existing customer account. The account history showed the earlier QA order as Cancelled.

A fresh clearly marked QA-only order, **OM-ORD-7DDF3872DFFE**, was created for one 500 g pack at ₹90. No existing order was reopened. Razorpay again displayed Test Mode. A mock-bank Success attempt completed and O’Mart displayed **Payment confirmed / Your payment has been verified**. Admin API independently reported Paid with payment reference `pay_U867JJw12KjqZR`. Thus the earlier provider rate-limit blocker was resolved for this new attempt; no real money was collected. This verifies successful captured-payment reconciliation, but does not independently distinguish browser verification from webhook delivery. Provider delivery logs still need a separate webhook audit.

### Fulfilment checks

- Attempting to skip from Pending directly to Delivered returned HTTP 400.
- Normal admin API transitions Processing → Shipped → Delivered each returned HTTP 200 on this exact paid QA-only order, preserving Paid status and incrementing order versions.
- Final history was Pending, Processing, Shipped, Delivered; version 5. These are simulated QA states, with no physical dispatch.
- Customer tracking showed Delivered and Paid with the expected ₹90 total. No retry-payment button was present.
- QA SKU stock was 19, consistent with one unit reserved by the completed test order. Cancellation of the separate earlier order had restored its own unit.
- Evidence: `../tmp/qa-2026-12-05-paid-customer.json`. No passwords, session cookies or tracking keys are stored there.

### Review checks

- After delivery the previously unavailable review form became available.
- Posted an explicitly labelled review on the disposable QA product: QA TEST ONLY / automated workflow check / no physical goods received. No real product was reviewed and no fabricated product experience was claimed.
- UI showed the saved review, verified-purchase marker, and 5.0 / 5 with one review.
- Edited the rating to four stars and saved again. The result became 4.0 / 5 with **one** review, demonstrating update rather than a duplicate review.
- A label-based automation selector did not locate the rating control; native accessibility interaction worked. The control's accessible labelling merits follow-up rather than assuming this was solely an automation issue.
- Review photos were not uploaded in this run. Cross-account isolation, provider webhook delivery logs, device matrix and the remaining handbook scenarios remain outstanding.

No application fixes, commits or deployments were made during this continuation. The paid QA order, its simulated delivery history and clearly labelled QA review remain as test evidence.
