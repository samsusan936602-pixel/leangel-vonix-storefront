# LEANGEL VONIX Storefront Handoff

Last updated: July 13, 2026
Workspace: `D:\codex-project\web8`
Branch: `codex/adult-craft-store`
Baseline commit: `910188f` (`fix: tolerate denied browser storage`)

## Start Here

This is the current handoff for the LEANGEL VONIX storefront. The older `docs/handoff-catalog-filters.md` describes a historical Quiet Nature/catalog-filter phase and is not the current source of truth.

The project is a complete frontend-only Next.js static storefront. It does not connect to payment processing, server-side order creation, inventory services, email, shipping carriers, analytics, advertising, a CMS, or another external commercial service. Checkout and confirmation are intentionally browser-local demonstrations of the customer flow.

Do not reinitialize the repository, discard user files, clean untracked directories, rewrite catalog evidence, or expose private merchant records. There is no configured Git remote and no local base branch; all work currently lives on `codex/adult-craft-store`.

## Current Repository State

- Public brand: `LEANGEL VONIX`.
- Legal entity: `LEANGEL VONIX INC`.
- Framework: Next.js 15 App Router, React 19, strict TypeScript, Zustand, Vitest, Testing Library, and Playwright QA.
- Output mode: static export through `next.config.ts`.
- Static output: 126 pages, including 100 product routes.
- Current public catalog: 100 sourced products across crochet, embroidery, painting, clay craft, and bookbinding.
- Current Git status should contain only the preserved untracked `.playwright-cli/` and `test-results/` directories.
- Latest independent review verdict: ready to merge, with no Critical, Important, or Minor findings.
- No push, pull request, merge, deployment, or external-service integration has been performed.

## Fresh Verification Baseline

The following commands were run at commit `910188f` after the final review:

- `npm test`: 14 test files, 150 tests passed.
- `npm run typecheck`: passed.
- `npm run build`: passed; generated 126/126 static pages and exported successfully.
- `git diff --check`: passed.
- Production Playwright suite: 3/3 passed with one worker against `http://localhost:4173`.

Run these commands at the start of a new conversation:

```powershell
Set-Location -LiteralPath 'D:\codex-project\web8'
git status --short
git branch --show-current
git log -3 --oneline
npm test
npm run typecheck
```

Before claiming completion after any code change, also run:

```powershell
npm run build
git diff --check
```

The production build must continue to generate 126 pages unless a future task explicitly and intentionally changes the route count.

## Public Merchant Facts

The sole public merchant configuration is `src/config/merchant.ts`:

- Brand: `LEANGEL VONIX`.
- Legal name: `LEANGEL VONIX INC`.
- Entity form: Corporation.
- Jurisdiction: Colorado.
- Mailing address: `909 Nocturne Dr, Salt Lake City, UT 84116, United States`.
- Phone: `654-654-9889` (`tel:+16546549889`).
- Service area: United States only.
- Return request window: 7 calendar days after delivery.
- Change-of-mind returns: unused, unopened, and in original condition; customer pays return shipping.
- Verified damaged, defective, or incorrect items: LEANGEL VONIX covers return shipping.
- Support email: unset and omitted from public output.
- Support hours: unset and omitted from public output.
- Policy effective date: July 13, 2026.

Never store or publish driver-license information, banking information, entity IDs, internal identity evidence, or other private records supplied during earlier conversations.

## Product and UX Rules

- All visitor-facing content must remain English-only, including metadata, accessibility names, image alternatives, placeholders, errors, and confirmation states.
- Do not reintroduce `Quiet Nature`, `QNS`, Chinese/Han characters, replacement characters, or mojibake on public/runtime surfaces.
- Confirmation identifiers use `LVX-XXXXXXXX`.
- Browser storage keys use `leangel-vonix-cart` and `leangel-vonix-checkout-confirmation`; legacy storage cleanup is best-effort and safe when browser storage is denied.
- Render product options only from verified canonical catalog variants. Never invent sizes, colors, materials, stock, prices, images, or combinations.
- Unavailable verified combinations remain visible and disabled.
- A single default variant has no selector.
- Canonical cart lines preserve variant ID, SKU, title, price, currency, and image context. Hydration and checkout revalidate those fields against the current catalog.
- The imported public catalog currently has no meaningful verified option groups. The multi-variant UI is covered by component tests and the test-only screenshot `qa/screenshots/production-variant-component-1440x1000.png`; do not alter production catalog data to manufacture variant evidence.
- Checkout supports all 50 U.S. states plus the District of Columbia and rejects unsupported region codes.

## Footer, Service, and Policy Structure

The footer must contain exactly four labeled groups:

1. Shop: All Products, Crochet, Embroidery, Painting, Clay Craft, Bookbinding.
2. Customer Care: Contact, Frequently Asked Questions, Shipping Policy, Returns and Refunds, Accessibility Statement.
3. Legal: Privacy Policy, Terms of Use.
4. Company: About LEANGEL VONIX, legal name, address, phone, and United States scope.

The complete policy source is `src/content/policies.ts`. Public policy and service content must continue to match actual frontend-only behavior. Do not claim payment capture, external order creation, carrier booking, email delivery, fulfillment, live inventory, tracking, guaranteed delivery, refund timing, legal certification, or platform approval.

