# Quiet Nature Studio — Catalog Filters Handoff

## Start Here

Workspace: `D:\codex-project\web8`

Current branch: `codex/adult-craft-store`

The repository began empty and still has no initial commit. Nearly all project files are user-owned untracked work. Preserve them. Do not reinitialize, reset, clean, checkout, stage, commit, merge, or push unless the user explicitly authorizes that action.

## Approved Next Feature

Implement the approved complete catalog filtering experience for `/shop`:

- Category
- Price band
- Skill level
- Project time
- Material
- URL-backed state
- Active filter chips and Clear all
- Useful empty-result recovery
- Accessible mobile filter drawer

Multiple values inside a filter family use OR; different families use AND. Shopify, inventory, real variants, rating filters, and new assets are out of scope.

## Required Source Documents

Read these before changing code:

1. `docs/superpowers/specs/2026-07-12-catalog-filters-design.md`
2. `docs/superpowers/plans/2026-07-12-catalog-filters-implementation.md`
3. `design-qa.md`
4. The original handoff attachment if it is still available in the new conversation.

Execute the implementation plan task by task with Superpowers `executing-plans` and TDD. Do not skip the RED test run before implementation.

## Verified Baseline on 2026-07-12

- `npm test`: passed.
- `npm run typecheck`: passed.
- `npm run build`: passed.
- Static export generated 126 pages, including 100 product detail pages.
- Branch and workspace matched the original handoff.
- Home and `/shop` rendered successfully in a real Playwright browser at 1440×1000 and 390×844.
- No horizontal overflow was found at 390×844.
- `/shop` console check returned 0 errors and 0 warnings.
- Home initially emitted one Next.js development warning because `/images/hero-studio.png` is the LCP image without `priority`; this is a pre-existing baseline warning, not part of the filter feature.

## Accepted Baseline Screenshots

- `output/playwright/baseline-home-desktop-1440x1000.png`
- `output/playwright/baseline-home-mobile-390x844.png`
- `output/playwright/baseline-shop-desktop-1440x1000.png`
- `output/playwright/baseline-shop-mobile-390x844.png`

The first attempted `/shop` screenshots were rejected because the page retained a deep scroll position; the accepted files listed above were recaptured at the top and visually inspected.

## Important Product and Design Constraints

- Adult Craft Kits for U.S. adults seeking screen-free hobbies.
- Preserve the mature natural-healing, botanical, tactile-paper direction.
- Preserve Forest `#24483A`, Parchment `#F3EEE4`, Dusky Lavender `#8C7A96`, Soft Moss `#A8B395`, Muted Apricot `#D99370`, and Charcoal `#242624`.
- Preserve Cormorant Garamond display type, Manrope UI/body type, and Phosphor Icons.
- Do not introduce child-oriented styling, rainbow colors, glass effects, excessive rounding, generic gradients, CSS drawings, handwritten SVG, emoji assets, or unauthorized imagery.
- Preserve the six existing generated raster assets and all Demo/legal disclosures.
- Keep `prefers-reduced-motion` functional.

## Current Implementation Facts

- `src/components/shop-grid.tsx` currently supports only text search, Beginner-only filtering, and price sorting with local React state.
- `src/components/product-card.tsx` heart buttons are visual-only; Wishlist is not part of this feature.
- `src/lib/catalog.ts` generates 100 unique Demo SKUs: five categories × 20.
- Products expose category, skill level, project-hours text, materials, variant price, Demo rating, and generated Demo image metadata.
- The data currently contains Beginner and Confident beginner products; Intermediate remains a supported model value but may yield zero Demo results.
- `next.config.ts` uses `output: "export"` and unoptimized images.
- Existing tests cover cart and catalog invariants only; there are no committed Playwright E2E files.
- Product Design saved context preflight found no external saved context, so the repository, accepted screenshots, and design QA report are the visual source of truth.

## Tool and Runtime Notes

- Existing dependencies are installed; do not delete `node_modules` or reinstall blindly.
- `pnpm-lock.yaml` and `pnpm-workspace.yaml` exist because pnpm previously avoided a Windows npm `ENOTEMPTY` issue.
- Playwright CLI was authorized by the user and successfully invoked through:

```powershell
npx --yes --package @playwright/cli playwright-cli -s=baseline <command>
```

- The bundled shell wrapper could not run because Windows exposes `bash.exe` but no WSL distribution is installed.
- Screenshot commands needed a 30-second timeout through `run-code`; ordinary CLI screenshots timed out at the default five seconds.
- Start `npm run dev`, wait for Next.js to report `Ready`, and expect the first route compilation to be slow on this machine.

## Mandatory First Commands in the New Conversation

```powershell
Set-Location -LiteralPath 'D:\codex-project\web8'
git status --short
git branch --show-current
npm test
npm run typecheck
```

Then read the approved spec and implementation plan, load Superpowers `executing-plans` and `test-driven-development`, and begin Task 1 with the failing `catalog-filters` test.

## Completion Gate

Do not claim completion until:

- All new and existing tests pass.
- Type checking passes.
- Production build and 126-page static export pass.
- URL restore, chips, Clear all, empty recovery, mobile drawer, Escape/focus restoration, and Back/Forward behavior are verified in Playwright.
- Accepted 1440×1000 and 390×844 screenshots are opened and visually inspected.
- No horizontal overflow or console errors remain.
- `design-qa.md` contains the new evidence.
- Git status is reported accurately and no unauthorized commit has occurred.

## Suggested Opening Prompt for the New Conversation

Use this exact prompt:

> Continue the Quiet Nature Studio catalog-filter feature in `D:\codex-project\web8`. First read `docs/handoff-catalog-filters.md`, `docs/superpowers/specs/2026-07-12-catalog-filters-design.md`, and `docs/superpowers/plans/2026-07-12-catalog-filters-implementation.md`. Use @superpowers executing-plans and TDD, preserve all uncommitted user files, do not commit or push without my explicit approval, and execute the plan beginning with Task 1. Use @product-design to preserve the accepted visual direction and perform the required real-browser QA after implementation.
