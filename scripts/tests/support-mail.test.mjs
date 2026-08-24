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
  const source = readFileSync(filename, "utf8");
  const output = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true }
  }).outputText;
  const module = { exports: {} };
  new Function("exports", "require", "module", "__filename", "__dirname", output)(module.exports, require, module, filename, root);
  return module.exports;
}

const originalEnv = { ...process.env };
process.env.BREVO_API_KEY = "test-key";
process.env.SUPPORT_FROM_EMAIL = "support@langorace.com";
process.env.SUPPORT_FROM_NAME = "LEANGEL VONIX Support";
process.env.SUPPORT_INBOX_EMAIL = "jennymazak12@gmail.com";

test.after(() => { process.env = originalEnv; });

const request = {
  name: "Jenny Customer",
  email: "customer@example.com",
  topic: "returns",
  orderNumber: "LR-1001",
  message: "The paddle arrived with a damaged edge.\nPlease help.",
  turnstileToken: "verified"
};

test("sends the complete support notification before the customer acknowledgement", async () => {
  const calls = [];
  const fetchImpl = async (url, init) => {
    calls.push({ url, headers: init.headers, body: JSON.parse(init.body) });
    return new Response(JSON.stringify({ messageId: `message-${calls.length}` }), { status: 201 });
  };
  const { deliverSupportRequest } = loadTsModule("src/lib/support-mail.ts");
  const result = await deliverSupportRequest(request, { fetch: fetchImpl, now: new Date("2026-07-14T12:00:00Z"), randomHex: () => "A1B2C3D4" });

  assert.equal(calls.length, 2);
  assert.equal(calls[0].body.sender.email, "support@langorace.com");
  assert.equal(calls[0].body.to[0].email, "jennymazak12@gmail.com");
  assert.equal(calls[0].body.replyTo.email, request.email);
  assert.ok(calls[0].body.textContent.includes(request.message));
  assert.equal(calls[1].body.to[0].email, request.email);
  assert.doesNotMatch(calls[1].body.textContent, new RegExp(request.message.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  assert.equal(result.requestId, "LR-20260714-A1B2C3D4");
  assert.equal(result.acknowledgementDelivered, true);
});

test("fails the request when the internal notification fails", async () => {
  const { deliverSupportRequest } = loadTsModule("src/lib/support-mail.ts");
  await assert.rejects(
    deliverSupportRequest(request, { fetch: async () => new Response("provider error", { status: 500 }), randomHex: () => "A1B2C3D4", logger: { error() {} } }),
    /notification/i
  );
});

test("keeps the request successful when only the acknowledgement fails", async () => {
  let call = 0;
  const fetchImpl = async () => {
    call += 1;
    return call === 1
      ? new Response(JSON.stringify({ messageId: "internal-id" }), { status: 201 })
      : new Response("provider error", { status: 500 });
  };
  const { deliverSupportRequest } = loadTsModule("src/lib/support-mail.ts");
  const result = await deliverSupportRequest(request, { fetch: fetchImpl, randomHex: () => "A1B2C3D4", logger: { error() {} } });
  assert.equal(result.notificationMessageId, "internal-id");
  assert.equal(result.acknowledgementDelivered, false);
});
