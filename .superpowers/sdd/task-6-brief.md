## Task 6: Browser QA, Evidence, and Final Verification

**Files:**
- Modify: `qa/production-storefront.spec.js`
- Modify: `design-qa.md`
- Update through Playwright: relevant `qa/screenshots/production-*.png`

**Interfaces:**
- Consumes complete Tasks 1-5.
- Produces verified English-only LEANGEL VONIX browser evidence and final review record.

- [ ] **Step 1: Add failing browser expectations before recapture**

Extend browser tests to require:

- Header/footer display LEANGEL VONIX and never Quiet Nature.
- Every footer link returns the intended page, not 404/directory output.
- Contact, FAQ, Shipping, Returns, Privacy, Terms, Accessibility, and About render expected English headings and centralized facts.
- No Chinese/Han characters or known mojibake tokens appear in visible text.
- No blank support email/hours labels appear.
- A synthetic verified multi-variant product component flow covers selection/price/cart in unit tests; browser route behavior is exercised when real catalog data includes a meaningful variant.
- Desktop/mobile footer bounds fit the viewport.
- Existing cart, checkout, repeat checkout, confirmation refresh, filter, unavailable product, focus, reduced motion, overflow, image, and console checks remain green.

Run against the current pre-change build and confirm expected RED on old brand/footer/policy assertions before final implementation evidence is accepted.

- [ ] **Step 2: Build and serve a fresh static export**

Run `npm run build`; require 126/126 pages. Serve `out` through the existing temporary static-server method without adding a project dependency. Record exact URL and server command.

- [ ] **Step 3: Run Playwright and fix only proven gaps**

Run `qa/production-storefront.spec.js`. For each failure, add the narrowest component/unit reproduction first, verify RED, implement the minimum fix, verify GREEN, then rerun the browser scenario.

- [ ] **Step 4: Capture and inspect evidence**

Recapture at minimum:

- Home 1440x1000.
- Shop 1440x1000 and 390x844.
- Product detail with variant controls when verified data exists or a test-only component screenshot if no public product has meaningful variants; never alter production catalog to manufacture evidence.
- Footer desktop and mobile states.
- Contact page.
- Shipping Policy.
- Returns and Refunds.
- Privacy Policy.
- Terms of Use.
- Accessibility Statement.

Open each changed screenshot at original resolution. Reject loading, clipped, wrong-state, old-brand, mixed-language, blank-field, or horizontal-overflow evidence.

- [ ] **Step 5: Update internal QA documentation**

Append a dated LEANGEL VONIX brand/variants/policies section to `design-qa.md` with screenshot paths, route checks, merchant-fact consistency, English validation, variant evidence limits, policy-source links, accessibility checks, console/overflow results, and the internal reminder that legal/operational review is still required.

- [ ] **Step 6: Run final verification**

Run:

```powershell
npm test
npm run typecheck
npm run build
git diff --check
git status --short
```

Expected: all tests pass, typecheck exits 0, build succeeds with 126 pages, diff check is clean, intended evidence/code is tracked, and only preserved temporary directories remain untracked.

- [ ] **Step 7: Final code review and commit**

Invoke `superpowers:requesting-code-review` with the complete task range. Fix all Critical and Important findings with TDD and re-review until clean.

Commit final QA evidence:

```powershell
git commit -m "test: verify LEANGEL VONIX storefront review surfaces"
```

Do not push.

## Plan Self-Review Result

- Spec coverage: merchant identity, English boundary, brand migration, verified variant selection, footer, Contact, About, Shipping, Returns, Privacy, Terms, Accessibility, FAQ, metadata, browser QA, screenshots, and final review are covered by Tasks 1-6.
- Scope: six independently reviewable vertical tasks; no external-service or visual-redesign work is included.
- Completeness: every behavior-changing task contains concrete interfaces, tests, RED/GREEN commands, implementation details, verification, and commit boundaries.
- Type consistency: `MerchantConfig`, `merchant`, `VerifiedOptionGroup`, `getVerifiedOptionGroups`, `PolicyKey`, `PolicyPageContent`, and English-copy validator names remain consistent across tasks.
- Data safety: sensitive identity/banking fields, raw catalog evidence, images, audit records, and untracked temporary evidence are explicitly protected.
- Legal accuracy: policy content is review-oriented and tied to verified facts/current behavior; the plan makes no approval guarantee and retains counsel/operational review as an internal gate.