Legal counsel and operational owners must review merchant facts, shipping language, return procedures, privacy disclosures, terms, accessibility operations, support operations, and governing-law language before public launch. The existing content is review-ready, not legal advice or a guarantee of approval.

## Catalog and Publication Blocker

The catalog records in `src/data/real-catalog.json` preserve source listing URLs, original image URLs, local images, and sourcing status. Current rights state is `scraped-pending-license`.

Do not publicly launch or commercially publish the catalog images/product copy until commercial-use permissions are obtained and recorded. Preserve raw catalog data, sourcing evidence, audit fields, and images unless a future task explicitly supplies verified replacement rights/assets.

## Architecture Map

- `src/config/merchant.ts`: typed public merchant facts and formatting helpers.
- `src/config/us-states.ts`: all 50 U.S. states plus D.C.
- `src/data/real-catalog.json`: canonical sourced catalog and evidence.
- `src/lib/catalog.ts`: catalog loading and invariants.
- `src/lib/catalog-public.ts`: visitor-safe product/variant helpers.
- `src/lib/catalog-filters.ts`: URL-backed filters, facets, sorting, and result logic.
- `src/lib/types.ts`: shared product, variant, cart, checkout, and confirmation types.
- `src/lib/cart.ts`: canonical line reconciliation and totals.
- `src/store/cart-store.ts`: persisted cart state and legacy cleanup.
- `src/lib/checkout.ts`: validation, U.S. regions, browser-local shipping quote, and confirmation parsing.
- `src/lib/commerce.ts`: browser-local checkout adapter and LVX confirmation IDs.
- `src/components/product-detail.tsx`: verified variant selection and add-to-cart flow.
- `src/components/shop-grid.tsx`: collection filters, URL state, sorting, batching, and mobile drawer.
- `src/components/cart-drawer.tsx`: accessible cart dialog and focus/scroll behavior.
- `src/components/checkout-form.tsx`: browser-local delivery form and confirmation.
- `src/components/footer.tsx`: exact four-group footer.
- `src/content/policies.ts`: Shipping, Returns, Privacy, and Terms content.
- `src/lib/english-copy.ts`: English/Han/mojibake boundary checks.
- `qa/production-storefront.spec.js`: production static-export browser QA.
- `qa/screenshots/`: accepted desktop/mobile/full-page evidence.
- `design-qa.md`: durable visual, interaction, and review record.

## Approved Design and Implementation Sources

Read these before broad visual, policy, brand, footer, or variant changes:

1. `docs/superpowers/specs/2026-07-13-leangel-vonix-brand-variants-policies-design.md`
2. `docs/superpowers/plans/2026-07-13-leangel-vonix-brand-variants-policies-implementation.md`
3. `docs/superpowers/specs/2026-07-13-production-storefront-frontend-design.md`
4. `docs/superpowers/plans/2026-07-13-production-storefront-frontend-implementation.md`
5. `design-qa.md`
6. `.superpowers/sdd/final-review-fix-report.md`

## Visual Direction

Preserve the mature, adult-oriented botanical craft direction:

- Forest `#24483A`, Parchment `#F3EEE4`, Dusky Lavender `#8C7A96`, Soft Moss `#A8B395`, Muted Apricot `#D99370`, Charcoal `#242624`.
- Cormorant Garamond display typography and Manrope UI/body typography.
- Real tactile craft photography, editorial spacing, readable policy layouts, strong focus states, and reduced-motion support.
- Avoid child-oriented styling, rainbow palettes, generic gradients, glass effects, excessive pills/rounding, emoji assets, fake ratings, invented testimonials, or unverified claims.

## Local Preview

For development:

```powershell
npm run dev
```

For the reviewed production-static flow:

```powershell
npm run build
npx --yes serve out -l 4173
```

Then open `http://localhost:4173/`.

The production browser suite expects clean static routes:

```powershell
$env:QA_BASE_URL='http://localhost:4173'
npx playwright test qa/production-storefront.spec.js --workers=1
```

Playwright is not a committed dependency. If unavailable, use the portable bootstrap documented in `design-qa.md` without modifying the lockfile permanently.

## Git and Workspace Safety

- Preserve `.playwright-cli/` and `test-results/`; they are intentionally untracked.
- Do not run `git clean`, `git reset --hard`, or destructive checkout/restore operations against user work.
- There is no configured remote and no `main`/`master` branch.
- Do not push, create a pull request, deploy, or add external services without a new explicit instruction.
- Use task-scoped commits on `codex/adult-craft-store` only when the user authorizes commits for the new task.

## Recommended Continuation Workflow

1. Read this handoff and the source documents relevant to the new request.
2. Inspect `git status`, current branch, and recent commits before editing.
3. Run the baseline unit tests and typecheck.
4. Use Superpowers brainstorming for new behavior/design, then write or update an implementation plan for multi-step work.
5. Use strict TDD for behavior changes.
6. Preserve the frontend-only and no-external-service boundary unless the user explicitly changes it.
7. Run unit tests, typecheck, build, browser QA, screenshot inspection, and code review in proportion to the change.
8. Report catalog-rights and legal/operational launch gates accurately.

## Ready-to-Paste Prompt

The exact continuation prompt is maintained separately in `docs/NEXT-CONVERSATION-PROMPT.md`.
