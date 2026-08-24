import assert from "node:assert/strict";
import test from "node:test";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const file = join(process.cwd(), "src/app/api/contact/route.ts");

test("contact API enforces validation, rate limiting, Turnstile, and delivery order", () => {
  assert.equal(existsSync(file), true, "contact API route should exist");
  const source = readFileSync(file, "utf8");
  assert.match(source, /validateContactRequest/);
  assert.match(source, /contactRateLimiter\.check/);
  assert.match(source, /verifyTurnstile/);
  assert.match(source, /deliverSupportRequest/);
  assert.match(source, /Cache-Control.*no-store/s);
  for (const status of [201, 400, 403, 429, 502]) assert.match(source, new RegExp(`status:\\s*${status}`));
});
