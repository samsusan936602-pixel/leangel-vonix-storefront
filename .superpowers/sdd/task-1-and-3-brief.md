# Combined Task 1 + Task 3 Brief

Implement Task 1, **Visitor-Safe Catalog and Purchasability Policy**, together with Task 3, **Honest Product Cards and Product Details**, from `docs/superpowers/plans/2026-07-13-production-storefront-frontend-implementation.md`.

Read only those two task sections plus the plan's Global Constraints. Their code snippets, exact file lists, interfaces, RED/GREEN commands, and acceptance requirements are binding. They are combined because changing the `Product` boundary without updating its card/detail consumers would leave an unbuildable intermediate commit.

## Required deliverable

- Create `src/lib/catalog-public.ts` and `src/lib/catalog-public.test.ts`.
- Split internal `CatalogProduct` from visitor-safe `Product` in `src/lib/types.ts`.
- Keep raw catalog records private to catalog/internal testing and export projected visitor-safe products from `src/lib/catalog.ts`.
- Implement and test `toPublicProduct`, `canAddToCart`, `getCatalogCurrencies`, and `deriveCatalogFacets`.
- Update `src/components/product-card.tsx` and `src/components/product-detail.tsx` to use the shared purchasability policy and remove provenance, review, and non-functional Wishlist UI.
- Update `src/components/product-presentation.test.tsx` with the Task 3 visitor-surface invariants.
- Follow strict TDD and capture exact RED and GREEN evidence.
- Run the focused tests, the full `npm test` suite, and `npm run typecheck` before committing.
- Commit only the files in this combined task with a clear task-scoped commit message.
- Do not touch data JSON, images, audit evidence, unrelated components, or external services.

## Repository constraints

Work in `D:\codex-project\web8` on branch `codex/adult-craft-store`. Preserve `.playwright-cli/` and `test-results/`; do not stage them. Do not push, merge, create a branch, or create a PR.

Write the full implementation report, including RED/GREEN output, files changed, commit SHA, and self-review, to `.superpowers/sdd/task-1-and-3-report.md`.
