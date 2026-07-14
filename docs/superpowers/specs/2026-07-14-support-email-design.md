# Support Email System Design

## Goal

Make `support@langorace.com` the single public support address. Cloudflare Email Routing forwards inbound mail to `jennymazak12@gmail.com`; the website and Gmail send outbound support mail through Brevo.

## Architecture

- Cloudflare Email Routing forwards `support@langorace.com` to `jennymazak12@gmail.com`.
- The website contact form posts to a server-only Next.js endpoint.
- The endpoint validates Cloudflare Turnstile, applies abuse controls, and sends transactional mail through the Brevo API.
- Internal notifications are sent from `LEANGEL VONIX Support <support@langorace.com>` to Gmail with the customer's address in `Reply-To` and the customer's complete message body.
- Customer acknowledgements are sent from `support@langorace.com` and contain the request ID, topic, and reply instructions without echoing sensitive message content.
- Gmail is later configured by the owner to send as `support@langorace.com` through Brevo SMTP relay.

## Contact Form

The form collects name, email, topic, optional/conditional order number, and message. Topics are fixed to order support, returns/refunds, warranty, privacy, accessibility, and other. Order number is required for order, return, and warranty topics. Image uploads are excluded from v1; customers can reply to the acknowledgement with photos.

Each accepted request receives an ID in the form `LR-YYYYMMDD-XXXXXXXX`. The server sends the Gmail notification first and then the acknowledgement. If the Gmail notification fails, the request fails and no acknowledgement is sent. If only the acknowledgement fails, the request remains successful because support received it.

## Security and Privacy

- Validate all fields server-side and reject header injection, oversized values, invalid email, malformed topics, and malformed order numbers.
- Verify Turnstile server-side, use a honeypot and minimum-fill-time check, and limit one IP to five submissions per ten minutes.
- Keep Brevo, Turnstile, and recipient credentials in server environment variables only.
- Do not persist customer message bodies outside email. Operational logs contain request ID, topic, timestamps, provider message IDs, and delivery status, but not message text, secrets, Turnstile tokens, or full email addresses.
- Return generic client errors while retaining actionable server logs.

## DNS and Authentication

- Enable Cloudflare Email Routing and create the `support@langorace.com` forwarding rule.
- Add Brevo domain authentication records for `langorace.com`.
- Maintain exactly one SPF TXT record that authorizes both Cloudflare forwarding and Brevo sending.
- Enable Brevo DKIM and publish DMARC initially with monitoring policy `p=none`; move to enforcement only after successful delivery checks.
- Register `LEANGEL VONIX Support <support@langorace.com>` as the active Brevo sender.

## Website and Policy Updates

- Replace the preview-only contact UI with the live form and clear pending, success, validation, rate-limit, and provider-failure states.
- Publish `support@langorace.com` in the contact page and relevant shipping, returns, warranty, privacy, accessibility, and legal policies.
- Remove claims that the contact page does not send email; keep unrelated checkout/account preview boundaries intact.
- Update the privacy policy to disclose Brevo and Cloudflare as email delivery/routing providers and describe support-message retention in Gmail.

## Verification

- Confirm Cloudflare routing forwards direct mail from an external address to Gmail.
- Confirm SPF, DKIM, and DMARC DNS records resolve without duplicate SPF records.
- Confirm the form sends a complete internal notification to Gmail and a separate acknowledgement to the customer.
- Confirm Gmail notification replies target the customer.
- Confirm Turnstile failure, invalid fields, honeypot activation, rate limits, Brevo failure, and partial acknowledgement failure behave as designed.
- Confirm secrets are absent from client bundles, repository files, process output, and public responses.

## Owner Handoff

The owner completes Gmail's **Send mail as** verification using Brevo SMTP relay credentials. The verification message arrives through the Cloudflare forwarding route. The exposed Brevo API key and Cloudflare token are rotated after setup and the replacement values are installed on the server.
