# Catalog Rights and Content Workflow

## Current measured state

The current internal audit covers 100 sourced products:

- 100 of 100 remain `scraped-pending-license`;
- 0 have truncated public copy after source-backed summaries were reviewed;
- 16 lack an explicit material fact on their matching source page;
- 0 lack an explicit included-item or product-format fact;
- 43 lack a source-supported applicable skill level;
- 96 lack a source-supported active project time.

These are internal review facts. They are not visitor-facing product claims.

## Permission rule

Only documentary commercial-use permission may change a product's rights status. A valid internal permission record must identify the canonical product handle and separately include all three scopes:

- `copy`;
- `image`;
- `commercial-publication`.

The record must also contain a non-empty evidence reference, reviewer name, and ISO review timestamp. Missing or incomplete records mean pending; they never imply approval.

Evidence references stay internal. They must not contain or link to driver-license data, banking data, entity IDs, private identity evidence, or other sensitive personal records.

## Content rule

Reviewed public facts live in `config/catalog-fact-overrides.json`. Every record identifies the canonical product handle, repeats that product's exact official `source.pageUrl`, and records an ISO verification timestamp. The generator validates the complete ledger before projecting only the allowed public fact fields into `src/data/public-catalog.json`; source URLs and verification metadata remain internal.

Facts may be recorded only when the matching official page explicitly supports them. Concise descriptions are original factual summaries rather than copied source-page marketing text. Materials and included-item lists contain concrete source-supported nouns. Skill levels are recorded only when the page states a beginner/easy or intermediate audience. Active making time is kept separate from drying, curing, shipping, and delivery time.

Missing or inapplicable product facts remain omitted. They are not filled with category defaults or inferred from images, neighboring products, general craft knowledge, or unsupported assumptions. Price, SKU, variant, availability, source identity, permission, and publication status are outside the fact override boundary.

Run the normal internal report with:

```powershell
npm run catalog:audit
```

Run the publication gate with:

```powershell
npm run catalog:audit:publication
```

The publication command is expected to fail while permissions remain pending. It is a launch gate, not a storefront defect.

## Launch boundary

Commercial publication remains blocked until the publication audit passes and legal and operational owners separately approve the catalog rights, merchant facts, policies, customer-care processes, and launch operations.
