# Task 6 — Browser QA, Evidence, and Final Verification

Date: 2026-07-13 (Asia/Shanghai)

Status: complete. Independent review found no remaining Critical or Important issues. Legal and operational approval remains an internal pre-launch gate.

## Build and server

- Fresh production build command: `npm run build`.
- Final result: `Generating static pages (126/126)`, successful static export.
- Static server command: `npx --yes serve out -l 4173`.
- QA URL: `http://localhost:4173`.
- The temporary test-only variant route was removed before the final build; `http://localhost:4173/qa-variant-evidence` returned 404 after removal.
- An initial preserved Playwright failure context showed the new brand assertions RED against the old export (`Quiet Nature` in desktop header and mobile body). No production facts were changed solely to make QA pass.

## Browser routes, viewports, and interactions

- Desktop 1440 × 1000: `/`, `/shop`, `/shop?category=bookbinding`, first public `/products/[handle]`, `/checkout`, `/contact`, `/faq`, `/about`, `/accessibility`, `/policies/shipping`, `/policies/refund`, `/policies/privacy`, `/policies/terms`, and all five category routes.
- Mobile 390 × 844: `/shop`, mobile filter dialog, cart dialog, and footer.
- Footer navigation: verified exact `href`, response below 400, and no 404/directory output for All Kits; Crochet; Embroidery; Painting; Clay Craft; Bookbinding; FAQ; Shipping Policy; Returns and Refunds; Accessibility; Privacy Policy; Terms of Use; About LEANGEL VONIX; and Contact Us.
- Brand/language: header and footer contain LEANGEL VONIX and exclude Quiet Nature. Visible page text excludes Han characters, replacement characters, and known mojibake tokens. Optional support email/hours labels are not rendered blank.
- Merchant facts: each reviewed route’s own content (not the shared footer) contains `LEANGEL VONIX INC`, `909 Nocturne Dr, Salt Lake City, UT 84116, United States`, and `654-654-9889`.
- Commerce: verified unavailable product behavior, quick add, cart currency consistency, checkout validation focus, successful browser-local confirmation, confirmation refresh, and a fresh checkout after adding another item.
- Navigation/filtering: verified category query restoration and Back/Forward history.
- Accessibility: verified desktop/mobile footer bounds, dialog focus containment and wrap, Escape dismissal, trigger focus restoration, background wheel-scroll lock, sticky action bounds, and reduced-motion durations of zero.

## Variant evidence

- Public catalog audit: zero products contain multiple variants or non-empty verified `selectedOptions`; production catalog data was not altered to manufacture evidence.
- Unit/component coverage: `src/components/product-presentation.test.tsx` verifies synthetic complete variants, selection, price/SKU changes, disabled unavailable combinations, and cart state.
- Test-only browser evidence: temporarily rendered the real `ProductDetail` component with verified synthetic Size/Color data, selected `Large / Sage`, verified `$48.00` and `LARGE-SAGE-SKU`, verified `Small / Clay` disabled, and verified the canonical product/$48 cart line. The temporary route/spec were removed before the final 126-page build.

## Accepted screenshots and visual inspection

All accepted files were opened and inspected at original resolution. They contain no loading state, clipped primary content, old brand, mixed language, blank support field, or horizontal overflow.

- Home/shop/product: `qa/screenshots/production-home-1440x1000.png`, `production-shop-1440x1000.png`, `production-shop-390x844.png`, `production-product-1440x1000.png`.
- Variant component: `qa/screenshots/production-variant-component-1440x1000.png`.
- Footer: `qa/screenshots/production-footer-1440x1000.png`, `production-footer-390x844.png`.
- Customer care/legal: `qa/screenshots/production-contact-1440x1000.png`, `production-shipping-1440x1000.png`, `production-returns-1440x1000.png`, `production-privacy-1440x1000.png`, `production-terms-1440x1000.png`, `production-accessibility-1440x1000.png`.
- Journey states: `qa/screenshots/production-cart-1440x1000.png`, `production-cart-390x844.png`, `production-checkout-1440x1000.png`, `production-confirmation-1440x1000.png`.
- Rejected evidence: one desktop shop capture showed a fourth lazy image before paint. Added a first-row image settling assertion, recaptured, and visually accepted the replacement.

## Console, images, and overflow

- Final command: Playwright test runner against `QA_BASE_URL=http://localhost:4173`, `qa/production-storefront.spec.js`, one worker.
- Final result: 3/3 passed.
- Collected console errors: 0. Page errors: 0.
- Horizontal document overflow: 0 at 1440 × 1000 and 390 × 844.
- Footer right/left bounds remained within each viewport.
- Viewport-visible images had positive natural dimensions; the desktop first product row was explicitly settled before screenshot capture.
- One transient Windows PNG overwrite error passed on isolated retry. A later server interruption caused connection refusals; the same server command was restarted and the complete final 3/3 run passed.

## Final verification

- `npm test`: 14 files, 131/131 tests passed.
- `npm run typecheck`: exit 0.
- `npm run build`: exit 0; 126/126 static pages.
- `git diff --check`: exit 0, clean.
- Final browser QA: 3/3 passed.
- Independent review: initial Important finding (merchant facts were body-scoped and could be satisfied by the footer) fixed by scoping exact centralized facts to `#main > :first-child`; line-aware blank support-field validation also added. Re-review: no Critical or Important findings, ready to commit.

## Files and commit

