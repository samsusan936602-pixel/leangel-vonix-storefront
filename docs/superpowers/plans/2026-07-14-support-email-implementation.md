# Support Email System Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Deliver a production contact form that sends complete support requests from `support@langorace.com` to Gmail, sends customer acknowledgements through Brevo, and routes direct inbound support mail through Cloudflare.

**Architecture:** A focused Next.js route validates submissions, verifies Turnstile, rate-limits by IP, and calls a server-only Brevo mail adapter. Cloudflare owns inbound forwarding and DNS authentication; Brevo owns outbound transactional delivery and Gmail SMTP relay.

**Tech Stack:** Next.js 15 App Router, React 19, TypeScript, Node test runner, Cloudflare Email Routing/Turnstile/DNS, Brevo Transactional Email API, Ubuntu systemd/Nginx.

---

### Task 1: Contact request contract and validation

**Files:**
- Create: `src/lib/contact-contract.ts`
- Create: `scripts/tests/contact-contract.test.mjs`
- Modify: `package.json`

- [ ] **Step 1: Add failing contract tests**

Test exported topic values, conditional order-number requirements, normalization, maximum lengths, email validation, honeypot rejection, and minimum fill time. Use the repository's TypeScript transpilation helper pattern so Node can load the module.

```js
test("order topics require an order number", () => {
  const result = validateContactRequest(validInput({ topic: "returns", orderNumber: "" }));
  assert.equal(result.ok, false);
  assert.equal(result.fieldErrors.orderNumber, "Order number is required for this topic.");
});

test("valid requests are normalized", () => {
  const result = validateContactRequest(validInput({ name: "  Jenny  ", message: "  Help me  " }));
  assert.equal(result.ok, true);
  assert.equal(result.data.name, "Jenny");
  assert.equal(result.data.message, "Help me");
});
```

- [ ] **Step 2: Run the tests and verify failure**

Run: `node --test scripts/tests/contact-contract.test.mjs`

Expected: FAIL because `src/lib/contact-contract.ts` does not exist.

- [ ] **Step 3: Implement the contract**

Define these public interfaces and fixed values:

```ts
export const contactTopics = ["order", "returns", "warranty", "privacy", "accessibility", "other"] as const;
export type ContactTopic = (typeof contactTopics)[number];
export type ContactRequest = {
  name: string;
  email: string;
  topic: ContactTopic;
  orderNumber: string;
  message: string;
  turnstileToken: string;
  website: string;
  startedAt: number;
};
export type ValidContactRequest = Omit<ContactRequest, "website" | "startedAt">;
export function validateContactRequest(input: unknown, now = Date.now()): ValidationResult;
```

Use limits: name 2–100, email 254, order number 3–64, message 10–5000, Turnstile token 2048. Require order number for `order`, `returns`, and `warranty`; reject non-empty `website`; reject submissions completed in under two seconds; strip outer whitespace and control characters from single-line values.

- [ ] **Step 4: Run contract tests and typecheck**

Run: `node --test scripts/tests/contact-contract.test.mjs && npm run typecheck`

Expected: all contact contract tests PASS and TypeScript exits 0.

- [ ] **Step 5: Commit**

```bash
git add src/lib/contact-contract.ts scripts/tests/contact-contract.test.mjs package.json
git commit -m "feat: validate support contact requests"
```

### Task 2: Server-only Brevo mail adapter

**Files:**
- Create: `src/lib/support-mail.ts`
- Create: `scripts/tests/support-mail.test.mjs`

- [ ] **Step 1: Add failing mail adapter tests**

Inject `fetch` and assert that the internal notification is sent first, uses `support@langorace.com`, targets Gmail, sets customer `replyTo`, contains the complete message, and that the acknowledgement excludes the complete message.

```js
assert.equal(calls[0].body.sender.email, "support@langorace.com");
assert.equal(calls[0].body.to[0].email, "jennymazak12@gmail.com");
assert.equal(calls[0].body.replyTo.email, request.email);
assert.match(calls[0].body.textContent, request.message);
assert.doesNotMatch(calls[1].body.textContent, new RegExp(request.message));
```

