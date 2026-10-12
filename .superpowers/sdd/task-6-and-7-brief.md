# Combined Task 6 + Task 7 Brief

Implement Task 6, **Frontend Checkout Domain and Local Commerce Adapter**, together with Task 7, **Checkout Form and Browser-Session Confirmation**, from `docs/superpowers/plans/2026-07-13-production-storefront-frontend-implementation.md`. Read only the plan's Global Constraints and the complete Task 6 and Task 7 sections; exact interfaces, tests, visitor-copy limits, styles, and commands are binding.

They are combined so the `CommerceAdapter` signature change and its checkout consumer land in one compiling commit. Dependencies are complete: currency-safe validated cart, safe Zustand hydration, accessible cart drawer, `CartLine.currencyCode`, and remove/clear behavior.

Build pure checkout validation/quote/confirmation types, replace the local adapter contract, then implement controlled accessible fields, first-invalid focus, guarded frontend submission, sessionStorage confirmation, currency formatting, and no tax/payment/email/inventory/fulfillment claims. Remove existing development/demo/payment-placeholder copy. Preserve frontend-only behavior and static export; do not add services or dependencies.

Follow strict TDD with verified RED/GREEN for both pure domain and component behavior. Run focused tests, full `npm test`, `npm run typecheck`, and one local combined-task commit. Do not stage `.playwright-cli/`, `test-results/`, or unrelated workflow report changes; no push.

Write report to `.superpowers/sdd/task-6-and-7-report.md`.
