import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createRequire } from "node:module";
import ts from "typescript";

const root = process.cwd();
const require = createRequire(import.meta.url);
function loadTsModule(file) {
  const filename = join(root, file);
  const output = ts.transpileModule(readFileSync(filename, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 }
  }).outputText;
  const module = { exports: {} };
  new Function("exports", "require", "module", "__filename", "__dirname", output)(module.exports, require, module, filename, root);
  return module.exports;
}

test("verifies Turnstile with the secret and remote IP", async () => {
  process.env.TURNSTILE_SECRET_KEY = "secret";
  let body;
  const { verifyTurnstile } = loadTsModule("src/lib/contact-security.ts");
  const ok = await verifyTurnstile("token", "203.0.113.2", async (_url, init) => {
    body = String(init.body);
    return new Response(JSON.stringify({ success: true }), { status: 200 });
  });
  assert.equal(ok, true);
  assert.match(body, /secret=secret/);
  assert.match(body, /response=token/);
  assert.match(body, /remoteip=203.0.113.2/);
});

test("limits an IP to five requests per ten minutes", () => {
  const { createContactRateLimiter } = loadTsModule("src/lib/contact-security.ts");
  const limit = createContactRateLimiter();
  for (let i = 0; i < 5; i += 1) assert.equal(limit.check("203.0.113.3", i), true);
  assert.equal(limit.check("203.0.113.3", 9 * 60_000), false);
  assert.equal(limit.check("203.0.113.3", 11 * 60_000), true);
});

test("prefers Cloudflare client IP and falls back to forwarded IP", () => {
  const { getClientIp } = loadTsModule("src/lib/contact-security.ts");
  assert.equal(getClientIp(new Headers({ "cf-connecting-ip": "198.51.100.2", "x-forwarded-for": "198.51.100.3" })), "198.51.100.2");
  assert.equal(getClientIp(new Headers({ "x-forwarded-for": "198.51.100.3, 10.0.0.1" })), "198.51.100.3");
  assert.equal(getClientIp(new Headers()), "unknown");
});
