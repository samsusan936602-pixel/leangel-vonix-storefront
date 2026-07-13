# Next Conversation Prompt

Copy the prompt below into a new Codex conversation and append the next requested task at the end.

```text
Continue development of the LEANGEL VONIX adult craft storefront in D:\codex-project\web8.

First read these files completely before taking implementation action:
1. docs/HANDOFF-LEANGEL-VONIX.md
2. docs/superpowers/specs/2026-07-13-leangel-vonix-brand-variants-policies-design.md
3. docs/superpowers/plans/2026-07-13-leangel-vonix-brand-variants-policies-implementation.md
4. design-qa.md
5. .superpowers/sdd/final-review-fix-report.md

Treat branch codex/adult-craft-store at commit 910188f as the verified baseline. Inspect git status and recent commits before editing. Preserve all user files and the untracked .playwright-cli/ and test-results/ directories. There is no remote or base branch. Do not reinitialize, reset, clean, merge, push, create a pull request, deploy, or add external commercial services unless I explicitly request it.

Current verified baseline:
- npm test: 150/150 passed.
- npm run typecheck: passed.
- npm run build: 126/126 static pages.
- Production Playwright: 3/3 passed.
- Final independent review: ready to merge with no findings.

Maintain these non-negotiable requirements:
- All visitor-facing content is English-only.
- Public brand is LEANGEL VONIX; legal entity is LEANGEL VONIX INC.
- Use only the public merchant facts centralized in src/config/merchant.ts.
- Never expose driver-license, banking, entity-ID, or internal identity evidence.
- Support email and support hours remain unset and must not render.
- U.S.-only service; checkout supports all 50 states plus D.C.
- Return requests are limited to 7 calendar days after delivery, with the approved shipping responsibilities.
- Product variants must be derived only from verified canonical catalog data; never invent variants, stock, prices, materials, or images.
- Cart and checkout must preserve/revalidate canonical variant IDs and SKUs.
- Checkout and confirmation remain browser-local; do not claim payment, server orders, email, inventory, carrier, shipping, or fulfillment side effects.
- Keep the exact four-group footer and complete policy/service pages.
- Preserve the approved mature botanical visual direction and accessibility/reduced-motion behavior.
- Preserve raw catalog/source evidence. Catalog rights remain scraped-pending-license, so public commercial launch is blocked until commercial-use permissions are obtained and recorded.
- Legal and operational review remains required before public launch.

Use @superpowers for the appropriate workflow and @product-design for visual or UX work. For new behavior, use brainstorming before design changes, write a plan for multi-step work, follow TDD, and perform independent review. Run verification proportional to the change; do not claim completion without fresh unit tests, typecheck, build, and browser evidence where relevant.

My next request:
[PASTE THE NEXT TASK HERE]
```
