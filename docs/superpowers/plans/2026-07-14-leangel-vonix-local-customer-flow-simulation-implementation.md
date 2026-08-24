# LEANGEL VONIX Local Customer Flow Simulation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Use superpowers:test-driven-development for every behavior change, product-design:audit for the final rendered comparison, and superpowers:requesting-code-review before final verification. Steps use checkbox (- [ ]) syntax for tracking.

**Goal:** Add browser-session-only registration, login, sign-out, password recovery, and Customer Care request flows that behave like real forms without adding or claiming a real backend or external side effect.

**Architecture:** A typed LocalCustomerAdapter owns all simulated customer state and stores only versioned account/session/reset records in sessionStorage. Focused client components call the adapter asynchronously and own form state, navigation, focus, and accessible status presentation. Existing routes remain unchanged in number and compose the new components inside the approved storefront design system.

**Tech Stack:** Next.js 15 App Router, React 19, TypeScript, Web Crypto, sessionStorage, Vitest, Testing Library, Playwright, static export.

---

The workspace intentionally contains a large verified dirty tree. Do not create a worktree, stage, commit, reset, clean, push, create a pull request, deploy, publish, or call an external business service. Preserve .playwright-cli, test-results, src/data/real-catalog.json, data/scraped/license-audit.json, and public/images.

## File map

Create:

- src/lib/customer-simulation.ts — typed adapter, validation, storage records, password digest, reset challenge, care reference.
- src/lib/customer-simulation.test.ts — adapter-level RED/GREEN coverage.
- src/components/auth-form.test.tsx — account and registration route behavior.
- src/components/customer-password-reset.tsx — three-step recovery client component.
- src/components/customer-password-reset.test.tsx — recovery behavior and accessibility.
- src/components/customer-care-form.tsx — public Customer Care form and one-time success state.
- src/components/customer-care-form.test.tsx — form behavior and no-history boundary.

Modify:

- src/components/auth-form.tsx — replace the current contact-only card with login, registration, profile, and sign-out states.
- src/app/account/page.tsx — compose AuthForm in login mode.
- src/app/register/page.tsx — format the existing one-line route component while preserving AuthForm in register mode.
- src/app/forgot-password/page.tsx — compose CustomerPasswordReset.
- src/app/contact/page.tsx — preserve merchant information and add CustomerCareForm.
- src/app/globals.css — add only auth/recovery/care form styles in the existing visual system.
- src/lib/visitor-copy.test.ts — replace obsolete non-interactive assertions with truthful simulation boundaries.
- qa/production-storefront.spec.js — add a production customer-flow journey and screenshot evidence.
- design-qa.md — record approved design, screenshots, fresh gates, and non-production boundary.
- .superpowers/sdd/catalog-trust-product-discovery-review.md — refresh the independent complete-dirty-tree review after implementation.

Add screenshots:

- qa/screenshots/production-account-login-1440x1000.png
- qa/screenshots/production-account-signed-in-1440x1000.png
- qa/screenshots/production-password-reset-390x844.png
- qa/screenshots/production-contact-request-1440x1000.png

## Task 1: Specify the local customer adapter (RED)

**Files:**

- Create: src/lib/customer-simulation.test.ts
- Create after RED: src/lib/customer-simulation.ts

- [ ] **Step 1: Write the public contract and fixture helpers in the failing test**

The test imports the wished-for API:

~~~ts
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  CustomerSimulationError,
  LocalCustomerAdapter,
  type CareRequestInput,
} from "./customer-simulation";

const now = new Date("2026-07-14T10:00:00.000Z").getTime();
const adapter = () => new LocalCustomerAdapter({
  getStorage: () => sessionStorage,
  now: () => now,
  randomUUID: vi.fn()
    .mockReturnValueOnce("11111111-1111-4111-8111-111111111111")
    .mockReturnValueOnce("22222222-2222-4222-8222-222222222222")
    .mockReturnValueOnce("33333333-3333-4333-8333-333333333333"),
});

const registration = {
  firstName: "River",
  lastName: "Stone",
  email: "River@example.com",
  password: "MakerPass8",
  confirmPassword: "MakerPass8",
};

const careRequest: CareRequestInput = {
  name: "River Stone",
  email: "river@example.com",
  topic: "Product question",
  message: "Please help me choose the appropriate kit.",
};
~~~

