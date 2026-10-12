# Task 10 Brief: Real-Browser Storefront QA and Evidence

Implement and execute Task 10 from `docs/superpowers/plans/2026-07-13-production-storefront-frontend-implementation.md`. Read the Global Constraints and complete Task 10 section; exact journey, screenshots, runtime checks, design-QA update, and final commands are binding.

Use the already authorized Playwright CLI/test tooling without adding a project dependency. Serve the verified static export or another production-faithful local target; document the exact server and URLs. Do not use prior screenshots as evidence. Capture fresh desktop and mobile flow evidence, inspect every accepted image, and reject wrong/loading/cropped states.

Carry forward one approved Minor from Task 2: accessible facet counts must use singular `1 result`, plural otherwise. Add a focused failing component test, confirm RED, make the minimal copy fix, confirm GREEN before browser QA.

The checkout is frontend-only by approved design. Browser QA must verify the onsite flow while internal QA clearly records that no external payment/order/email/inventory/fulfillment side effect was tested; this limitation must not be added to visitor UI.

Run browser scenarios for home, collection, product, cart, checkout validation, confirmation, mobile filter/cart keyboard flows, overflow, loaded images, reduced motion, URL restoration, forbidden visitor copy, and console/page errors. Update `design-qa.md`, then run full tests, typecheck, and build. Commit intended Task 10 code/test/QA evidence only; preserve `.playwright-cli/`, `test-results/`, and workflow scratch unstaged; no push.

Write report to `.superpowers/sdd/task-10-report.md`.
