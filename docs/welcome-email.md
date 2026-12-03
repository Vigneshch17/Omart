# Automatic signup emails

New customers sign up with name, email and phone, without creating a password. They first receive an email verification code. A welcome email is queued only after the email address is verified. Duplicate registrations and logins do not queue messages. Existing accounts are not bulk emailed. The email includes the customer's name/email, store link, 5% first-order offer subject to checkout eligibility, and WhatsApp support. It never includes passwords.

Configure these server environment variables (or private `.env` locally):

## HTTPS delivery on Render Free

### Brevo

After deploying the Brevo-enabled code, configure these private Render environment values:

```dotenv
OMART_EMAIL_PROVIDER=brevo
OMART_BREVO_API_KEY=your-private-brevo-api-key
OMART_MAIL_FROM=OMart <your-verified-sender@example.com>
OMART_PUBLIC_ORIGIN=https://omart.onrender.com
```

Use the actual sender verified in Brevo, not the example address. Use an API key with permission to send transactional email, not an SMTP key. `OMART_MAIL_REPLY_TO` is optional. No SMTP settings are needed for Brevo. Never put the API key in Git, chat, or a `VITE_` variable.

This provider sends existing verification and welcome templates to `https://api.brevo.com/v3/smtp/email` with a 15-second timeout. A valid `messageId` confirms provider acceptance, not inbox delivery. Rejections and network failures do not activate pending accounts. Welcome failures retain the existing retry handling. Provider response bodies and credentials are not logged. Check Brevo's transactional logs for delivery, blocking, or sender restrictions.

Test by registering a new customer with a recipient inbox you control (a temporary inbox can be used for disposable testing), checking the verification email, activating the account, and then signing in. Keep your permanent verified address as the sender. See [Brevo transactional email API](https://developers.brevo.com/reference/send-transac-email).

### Resend

Use the Resend HTTPS API instead of SMTP on Render Free. In the private Render environment, set:

```dotenv
OMART_EMAIL_PROVIDER=resend
OMART_RESEND_API_KEY=your-private-provider-api-key
OMART_MAIL_FROM=OMart <verified-sender@your-domain.com>
OMART_PUBLIC_ORIGIN=https://omart.onrender.com
```

Use a sender authorized by your Resend account. For staging without a domain, Resend's test sender is restricted to your account's permitted test recipients; it is not a general Gmail sender. A Gmail address can receive codes, but cannot be used as an arbitrary verified sender domain. Enter keys only in Render, never in chat or a `VITE_` variable. Restart after setting them and test delivery to an inbox you control. No credentials are bundled or configured by these code changes.

Requests have a 15-second timeout. The same message uses a deterministic hashed idempotency key, so retries within the provider's idempotency window reuse the delivery request. Provider rejection leaves verification pending and never activates an account automatically. See [Resend email API](https://resend.com/docs/api-reference/emails/send-email).

## SMTP delivery on hosts that support it

The default `OMART_EMAIL_PROVIDER=smtp` preserves existing SMTP configuration:

```dotenv
OMART_SMTP_HOST=smtp.your-provider.com
OMART_SMTP_PORT=587
OMART_SMTP_USER=hello@your-domain.com
OMART_SMTP_PASSWORD=your-provider-smtp-password
OMART_MAIL_FROM=OMart <hello@your-domain.com>
OMART_MAIL_REPLY_TO=hello@your-domain.com
OMART_PUBLIC_ORIGIN=https://your-store-domain.com
```

Use your provider's SMTP credentials or app password and an authorized sender address. Port 587 requires STARTTLS; port 465 uses TLS immediately. Certificate validation remains enabled. See [Nodemailer SMTP documentation](https://nodemailer.com/smtp).

Restart the server after configuring these values. No frontend rebuild is needed. Until SMTP is configured, new registrations return an unavailable message rather than creating an account that cannot verify. Partial settings fail validation at startup. Credentials stay on the server and must never be committed or exposed through VITE variables.

The saved customer record contains delivery status and retry metadata. A background worker runs on signup, server startup and every 30 seconds; failures use exponential backoff with at most five attempts. Accounts are created independently of mail delivery. SMTP acceptance does not guarantee inbox placement. Verify delivery with a signup using an inbox you control after configuring SMTP.

Queue claims use a two-minute lease to avoid concurrent sends across workers. As with SMTP generally, a crash after acceptance but before saving the result can cause a duplicate on retry. Pending email survives restarts. Failed messages stop after five attempts and emit a log without the customer's email or provider error details. No bulk resend of welcome messages is exposed.

## Email verification

New accounts have PendingVerification status and receive no customer session. Verification codes expire in 10 minutes and allow five attempts. Resends invalidate the previous code, wait at least 60 seconds, and are limited to five per hour per account, with additional IP limits. Only a keyed hash of the code is saved; the server master secret protects that hash, so rotating it invalidates outstanding codes. Successful verification activates the account and queues its welcome email. Passwordless signups also receive a customer session immediately. Legacy password-based registrations retain their previous behavior. Existing Active accounts retain their access. Verification emails are sent directly; delivery failures leave the account pending and the verification screen offers resend.

Endpoints: POST /api/v1/customers/verify-email with email and code; POST /api/v1/customers/resend-verification with email. Codes are never returned by these endpoints. A pending account with a correct password receives a verification-required response rather than a session. Render demo identities are preseeded server-side under the demo launcher; no public verification bypass exists.

## Passwordless customer login

The storefront defaults to email-code login. POST /api/v1/customers/request-login-code with email sends a code only for an Active customer, using a generic response for unknown or inactive accounts. POST /api/v1/customers/verify-login-code with email and code consumes it once and issues the existing HttpOnly customer session. Login challenges are purpose-separated from signup verification and stored as keyed hashes. They expire after ten minutes, lock after five attempts, and allow one send per minute and five per hour per account, plus endpoint IP limits. Concurrent verification uses compare-and-update conditions in MongoDB. Consumed records retain the send window to prevent bypassing resend limits.

New signup records use passwordless:true with no password hash. Existing customer passwords remain valid through the optional “Use existing password instead” path; Admin and staff authentication are unchanged. Pending signups can resume through “Finish signup verification.” No account is activated or signed in just by requesting a code. Brevo credentials and a verified sender must be configured before testing real email delivery.