Cover internal-send failure, acknowledgement-only failure, HTTP timeout, non-JSON provider errors, and request ID format.

- [ ] **Step 2: Run the tests and verify failure**

Run: `node --test scripts/tests/support-mail.test.mjs`

Expected: FAIL because the mail adapter is missing.

- [ ] **Step 3: Implement the adapter**

Expose one function and one result type:

```ts
export type SupportDeliveryResult = {
  requestId: string;
  notificationMessageId: string;
  acknowledgementMessageId?: string;
  acknowledgementDelivered: boolean;
};

export async function deliverSupportRequest(
  request: ValidContactRequest,
  deps?: { fetch?: typeof fetch; now?: Date }
): Promise<SupportDeliveryResult>;
```

Read `BREVO_API_KEY`, `SUPPORT_FROM_EMAIL`, `SUPPORT_FROM_NAME`, and `SUPPORT_INBOX_EMAIL` only inside the server module. Call `POST https://api.brevo.com/v3/smtp/email` with a 10-second abort timeout. Generate `LR-YYYYMMDD-XXXXXXXX` using `crypto.randomBytes(4)`. HTML-escape all customer values and include a plain-text alternative. Log only request ID, topic, provider message IDs, and status.

- [ ] **Step 4: Run adapter tests and typecheck**

Run: `node --test scripts/tests/support-mail.test.mjs && npm run typecheck`

Expected: PASS with no secret or message text written to test output.

- [ ] **Step 5: Commit**

```bash
git add src/lib/support-mail.ts scripts/tests/support-mail.test.mjs
git commit -m "feat: send support mail through Brevo"
```

### Task 3: Turnstile, rate limiting, and contact API

**Files:**
- Create: `src/lib/contact-security.ts`
- Create: `src/app/api/contact/route.ts`
- Create: `scripts/tests/contact-api.test.mjs`

- [ ] **Step 1: Add failing security/API tests**

Cover missing/invalid Turnstile, malformed body, honeypot, too-fast submission, sixth request within ten minutes, forwarded IP parsing, successful delivery, internal Brevo failure, and acknowledgement-only failure.

```js
assert.equal((await POST(requestWith({ turnstileToken: "" }))).status, 400);
assert.equal((await POST(validRequest())).status, 201);
assert.deepEqual(await response.json(), { ok: true, requestId: "LR-20260714-A1B2C3D4" });
```

- [ ] **Step 2: Run the tests and verify failure**

Run: `node --test scripts/tests/contact-api.test.mjs`

Expected: FAIL because the API and security modules are missing.

- [ ] **Step 3: Implement security helpers**

`verifyTurnstile(token, remoteIp, fetchImpl)` posts to Cloudflare's siteverify endpoint using `TURNSTILE_SECRET_KEY`. `checkContactRateLimit(ip, now)` maintains an in-memory map of timestamps, permits five requests per ten minutes, prunes expired entries, and caps the map at 10,000 IPs. Extract the first valid address from `cf-connecting-ip` and then `x-forwarded-for`; otherwise use `unknown`.

- [ ] **Step 4: Implement `POST /api/contact`**

Return only these client shapes:

```ts
type ContactApiResponse =
  | { ok: true; requestId: string; acknowledgementDelivered: boolean }
  | { ok: false; code: "INVALID" | "BOT_CHECK" | "RATE_LIMITED" | "DELIVERY_FAILED"; fieldErrors?: Record<string, string> };
```

Use statuses 201, 400, 403, 429, and 502 respectively. Set `Cache-Control: no-store`. Do not call Brevo until validation, honeypot, timing, rate limit, and Turnstile all pass.

- [ ] **Step 5: Run API tests, full unit tests, and typecheck**

Run: `npm test && npm run typecheck`

Expected: all tests PASS.

- [ ] **Step 6: Commit**