- [ ] **Step 2: Add one failing test per adapter behavior**

Cover these exact outcomes:

~~~ts
it("registers one session account without storing the plain password", async () => {
  const customer = adapter();
  const session = await customer.register(registration);
  expect(session).toMatchObject({
    firstName: "River",
    lastName: "Stone",
    email: "River@example.com",
  });
  expect(JSON.stringify(sessionStorage)).not.toContain("MakerPass8");
  expect(await customer.getSession()).toEqual(session);
});

it("signs out and signs back in with a generic invalid-credential error", async () => {
  const customer = adapter();
  await customer.register(registration);
  await customer.logout();
  await expect(customer.login({ email: "river@example.com", password: "wrongpass" }))
    .rejects.toMatchObject({ code: "invalid-credentials" });
  expect(await customer.login({ email: "RIVER@example.com", password: "MakerPass8" }))
    .toMatchObject({ email: "River@example.com" });
});

it("rejects another registration without overwriting the session profile", async () => {
  const customer = adapter();
  await customer.register(registration);
  await expect(customer.register({ ...registration, email: "other@example.com" }))
    .rejects.toMatchObject({ code: "account-exists" });
  await customer.logout();
  expect(await customer.login({ email: registration.email, password: registration.password }))
    .toMatchObject({ email: registration.email });
});

it("uses a ten-minute, five-attempt reset challenge and updates an eligible password", async () => {
  const customer = adapter();
  await customer.register(registration);
  await customer.logout();
  const challenge = await customer.requestPasswordReset(registration.email);
  expect(challenge.code).toMatch(/^[0-9]{6}$/);
  for (let attempt = 0; attempt < 4; attempt += 1) {
    await expect(customer.verifyResetCode({ challengeId: challenge.id, code: "000000" }))
      .rejects.toMatchObject({ code: "invalid-reset-code" });
  }
  const verified = await customer.verifyResetCode({ challengeId: challenge.id, code: challenge.code });
  await customer.updatePassword({ resetToken: verified.resetToken, password: "NewMaker8" });
  await expect(customer.login({ email: registration.email, password: "NewMaker8" }))
    .resolves.toMatchObject({ email: registration.email });
});

it("does not create an account when an unknown email completes the generic recovery flow", async () => {
  const customer = adapter();
  const challenge = await customer.requestPasswordReset("unknown@example.com");
  const verified = await customer.verifyResetCode({ challengeId: challenge.id, code: challenge.code });
  await customer.updatePassword({ resetToken: verified.resetToken, password: "Unknown88" });
  await expect(customer.login({ email: "unknown@example.com", password: "Unknown88" }))
    .rejects.toMatchObject({ code: "invalid-credentials" });
});

it("returns a care reference without persisting the request body or history", async () => {
  const customer = adapter();
  const result = await customer.submitCareRequest(careRequest);
  expect(result.reference).toMatch(/^CARE-[A-F0-9]{6}$/);
  expect(JSON.stringify(sessionStorage)).not.toContain(careRequest.message);
  expect(JSON.stringify(sessionStorage)).not.toContain("recentRequests");
});

it("turns denied storage into a recoverable adapter error", async () => {
  const customer = new LocalCustomerAdapter({
    getStorage: () => { throw new DOMException("denied", "SecurityError"); },
  });
  await expect(customer.getSession()).rejects.toMatchObject({ code: "storage-unavailable" });
});
~~~

Also assert:

- invalid email, short password, mismatched confirmation, blank name, invalid topic, and messages outside 20–1000 characters are rejected with stable error codes;
- the fifth incorrect reset code returns reset-attempts-exhausted;
- a challenge at or after expiresAt returns reset-expired;
- expired and completed challenge records are removed;
- submitCareRequest never calls fetch (spy on globalThis.fetch when present).

- [ ] **Step 3: Run RED and verify the failure is feature absence**

Run:

~~~powershell
npx vitest run src/lib/customer-simulation.test.ts --pool=forks --maxWorkers=1
~~~

Expected: FAIL because src/lib/customer-simulation.ts does not exist. Fix only test syntax or environment setup until this is the sole reason for failure.

## Task 2: Implement the local customer adapter (GREEN)

**Files:**

- Create: src/lib/customer-simulation.ts
- Test: src/lib/customer-simulation.test.ts