- Modified: `qa/production-storefront.spec.js`, `design-qa.md`, and existing production journey screenshots.
- Added: footer, Contact, policy, Accessibility, and test-only verified-variant screenshots listed above.
- Preserved but intentionally untracked: `.playwright-cli/` and `test-results/`.
- Commit subject: `test: verify LEANGEL VONIX storefront review surfaces`.
- Commit SHA: reported in the controller handoff; this report is included inside that commit, so it cannot embed its own final object ID.

## Remaining concerns

- Legal counsel and operational owners must review and approve merchant identity, service area, support operations, shipping estimate language, return rules, privacy disclosures, Terms of Use, and Accessibility Statement before launch.
- Checkout and confirmation remain browser-local; no external payment, order, email, inventory, shipment, or fulfillment side effect was tested or claimed.
- Catalog image/source permissions remain governed by the existing license audit and are outside this browser-QA task.

## Follow-up: complete framing and deterministic assertions

- Recaptured all cited customer-care/legal, product, verified-variant, and checkout evidence with complete document framing. Legacy `1440x1000` names remain stable, while accepted image heights range from 1293 to 2235 pixels: Contact 1293, Shipping 1982, Returns 2002, Privacy 2235, Terms 1945, Accessibility 1608, Product 1847, verified variant 1847, and Checkout 1563.
- Applied line-aware blank `Email:` / `Support hours:` rejection to the route main content and full body on Contact, FAQ, About, Shipping, Returns, Privacy, Terms, and Accessibility, as well as the shared footer.
- Strengthened merchant verification with exact route-specific field selectors, exact single occurrences of legal name/address/phone, a single normalized telephone link, and duplicate/conflict rejection. Contact uses the existing first company-details paragraph: its normalized lines must be exactly the legal name followed by the address, with no production-only hook.
- Shop now proves at least four product images exist, then waits for and verifies exactly the first four as complete with positive natural dimensions. Generic in-viewport image health uses a bounded five-second readiness poll; failure output includes route, source URL, alt text, completion state, and natural dimensions.
- Checkout verifies the skip link is unfocused and positioned at `top: -50px`; a screenshot-only rule hides that unfocused off-canvas link to avoid Chromium full-page compositing it into evidence. The resulting 1440x1563 capture contains the entire checkout and footer.

### Exact local Playwright invocation used

The following command is reproducible on this workstation while the shown npm-cache runner remains present; the cache hash and Node installation path are machine-specific.

```powershell
$env:QA_BASE_URL='http://localhost:4173'
$env:NODE_PATH='C:\Users\app\AppData\Local\npm-cache\_npx\420ff84f11983ee5\node_modules'
& 'D:\Program Files\nodejs\node.exe' 'C:\Users\app\AppData\Local\npm-cache\_npx\420ff84f11983ee5\node_modules\@playwright\test\cli.js' test qa/production-storefront.spec.js --workers=1
```

Portable bootstrap for another workstation (downloads the runner into local `node_modules` without changing the lockfile):

```powershell
npm install --no-save --package-lock=false @playwright/test
npx playwright install chromium
$env:QA_BASE_URL='http://localhost:4173'
npx playwright test qa/production-storefront.spec.js --workers=1
```

### RED/GREEN evidence

- RED: after removing the Task 6-only Contact attribute, the prior `.merchant-details [data-merchant-address]` selector found zero elements. This proved the QA test still depended on a production hook before it was retargeted to the existing company-details paragraph.
- RED: a later desktop run reached the generic image-health check before one visible lazy image had positive natural dimensions, demonstrating the immediate assertion race.
- GREEN: after the semantic hook and bounded image readiness poll, the focused desktop journey passed and produced the accepted complete captures. The exact one-worker invocation passed 3/3 (desktop, mobile, and reduced-motion scenarios).

### Follow-up final gate

- `npm test`: 14 files, 131/131 tests passed.
- `npm run typecheck`: exit 0.
- `npm run build`: exit 0; 126/126 static pages generated and exported.
- `git diff --check`: exit 0.
- Original-resolution visual inspection accepted every changed capture. A multi-image preview briefly rendered black regions in the synthetic variant display, but an isolated original-resolution decode plus direct PNG pixel sampling confirmed the stored file was intact.
- A first 3/3 attempt encountered a transient Windows PNG overwrite error on the Privacy screenshot; the unchanged exact command then passed all three scenarios. The earlier immediate image assertion race is fixed by bounded readiness polling, not by accepting a retry-only pass.

## Production-hook scope correction

- Restored `src/app/contact/page.tsx` to its pre-Task-6 markup; the cumulative Task 6 diff now contains no production-file modification and no QA-only DOM attribute.
- Contact address verification uses the existing `.merchant-details > p:first-of-type` structure. Its normalized nonblank lines must equal exactly `[LEANGEL VONIX INC, 909 Nocturne Dr, Salt Lake City, UT 84116, United States]`; route-wide normalized lines must contain each merchant fact exactly once, and the telephone link remains exact and singular.
- RED command: the focused desktop Playwright invocation with the prior selector failed as expected because `.merchant-details [data-merchant-address]` resolved to zero elements.
- GREEN command: the same focused desktop invocation with `--workers=1 --grep 'desktop storefront'` passed 1/1 in 26.5 seconds after retargeting the assertion.
- `npm run build` generated 126/126 pages before RED/GREEN so the static export reflected removal of the hook. The already-green full unit/typecheck/build gates were not repeated after the test/docs-only retargeting.
- No screenshot evidence is included in this correction; the dynamically regenerated confirmation capture was restored. Self-review found the intentional scope limited to the Contact markup restoration, browser assertion, and QA documentation. `git diff --check` passed before commit.
