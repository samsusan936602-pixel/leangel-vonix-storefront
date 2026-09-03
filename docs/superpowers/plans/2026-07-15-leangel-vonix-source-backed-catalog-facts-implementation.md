# LEANGEL VONIX Source-Backed Catalog Facts Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use `superpowers:executing-plans` to implement this plan task-by-task. Use `superpowers:test-driven-development` for every behavior change. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Enrich the visitor-safe catalog with factual product descriptions, materials, included items, skill levels, and project times that are explicitly supported by each product's existing canonical source page.

**Architecture:** Keep `src/data/real-catalog.json`, `data/scraped/license-audit.json`, and `public/images` immutable. Store reviewed partial fact records in a new internal `config/catalog-fact-overrides.json`; validate and apply them in a pure Node module before public-catalog projection and content auditing. Source URLs and verification metadata remain internal and are stripped from `src/data/public-catalog.json`.

**Tech Stack:** Node.js ESM, JSON, Vitest, Next.js 15 static export, TypeScript.

## Global Constraints

- Never modify `src/data/real-catalog.json`, `data/scraped/license-audit.json`, or `public/images`.
- Facts must be explicit on the matching official product page; do not infer from an image, category, neighboring product, or general craft knowledge.
- A fact record may be partial. Unknown and inapplicable fields remain absent.
- Do not change price, variant, SKU, availability, source identity, permission, or publication status.
- All 100 products remain `scraped-pending-license`; publication audit remains intentionally nonzero until documentary permissions exist.
- Visitor output remains English-only. Internal source URLs, verification timestamps, and audit state never enter the public bundle.
- Official-page copy is summarized or reduced to short factual phrases; do not copy full source descriptions.
- No staging, commit, push, PR, deployment, publication, or business external service action.

---

### Task 1: Define and validate the fact override boundary

**Files:**
- Create: `scripts/catalog-facts.mjs`
- Create: `scripts/catalog-facts.test.mjs`

**Interfaces:**
- Consumes: raw catalog products and `{ schemaVersion: 1, records: CatalogFactRecord[] }`.
- Produces: `applyCatalogFactOverrides(products, ledger)` and `validateCatalogFactOverrides(products, ledger)`.

- [ ] **Step 1: Write failing tests**

Test one valid partial record and failures for duplicate handles, unknown handles, mismatched canonical source URLs, empty fact payloads, invalid skill levels, empty arrays, non-text values, and replacement of canonical IDs/variants/prices.

- [ ] **Step 2: Verify RED**

Run: `npm test -- scripts/catalog-facts.test.mjs`

Expected: FAIL because `scripts/catalog-facts.mjs` does not exist.

- [ ] **Step 3: Implement the minimal pure validator and merger**

Allowed fact fields are `description`, `tagline`, `skillLevel`, `projectHours`, `materials`, and `includes`. Metadata fields are `handle`, `sourceUrl`, and `verifiedAt`. Merge only allowed fact fields onto a cloned product; reject every malformed record before returning data.

- [ ] **Step 4: Verify GREEN**

Run: `npm test -- scripts/catalog-facts.test.mjs`

Expected: all catalog-fact contract tests pass.

### Task 2: Curate source-backed fact records

**Files:**
- Create: `config/catalog-fact-overrides.json`
- Modify: `docs/catalog-rights-and-content-workflow.md`

**Interfaces:**
- Consumes: the canonical `source.pageUrl` already stored for each raw product and its current official page.
- Produces: deterministic, reviewed partial records accepted by Task 1.

- [ ] **Step 1: Read each canonical official product page**

Use only the exact `source.pageUrl` associated with the handle. Extract explicit composition, box contents, stated audience/difficulty, and active project time. Treat drying, curing, shipping, and delivery durations as non-project time.

- [ ] **Step 2: Create concise fact records**

Each record repeats the exact canonical source URL and an ISO verification timestamp. Descriptions must be concise original summaries or short source-supported factual sentences; lists must contain concrete item/material names. Omit unsupported fields.

- [ ] **Step 3: Validate the complete ledger**

Run: `npm test -- scripts/catalog-facts.test.mjs`

Expected: every record maps uniquely to the matching raw product and no internal metadata can be projected to visitors.

### Task 3: Integrate facts into generation and auditing

**Files:**
- Modify: `scripts/generate-public-catalog.mjs`
- Modify: `scripts/generate-public-catalog.test.mjs`
- Modify: `scripts/catalog-audit.mjs`
- Modify: `scripts/catalog-audit.test.mjs`

**Interfaces:**
- Consumes: the validated effective fact catalog from `applyCatalogFactOverrides`.
- Produces: fact-enriched `src/data/public-catalog.json` and audit counts measured against the same effective facts.

- [ ] **Step 1: Write failing projection and audit tests**

Assert fact fields appear in public products while `sourceUrl`, `verifiedAt`, permission fields, and raw provenance remain absent. Assert audit missing-fact and truncated-copy counts reflect the enriched effective catalog while rights remain pending.

- [ ] **Step 2: Verify RED**

Run: `npm test -- scripts/generate-public-catalog.test.mjs scripts/catalog-audit.test.mjs`

Expected: FAIL because generation and auditing still read unenriched raw products.

- [ ] **Step 3: Apply facts before price projection and audit**

Generate from validated fact-enriched products, then apply the existing 15 price overrides. Audit the same fact-enriched products, but continue reading permissions separately and preserving fail-closed publication behavior.

- [ ] **Step 4: Verify GREEN and regenerate**

Run: `npm test -- scripts/catalog-facts.test.mjs scripts/generate-public-catalog.test.mjs scripts/catalog-audit.test.mjs`

Then run: `npm run catalog:generate-public`

Expected: focused tests pass and the generated visitor catalog contains only approved public fact fields.

### Task 4: Verify the complete storefront boundary

**Files:**
- Generated: `src/data/public-catalog.json`

- [ ] **Step 1: Run catalog and presentation regressions**

Run focused catalog, filtering, product-presentation, cart, checkout, and visitor-copy tests.

- [ ] **Step 2: Run complete gates**

Run `npm test`, `npm run typecheck`, `npm run build`, `npm run catalog:audit`, `npm run catalog:audit:bundle`, and `npm run catalog:audit:publication`.

Expected: tests/type/build/normal/bundle gates pass; build remains 126/126 pages; publication audit exits 1 while 100 rights remain pending.

- [ ] **Step 3: Verify protected and Git boundaries**

Run `git diff --check`, `git diff --exit-code -- src/data/real-catalog.json data/scraped/license-audit.json public/images`, `git diff --cached --exit-code`, and `git status --short --branch`.

Expected: protected and cached diffs are empty; `.playwright-cli/` and `test-results/` remain present; no prohibited Git or deployment action occurred.