- [ ] **Step 1: Define stable public types and errors**

Use these public shapes:

~~~ts
export interface CustomerSession {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
}

export interface RegistrationInput extends Omit<CustomerSession, "id"> {
  password: string;
  confirmPassword: string;
}

export interface LoginInput { email: string; password: string }
export interface CareRequestInput {
  name: string;
  email: string;
  topic: CustomerCareTopic;
  message: string;
}
export type CustomerCareTopic =
  | "Product question"
  | "Order question"
  | "Return request"
  | "Damaged, defective, or incorrect item"
  | "Privacy request"
  | "Accessibility feedback";

export type CustomerSimulationErrorCode =
  | "invalid-registration"
  | "account-exists"
  | "invalid-credentials"
  | "invalid-reset-code"
  | "reset-expired"
  | "reset-attempts-exhausted"
  | "invalid-password"
  | "invalid-care-request"
  | "storage-unavailable";

export class CustomerSimulationError extends Error {
  constructor(public readonly code: CustomerSimulationErrorCode, message: string) {
    super(message);
    this.name = "CustomerSimulationError";
  }
}
~~~

- [ ] **Step 2: Store only three versioned records**

Use constants for:

~~~ts
const PROFILE_KEY = "leangel-vonix-customer-profile-v1";
const SESSION_KEY = "leangel-vonix-customer-session-v1";
const RESET_KEY = "leangel-vonix-customer-reset-v1";
const RESET_TTL_MS = 10 * 60 * 1000;
const RESET_MAX_ATTEMPTS = 5;
~~~

The profile record contains id, visible names/email, normalizedEmail, passwordSalt, and passwordDigest. The session record contains only the public CustomerSession. The reset record contains challenge id, normalized email, six-digit code, expiry, attempts, eligibility, and an optional verified reset token. Never create a care-request storage key.

Derive the displayed six-digit verification code deterministically from a fresh UUID without using Math.random:

~~~ts
function verificationCodeFromUUID(uuid: string) {
  const hex = uuid.replaceAll("-", "").slice(0, 8);
  return String(Number.parseInt(hex, 16) % 1_000_000).padStart(6, "0");
}
~~~

- [ ] **Step 3: Implement digest, normalization, validation, and guarded storage**

Password digest uses:

~~~ts
async function digestPassword(password: string, salt: string) {
  const bytes = new TextEncoder().encode(salt + ":" + password);
  const digest = await globalThis.crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}
~~~

Every storage read/write/remove goes through one helper that catches access and JSON errors and throws CustomerSimulationError with storage-unavailable. Invalid stored shapes are removed and treated as absent; they are never trusted or rendered.

- [ ] **Step 4: Implement reset privacy behavior exactly**

requestPasswordReset always returns an id, on-screen six-digit code, and expiry for syntactically valid email. The stored reset record privately marks whether the normalized email matches the session profile. verifyResetCode behaves identically for eligible and ineligible records. updatePassword updates the stored digest only when eligible, performs a no-op for an unknown email, removes the challenge in both cases, and never creates an account.

- [ ] **Step 5: Implement care submission without persistence**

Validate against the exported topic union and message bounds, then return:

~~~ts
return { reference: "CARE-" + this.randomUUID().replaceAll("-", "").slice(0, 6).toUpperCase() };
~~~

Do not retain the input on the adapter instance or write it to storage.

- [ ] **Step 6: Run GREEN**

Run:

~~~powershell
npx vitest run src/lib/customer-simulation.test.ts --pool=forks --maxWorkers=1
npm run typecheck
~~~

Expected: adapter tests and TypeScript pass. If Web Crypto is unavailable in jsdom, use the existing global crypto from the test environment; do not replace the digest with plain text or a reversible encoding.

## Task 3: Specify account and registration flows (RED)

**Files:**

- Create: src/components/auth-form.test.tsx
- Modify: src/lib/visitor-copy.test.ts
- Modify after RED: src/components/auth-form.tsx
- Modify after RED: src/app/account/page.tsx
- Existing: src/app/register/page.tsx

- [ ] **Step 1: Write the failing route/component tests**

Mock next/navigation useRouter with a replace spy and render AuthForm directly. Before each test clear sessionStorage. Cover:

~~~tsx
it("registers, signs in, and navigates to the account route", async () => {
  render(<AuthForm mode="register" />);
  fillRegistration({
    firstName: "River",
    lastName: "Stone",
    email: "river@example.com",
    password: "MakerPass8",
  });
  fireEvent.click(screen.getByRole("button", { name: "Create account" }));
  await waitFor(() => expect(replace).toHaveBeenCalledWith("/account"));
  expect(await customerSimulation.getSession()).toMatchObject({ email: "river@example.com" });
});

it("focuses the first invalid registration field", async () => {
  render(<AuthForm mode="register" />);
  fireEvent.click(screen.getByRole("button", { name: "Create account" }));
  expect(await screen.findByText("Enter your first name.")).toBeInTheDocument();
  expect(screen.getByRole("textbox", { name: "First name" })).toHaveFocus();
});

it("uses a generic login error and prevents duplicate submission", async () => {
  render(<AuthForm mode="login" />);
  fillLogin("unknown@example.com", "WrongPass8");
  const submit = screen.getByRole("button", { name: "Sign in" });
  fireEvent.click(submit);
  expect(await screen.findByRole("alert")).toHaveTextContent("Unable to sign in with those details");
  expect(screen.queryByText(/unknown account|incorrect password/i)).not.toBeInTheDocument();
});

