# LEANGEL VONIX Local Customer Flow Simulation Design

Status: Approved in conversation on 2026-07-14; written specification awaiting user review

## Goal

Add realistic, browser-session-only registration, login, sign-out, password recovery, and Customer Care request flows to the static storefront without adding or claiming a real authentication, email, account, ticketing, order, payment, inventory, shipping, or fulfillment backend.

## Selected approach

Use one typed `LocalCustomerAdapter` as the boundary between client components and the simulated customer system. Components call asynchronous adapter methods as if they were calling an external service, while the adapter keeps all permitted state in `sessionStorage` and performs no network request.

This approach was selected over component-local state, which cannot reliably share account state across routes, and a Service Worker mock API, which would add unnecessary lifecycle and caching complexity.

## Session and data boundaries

- Account and authentication data exists only in the current browser session and clears when that session ends.
- Registration creates one session-local customer profile and immediately establishes the signed-in session.
- Passwords are never stored as plain text. The adapter uses Web Crypto with a per-session salt to store and compare a password digest.
- Customer Care request content is discarded after submission. Only the currently rendered success state keeps its generated reference.
- No Recent requests list, ticket history, account history, or cross-session persistence is added.
- Storage access failures return recoverable UI errors and never crash a route.
- The simulation performs no `fetch`, API, email, payment, order, inventory, shipping, carrier, deployment, analytics, or other external-service call.

## Adapter contract

The focused customer adapter exposes asynchronous operations for:

- `register`
- `login`
- `logout`
- `getSession`
- `requestPasswordReset`
- `verifyResetCode`
- `updatePassword`
- `submitCareRequest`

The adapter owns normalization, validation that depends on stored session data, password digests, reset challenges, expiry, attempt counts, reference generation, and storage error translation. UI components own field state, accessible error presentation, loading state, navigation, and focus management.

## Route behavior

### Account (`/account`)

- Signed-out visitors see a complete login form with email and password.
- The form links to registration and password recovery.
- Invalid credentials use the single message `Unable to sign in with those details` and do not identify which value failed.
- Signed-in visitors see their name and email plus a sign-out button.
- Signing out removes the authenticated session but keeps the session-local profile available for another login until the browser session ends.

### Registration (`/register`)

- Collect first name, last name, email, password, and password confirmation.
- Normalize email for identity comparison while preserving truthful user-visible values.
- Require a valid email, an eight-character minimum password, and matching confirmation.
- Reject a duplicate session-local email without overwriting the existing profile.
- Successful registration signs the customer in and navigates to `/account`.

### Password recovery (`/forgot-password`)

- Use a three-step flow: email, six-digit verification code, and new password.
- A reset challenge lasts ten minutes and allows five incorrect code attempts.
- The page displays the one-time verification code for the current local simulation instead of claiming an email was sent.
- The first response does not disclose whether the supplied email matches the session-local account.
- Expired or exhausted challenges require restarting the flow.
- A successful reset replaces the stored password digest and returns the visitor to sign in.

### Customer Care (`/contact`)

- Preserve the existing phone number, supported topics, legal name, address, and United States service statement.
- Add a Customer Care form for name, email, topic, and a message between 20 and 1000 characters.
- Prefill name and email when a session-local customer is signed in, while keeping the fields editable.
- Disable repeated submission while the asynchronous operation is pending.
- Successful submission displays `Request ready` and one short-lived `CARE-...` reference.
- Do not render Recent requests, persist the form body, or claim that a real ticket, email, or follow-up event was created.

## Visual contract

The approved visual companion is saved under `.superpowers/brainstorm/1543-1784015055/`.

- Reuse the existing cream and parchment surfaces, forest-green actions, charcoal text, apricot focus/status accent, editorial serif headings, sans-serif labels, square fields, and restrained borders.
- Keep account and recovery steps in the existing centered `.auth-card` composition.
- Keep password recovery steps in one card with a clear `Step N of 3` label.
- Extend the existing narrow Customer Care page rather than introducing a new dashboard or application shell.
- Use one restrained success panel for the `CARE-...` reference.
- Do not add gradients, rounded dashboard cards, social login, avatars, account navigation, ticket history, badges, promotional claims, or a new icon language.

## Validation and error handling

- Trim text inputs and normalize email comparisons.
- Field validation errors are associated with their controls and the first invalid control receives focus after submission.
- Form-level adapter or storage failures use a focusable `role="alert"` region.
- Success and step transitions use an appropriate status announcement without moving focus unpredictably.
- Pending operations disable their submit action and prevent duplicate calls.
- Reset verification reports invalid, expired, and exhausted challenges without exposing stored password or digest data.
- Unknown login credentials always use the same generic error.

## Accessibility and responsive behavior

- Every input has a visible label and programmatic error association.
- Buttons and links preserve the existing minimum target size and focus-visible treatment.
- Keyboard users can complete every flow in logical DOM order.
- Mobile layouts use the current single-column card and narrow-page behavior without horizontal overflow.
- Reduced-motion preferences continue to disable unnecessary transitions.
- Status messages do not rely on color alone.

## Testing strategy

Every behavior change follows focused RED/GREEN testing.

### Adapter tests

- registration, duplicate registration, login, generic invalid credentials, sign-out, and session recovery;
- password digest behavior without plain-text persistence;
- reset challenge code, ten-minute expiry, five-attempt limit, and password replacement;
- Customer Care validation, unique `CARE-...` references, discarded request content, and no request history;
- denied or unavailable `sessionStorage` behavior;
- absence of network and external-service calls.

### Component and route tests

- complete registration and automatic sign-in;
- login validation, loading, generic error, signed-in profile, and sign-out;
- all three password-recovery steps and focus/error behavior;
- Customer Care prefill, validation, duplicate-submit prevention, success state, and absence of Recent requests;
- English-only public copy and absence of claims about real email, synchronized accounts, or submitted tickets.

### Production verification

- full unit and component suite;
- TypeScript typecheck;
- static build retaining 126/126 pages because no route is added or removed;
- catalog normal and bundle audits passing;
- publication audit intentionally exiting 1 while all 100 commercial-use permissions remain pending;
- production browser QA for desktop, 390-pixel mobile, keyboard focus, session refresh, storage failure, and reduced motion;
- screenshot comparison against the current design system;
- no diff in `src/data/real-catalog.json`, `data/scraped/license-audit.json`, or `public/images`.

## Non-goals and authorization boundary

- No real authentication provider, database, server API, transactional email, Customer Care platform, account synchronization, or production security claim.
- No real order, payment, inventory, shipping, carrier, fulfillment, deployment, or publication action.
- No changes to raw catalog, scraped evidence, protected images, commercial-use permissions, or publication-gate logic.
- Payment marks remain informational and non-interactive.
- No staging, commit, push, pull request, deployment, publication, cleanup, reset, or destructive Git operation is authorized.
- Completion may be described only as a local customer-flow simulation inside the verified frontend, not as production-ready authentication or support infrastructure.