```bash
git add src/lib/contact-security.ts src/app/api/contact/route.ts scripts/tests/contact-api.test.mjs
git commit -m "feat: protect support contact endpoint"
```

### Task 4: Live contact form and policy disclosures

**Files:**
- Create: `src/components/ContactForm.tsx`
- Modify: `src/app/contact/page.tsx`
- Modify: `src/lib/policies.ts`
- Modify: `src/app/globals.css`
- Modify: `scripts/tests/storefront-requirements.test.mjs`

- [ ] **Step 1: Add failing storefront tests**

Require `support@langorace.com`, the live `ContactForm`, all fixed topics, Turnstile script/widget usage, success/request-ID state, and Brevo/Cloudflare privacy disclosures. Reject the old sentence saying the page does not send email.

- [ ] **Step 2: Run storefront tests and verify failure**

Run: `node --test scripts/tests/storefront-requirements.test.mjs`

Expected: FAIL on missing live form and support disclosures.

- [ ] **Step 3: Implement `ContactForm`**

Render accessible labels for name, email, topic, conditional order number, and message; include hidden `website` and `startedAt`; load Turnstile explicitly using `NEXT_PUBLIC_TURNSTILE_SITE_KEY`; disable submit while pending. Show field errors, a retryable delivery error, rate-limit message, and success text containing the request ID. Reset the form and Turnstile only after a 201 response.

- [ ] **Step 4: Update contact and policy content**

Publish a clickable `mailto:support@langorace.com`. Replace the preview boundary with actual response expectations. Update shipping, returns, warranty, privacy, accessibility, and legal sections to direct users to the support address. In privacy, name Cloudflare as inbound routing/anti-abuse provider and Brevo as transactional email provider, state that messages are retained in the support Gmail account for support/legal needs, and avoid promising a fixed deletion period until an operational retention policy exists.

- [ ] **Step 5: Style and test the form**

Add responsive form layout, visible focus, disabled/pending state, error summary, success panel, and Turnstile spacing without changing unrelated storefront styling.

Run: `npm test && npm run typecheck && npm run build`

Expected: all commands exit 0.

- [ ] **Step 6: Commit**

```bash
git add src/components/ContactForm.tsx src/app/contact/page.tsx src/lib/policies.ts src/app/globals.css scripts/tests/storefront-requirements.test.mjs
git commit -m "feat: launch customer support contact form"
```

### Task 5: Configure Cloudflare and Brevo

**External systems:** Cloudflare zone `langorace.com`, Brevo account authorized by the owner.

- [ ] **Step 1: Snapshot existing DNS and mail settings**

Save a redacted operational snapshot outside git containing DNS record IDs/types/names/values, Email Routing state/rules, Brevo domain state, and sender state. Never save API tokens or SMTP credentials.

- [ ] **Step 2: Create and authenticate the Brevo domain**

Add `langorace.com` through Brevo's domains API, read the returned DNS requirements, and add exactly those DKIM/domain-authentication records through Cloudflare. Poll Brevo until domain authentication is true. Do not proxy mail-related DNS records.

- [ ] **Step 3: Enable Cloudflare Email Routing**

Enable Email Routing, accept its required MX records, create destination `jennymazak12@gmail.com`, and handle the destination verification email with the owner if Cloudflare requires approval. Create one enabled exact-address rule matching `support@langorace.com` and forwarding to Gmail. Keep the catch-all drop rule disabled or lowest priority.

- [ ] **Step 4: Reconcile SPF and publish DMARC**

Ensure the root has one SPF record authorizing both services:

```txt
v=spf1 include:_spf.mx.cloudflare.net include:spf.brevo.com ~all
```

Publish `_dmarc.langorace.com` initially as:

```txt
v=DMARC1; p=none; adkim=r; aspf=r; pct=100
```

Do not overwrite unrelated TXT records. If Brevo returns a different current SPF include, use Brevo's returned value while preserving Cloudflare's include in the same record.

- [ ] **Step 5: Create the Brevo sender and Turnstile widget**

