# Task 8 Brief: Remove Unsupported Claims and Development Language Site-Wide

Implement Task 8 from `docs/superpowers/plans/2026-07-13-production-storefront-frontend-implementation.md`. Read the plan's Global Constraints and complete Task 8 section; exact surfaces, forbidden concepts, neutral replacements, metadata, test guard, and commands are binding.

Tasks 1-7 are complete: visitor product surfaces and checkout no longer expose internal/demo copy. Finish the entire visitor source boundary: replace unsupported home/collection claims and broken mood links; remove discoverable account/newsletter/privacy-control/best-seller entry points; make directly accessible unfinished routes neutral and non-interactive; remove unsupported policy/FAQ operational claims; set safe public metadata. Preserve real storefront tone and existing visual direction. Do not delete routes or files.

The forbidden-copy test must distinguish prohibited visitor claims from harmless source-code identifiers or accurate words in unrelated contexts; it must render/inspect real visitor surfaces and avoid brittle tests that merely scan comments. Strict TDD with RED/GREEN, focused tests, full `npm test`, `npm run typecheck`, and one local task commit. Do not stage `.playwright-cli/`, `test-results/`, or unrelated workflow report changes; no push.

Write report to `.superpowers/sdd/task-8-report.md`.