it("restores the signed-in profile and signs out", async () => {
  await customerSimulation.register(registration);
  render(<AuthForm mode="login" />);
  expect(await screen.findByRole("heading", { name: "Welcome, River" })).toBeInTheDocument();
  expect(screen.getByText("River@example.com")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Sign out" }));
  expect(await screen.findByRole("button", { name: "Sign in" })).toBeInTheDocument();
  expect(await customerSimulation.getSession()).toBeNull();
});
~~~

Also assert visible labels, aria-describedby for field errors, links to /register and /forgot-password, a recoverable focused alert when storage is denied, and no account/order history claims.

- [ ] **Step 2: Rewrite the obsolete cross-surface expectations before implementation**

In src/lib/visitor-copy.test.ts:

- remove account, registration, password reset, and contact from the old parameterized assertion that requires no form;
- replace does not claim unsupported account or transaction capabilities with a test that expects the four approved customer forms and rejects browser-local, browser-session, sessionStorage, localStorage, email sent, ticket submitted, synchronized account, order history, Recent requests, and real-backend claims;
- split the current contact/about merchant-facts case so Contact expects a form while About remains non-interactive;
- preserve the six phone topics, four footer groups, legal name, address, phone, United States scope, English-only checks, and all unrelated forbidden-copy rules;
- add AuthForm, CustomerPasswordReset, and CustomerCareForm to the representative English-copy render as their files become available.

- [ ] **Step 3: Run RED**

Run:

~~~powershell
npx vitest run src/components/auth-form.test.tsx src/lib/visitor-copy.test.ts --pool=forks --maxWorkers=1
~~~

Expected: FAIL because the current AuthForm renders only a Customer Care link, account/page.tsx does not compose it, and the approved reset/contact forms do not exist. Fix only test syntax until failures identify those missing behaviors.

## Task 4: Implement account and registration flows (GREEN)

**Files:**

- Modify: src/components/auth-form.tsx
- Modify: src/app/account/page.tsx
- Modify: src/app/register/page.tsx to expand the existing one-line component without changing route behavior
- Test: src/components/auth-form.test.tsx

- [ ] **Step 1: Convert AuthForm to a focused client component**

Add use client. Keep mode as login | register. Use customerSimulation, useRouter, refs for the first invalid field and the form alert, and a submittingRef guard matching CheckoutForm.

Login renders:

- eyebrow LEANGEL VONIX;
- heading Welcome back;
- email and password;
- Sign in;
- links Forgot password? and Create an account.

Registration renders:

- heading Create account;
- first name, last name, email, password, confirm password;
- Create account;
- link Sign in.

Signed-in login mode renders:

- heading Welcome, {firstName};
- full name and email;
- Sign out;
- Contact Customer Care link.

Do not render orders, saved payments, addresses, Recent requests, synchronization, or email claims.

- [ ] **Step 2: Replace the account route body**

Use:

~~~tsx
import { AuthForm } from "@/components/auth-form";

export default function AccountPage() {
  return <div className="auth-page"><AuthForm mode="login" /></div>;
}
~~~

Keep the existing /register route and ensure it remains statically exportable.

- [ ] **Step 3: Run GREEN and visitor regressions**

Run:

~~~powershell
npx vitest run src/components/auth-form.test.tsx src/lib/customer-simulation.test.ts --pool=forks --maxWorkers=1
npm run typecheck
~~~

Expected: focused tests and TypeScript pass.

## Task 5: Specify and implement password recovery (RED/GREEN)

**Files:**

- Create: src/components/customer-password-reset.test.tsx
- Create after RED: src/components/customer-password-reset.tsx
- Modify after RED: src/app/forgot-password/page.tsx

- [ ] **Step 1: Write failing tests for all three steps**

Test:

- email step has heading Reset your password and validates email;
- request success shows Step 2 of 3, the exact six-digit on-screen code, and no email-sent claim;
- wrong code focuses the alert and preserves the challenge;
- expired and fifth-attempt states return to a restart action;
- valid code advances to Step 3 of 3;
- new password validation requires eight characters and confirmation;
- completion shows Recovery complete and a Sign in link to /account;
- unknown email follows the same visible steps and does not create an account;
- pending actions cannot submit twice;
- denied storage shows a focused recoverable alert.

Example core path:

~~~tsx
render(<CustomerPasswordReset />);
fireEvent.change(screen.getByRole("textbox", { name: "Email" }), {
  target: { value: registration.email },
});
fireEvent.click(screen.getByRole("button", { name: "Prepare reset code" }));
expect(await screen.findByText("Step 2 of 3")).toBeInTheDocument();
const code = screen.getByTestId("reset-verification-code").textContent!;
fireEvent.change(screen.getByRole("textbox", { name: "Verification code" }), {
  target: { value: code },
});
fireEvent.click(screen.getByRole("button", { name: "Verify code" }));
expect(await screen.findByText("Step 3 of 3")).toBeInTheDocument();
~~~

- [ ] **Step 2: Run RED**

Run:

~~~powershell
npx vitest run src/components/customer-password-reset.test.tsx --pool=forks --maxWorkers=1
~~~

Expected: FAIL because CustomerPasswordReset does not exist.

- [ ] **Step 3: Implement the minimal three-step component**

The component stores only the current email, challenge view, verified reset token, field values, and rendered completion state in React state. It does not duplicate adapter profile or reset storage.

Use truthful public copy:

- Prepare reset code
- Use this on-screen verification code to continue.
- Verify code
- Set new password
- Recovery complete
- Return to sign in

Never render browser-local, sessionStorage, demo, email sent, account found, or account not found.

- [ ] **Step 4: Compose the existing route**

~~~tsx
import { CustomerPasswordReset } from "@/components/customer-password-reset";

export default function ForgotPasswordPage() {
  return <div className="auth-page"><CustomerPasswordReset /></div>;
}
~~~

- [ ] **Step 5: Run GREEN**

Run:

~~~powershell
npx vitest run src/components/customer-password-reset.test.tsx src/lib/customer-simulation.test.ts --pool=forks --maxWorkers=1
npm run typecheck
~~~

Expected: all focused tests and TypeScript pass.

## Task 6: Specify and implement Customer Care submission (RED/GREEN)

**Files:**

- Create: src/components/customer-care-form.test.tsx
- Create after RED: src/components/customer-care-form.tsx
- Modify after RED: src/app/contact/page.tsx

- [ ] **Step 1: Write failing form tests**

Cover:

- signed-out blank form with visible Name, Email, Topic, and Message labels;
- signed-in name/email prefill from getSession while fields remain editable;
- first invalid field focus and aria-describedby;
- exact six topic options backed by CustomerCareTopic;
- 20–1000 character message bounds;
- duplicate-submit prevention and pending label Preparing request;
- success heading Request ready and CARE reference;
- success directs the visitor to call Customer Care with the reference;
- request body is absent from sessionStorage after success;
- no Recent requests text, list, ticket submitted, email sent, response-time, or support-hours claim;
- Start another request resets only the component state;
- storage failure does not block a signed-out request because care submission itself requires no storage; prefill failure is silently treated as signed out.

- [ ] **Step 2: Run RED**

Run:

~~~powershell
npx vitest run src/components/customer-care-form.test.tsx --pool=forks --maxWorkers=1
~~~

Expected: FAIL because CustomerCareForm does not exist.

- [ ] **Step 3: Implement the form and success state**

Use the shared customerSimulation adapter. The component calls getSession once on mount for optional prefill and submitCareRequest on submit. It holds the successful reference only in React state.

Success copy:

~~~tsx
<div className="care-request-success" role="status">
  <p className="eyebrow">Customer Care reference {result.reference}</p>
  <h2>Request ready</h2>
  <p>Call Customer Care with this reference and your product or order details.</p>
  <a className="button" href={merchantPhoneHref()}>Call Customer Care</a>
  <button className="text-link" type="button" onClick={reset}>Start another request</button>
</div>
~~~

Do not use the words submitted, received, sent, ticket, queued, assigned, or response time.

- [ ] **Step 4: Preserve the existing Contact information**

Insert CustomerCareForm after the phone link and before Topics for your call. Keep the exact phone topics, legal name, address, phone link, and United States statement.

- [ ] **Step 5: Run GREEN**

Run:

~~~powershell
npx vitest run src/components/customer-care-form.test.tsx src/lib/customer-simulation.test.ts --pool=forks --maxWorkers=1
npm run typecheck
~~~

Expected: focused tests and TypeScript pass.

## Task 7: Align styling and visitor-copy protections

**Files:**

- Modify: src/app/globals.css
- Modify: src/lib/visitor-copy.test.ts
- Test: all new component tests

- [ ] **Step 1: Run the cross-surface boundary established in Task 3**

Run:

~~~powershell
npx vitest run src/lib/visitor-copy.test.ts --pool=forks --maxWorkers=1
~~~

Expected: PASS now that all four approved customer surfaces exist. If it fails, change public copy or composition rather than weakening the forbidden-copy, merchant-fact, English-only, or no-external-side-effect assertions.

- [ ] **Step 2: Add minimal approved styles**

Extend the existing auth/contact rules:

~~~css
.auth-card form,.customer-care-form{display:grid;gap:16px}
.auth-field{display:grid;gap:7px}
.auth-field input,.customer-care-form input,.customer-care-form select,.customer-care-form textarea{
  min-height:48px;padding:14px;border:1px solid #bfb9af;background:white
}
.auth-field [aria-invalid="true"],.customer-care-form [aria-invalid="true"]{border-color:#8b2f26}
.auth-form-alert,.care-form-alert,.care-request-success{
  padding:18px;border-left:3px solid var(--apricot);background:var(--parchment)
}
.auth-links{display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px}
.auth-profile{display:grid;gap:18px}
.reset-code{padding:18px;border:1px solid #d7cfc2;background:white;font-size:24px;letter-spacing:.28em;text-align:center}
.customer-care-form{margin-top:42px;padding:32px;background:var(--parchment)}
.customer-care-form textarea{min-height:150px;resize:vertical}
.care-request-success h2{margin:8px 0 12px;font-size:38px}
~~~

Add focus-visible outlines using var(--apricot), mobile padding/reflow at max-width 640px, and no transition outside the existing reduced-motion rule. Do not add radius, gradient, shadow, dashboard navigation, icons, or new tokens.

- [ ] **Step 3: Run GREEN across public copy and components**

Run:

~~~powershell
npx vitest run src/lib/customer-simulation.test.ts src/components/auth-form.test.tsx src/components/customer-password-reset.test.tsx src/components/customer-care-form.test.tsx src/lib/visitor-copy.test.ts --pool=forks --maxWorkers=1
npm run typecheck
git diff --check
~~~

Expected: all focused tests, TypeScript, and whitespace checks pass.

## Task 8: Add production browser QA and fresh evidence

**Files:**

- Modify: qa/production-storefront.spec.js
- Modify: design-qa.md
- Add: four customer-flow screenshots listed in the file map

- [ ] **Step 1: Add one isolated production customer-flow test**

Keep the existing three production tests unchanged. Add a fourth test that:

1. clears sessionStorage;
2. opens /account and captures production-account-login-1440x1000.png;
3. follows Create an account to /register;
4. registers River Stone with a test-only password and verifies navigation to /account;
5. reloads /account and verifies the session profile persists;
6. captures production-account-signed-in-1440x1000.png;
7. signs out and verifies the generic login error for wrong credentials;
8. completes correct login;
9. signs out, completes all three password-reset steps, and logs in with the new password;
10. visits /contact, verifies signed-in prefill, submits a request once, sees CARE reference, and confirms no Recent requests;
11. captures production-contact-request-1440x1000.png;
12. repeats the password-reset card at 390x844 and captures production-password-reset-390x844.png;
13. asserts no failed images, console/page errors, horizontal overflow, internal storage language, email-sent claim, ticket-submitted claim, or external network request.

Use a request listener to fail the test if any request leaves QA_BASE_URL. Static Next assets under the same origin remain allowed.

- [ ] **Step 2: Build the exact static export**

Run:

~~~powershell
npm run build
~~~

Expected: 126/126 pages; catalog bundle audit passes. No route is added or removed.

- [ ] **Step 3: Serve out locally and run production QA**

Verify local port 4204 is unused, start a hidden local server for out on that port, and use the already cached Playwright runner documented in design-qa.md. Run:

~~~powershell
$env:QA_BASE_URL='http://127.0.0.1:4204'
& 'D:\Program Files\nodejs\node.exe' 'C:\Users\app\AppData\Local\npm-cache\_npx\420ff84f11983ee5\node_modules\@playwright\test\cli.js' test qa/production-storefront.spec.js --workers=1
~~~

Expected: 4/4 pass. Stop the local server after the run.

- [ ] **Step 4: Inspect all four new screenshots at original resolution**

Compare them with:

- qa/screenshots/production-contact-1440x1000.png
- the approved visual companion under .superpowers/brainstorm/1543-1784015055/
- current auth-card and company-page styling.

Reject blank/loading states, clipped fields, overflow, weak focus visibility, inconsistent spacing, rounded/dashboard styling, a hidden CARE reference, or language implying a real backend.

- [ ] **Step 5: Record the evidence**

Append to design-qa.md:

- approved A architecture and visual direction;
- session-only and no-history boundaries;
- exact screenshot paths;
- keyboard/focus/mobile/storage-failure results;
- fresh test/type/build/browser/audit counts;
- continuing permission/legal/operations blockers;
- statement that the implementation is not production authentication or a real Customer Care backend.

## Task 9: Full verification and independent review

- [ ] **Step 1: Run all final gates fresh**

Run:

~~~powershell
npm test
npm run typecheck
npm run build
npm run catalog:audit
npm run catalog:audit:bundle
npm run catalog:audit:publication
git diff --check
git diff --exit-code -- src/data/real-catalog.json data/scraped/license-audit.json public/images
git diff --cached --exit-code
git status --short --branch
~~~

Expected:

- all unit/component tests pass with the fresh final count;
- TypeScript passes;
- build remains 126/126 pages;
- normal audit exits 0;
- bundle audit exits 0 with the fresh chunk count;
- publication audit intentionally exits 1 while 100 permissions remain pending;
- protected raw diff and index diff are empty;
- .playwright-cli and test-results remain present.

- [ ] **Step 2: Request a complete dirty-worktree review**

Use superpowers:requesting-code-review. Review HEAD through every tracked and relevant untracked file, not only the customer-flow diff. Cover:

- no plain-text password persistence;
- reset expiry/attempt/privacy behavior;
- no Customer Care request persistence or history;
- no network or external business side effect;
- truthful visitor copy and absence of real-backend claims;
- form accessibility, focus, duplicate-submit, responsive, and reduced-motion behavior;
- preservation of catalog, cart, checkout, policies, merchant facts, payment-mark semantics, protected raw data, and fail-closed publication gate.

Write the result back to .superpowers/sdd/catalog-trust-product-discovery-review.md. Resolve accepted findings with focused RED/GREEN tests and re-review until Critical, Important, and Minor are all zero.

- [ ] **Step 3: Final handoff without Git or deployment actions**

Report:

- exact fresh test count, TypeScript result, 126/126 build, browser QA count, audit exits, and bundle chunk count;
- files changed and four screenshot paths;
- the session-only/no-history/no-external-side-effect boundary;
- all remaining commercial-use permission, legal, and operational blockers;
- confirmation that no protected raw file, staging, commit, push, PR, deployment, publication, or external service action occurred.

Do not describe this as production-ready authentication or a live Customer Care system.