Create `LEANGEL VONIX Support <support@langorace.com>` after domain authentication. Create a managed Turnstile widget restricted to `langorace.com` and `www.langorace.com`; record site and secret keys only in the deployment secret handoff.

- [ ] **Step 6: Verify provider state**

Expected: Email Routing enabled, exact support rule enabled, destination verified, Brevo domain authenticated, sender active, one SPF record, DKIM resolvable, DMARC resolvable, Turnstile widget active.

### Task 6: Deploy application and secrets to EC2

**Files/systems:** local build artifact, `/var/www/langorace`, `/etc/langorace.env`, `/etc/systemd/system/langorace.service`.

- [ ] **Step 1: Prepare production environment file**

Create root-owned `/etc/langorace.env` with mode 600. Populate `BREVO_API_KEY` from the authorized Brevo account, `TURNSTILE_SECRET_KEY` and `NEXT_PUBLIC_TURNSTILE_SITE_KEY` from the newly created widget, and set the fixed values `SUPPORT_FROM_EMAIL=support@langorace.com`, `SUPPORT_FROM_NAME=LEANGEL VONIX Support`, and `SUPPORT_INBOX_EMAIL=jennymazak12@gmail.com`. Do not print the generated values in command output.

Do not create a repository `.env` file. Add `EnvironmentFile=/etc/langorace.env` to the systemd service.

- [ ] **Step 2: Build locally and upload only required project files**

Run: `npm ci && npm test && npm run typecheck && npm run build`

Expected: all checks pass before upload. Archive without `.git`, `.next`, `node_modules`, output screenshots, local environment files, or deployment credentials; upload to a timestamped release directory.

- [ ] **Step 3: Build release on the server and switch atomically**

Run `npm ci && npm run build` in the timestamped directory, switch `/var/www/langorace` symlink only after success, restart `langorace`, and retain the previous release for rollback. Confirm systemd is active and `curl http://127.0.0.1:3000/contact` returns 200.

- [ ] **Step 4: Verify public application**

Confirm `https://langorace.com/contact`, `https://www.langorace.com/contact`, `/api/contact` no-store behavior, HTTPS redirect, and that secrets do not appear in page source or `.next/static` files.

### Task 7: End-to-end delivery and owner handoff

- [ ] **Step 1: Test direct inbound routing**

Send from an external non-Gmail address to `support@langorace.com`; verify it arrives at Gmail with intact sender and reply behavior.

- [ ] **Step 2: Test website submission**

Submit a unique test message. Verify Gmail receives the complete message and request ID; verify the customer mailbox receives a separate acknowledgement; reply from Gmail and confirm the default reply target is the customer.

- [ ] **Step 3: Test failure and abuse scenarios**

Verify invalid fields return 400, missing/failed Turnstile returns 403, six rapid submissions return 429, and simulated Brevo failure returns 502 without a false acknowledgement. Confirm no customer body appears in application logs.

- [ ] **Step 4: Complete Gmail SMTP handoff**

In Gmail, add `support@langorace.com` under **Send mail as**, use `smtp-relay.brevo.com`, port 587, STARTTLS, the Brevo SMTP username, and a newly generated SMTP key. Complete the verification email delivered through Cloudflare. Send a Gmail reply and verify SPF/DKIM/DMARC pass in message headers.

- [ ] **Step 5: Rotate exposed credentials**

Revoke the Brevo API key and Cloudflare token pasted into chat, create least-privilege replacements, update `/etc/langorace.env` and any deployment operator secret store, restart the service, and rerun one form submission plus DNS/provider read checks.

- [ ] **Step 6: Final verification and commit**

Run locally: `npm test && npm run typecheck && npm run build`.

Expected: all pass. Confirm production HTTP 200, successful Gmail notification, customer acknowledgement, direct inbound forwarding, and authenticated Gmail reply.

```bash
git status --short
git log --oneline -8
```

Expected: only intentionally untracked pre-existing workspace files remain; implementation commits are present.
