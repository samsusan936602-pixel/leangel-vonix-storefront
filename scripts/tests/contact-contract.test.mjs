import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createRequire } from "node:module";
import ts from "typescript";

const root = process.cwd();
const read = (file) => readFileSync(join(root, file), "utf8");
const require = createRequire(import.meta.url);

function loadTsModule(file) {
  const filename = join(root, file);
  const output = ts.transpileModule(read(file), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022
    }
  }).outputText;
  const module = { exports: {} };
  const wrapped = new Function("exports", "require", "module", "__filename", "__dirname", output);
  wrapped(module.exports, require, module, filename, root);
  return module.exports;
}

const { contactTopics, validateContactRequest } = loadTsModule("src/lib/contact-contract.ts");
const now = 10_000;

function validInput(overrides = {}) {
  return {
    name: "Jenny Smith",
    email: "jenny@example.com",
    topic: "other",
    orderNumber: "",
    message: "Please help with my request.",
    turnstileToken: "verified-token",
    website: "",
    startedAt: now - 2_000,
    ...overrides
  };
}

function assertFieldError(input, field) {
  const result = validateContactRequest(input, now);
  assert.equal(result.ok, false);
  assert.equal(typeof result.fieldErrors[field], "string");
}

test("exports the fixed contact topic values", () => {
  assert.deepEqual(contactTopics, ["order", "returns", "warranty", "privacy", "accessibility", "other"]);
});

test("accepts every supported topic and rejects unsupported topics", () => {
  for (const topic of contactTopics) {
    const orderNumber = ["order", "returns", "warranty"].includes(topic) ? "ABC123" : "";
    assert.equal(validateContactRequest(validInput({ topic, orderNumber }), now).ok, true, topic);
  }

  assertFieldError(validInput({ topic: "shipping" }), "topic");
});

test("order topics require an order number", () => {
  for (const topic of ["order", "returns", "warranty"]) {
    const result = validateContactRequest(validInput({ topic, orderNumber: "" }), now);
    assert.equal(result.ok, false);
    assert.equal(result.fieldErrors.orderNumber, "Order number is required for this topic.");
  }
});

test("non-order topics allow an empty order number", () => {
  for (const topic of ["privacy", "accessibility", "other"]) {
    assert.equal(validateContactRequest(validInput({ topic, orderNumber: "" }), now).ok, true, topic);
  }
});

test("non-order topics allow an omitted order number", () => {
  for (const topic of ["privacy", "other"]) {
    const input = validInput({ topic });
    delete input.orderNumber;

    const result = validateContactRequest(input, now);
    assert.equal(result.ok, true, topic);
    assert.equal(result.data.orderNumber, "", topic);
  }
});

test("normalizes single-line values and preserves message line breaks", () => {
  const result = validateContactRequest(validInput({
    name: " \u0000Jenny Smith\u007f ",
    email: " jenny\u0000@example.com ",
    topic: " order ",
    orderNumber: " \u0001AB-123\u009f ",
    message: "  First line\nSecond line  ",
    turnstileToken: " token-with-whitespace "
  }), now);

  assert.equal(result.ok, true);
  assert.deepEqual(result.data, {
    name: "Jenny Smith",
    email: "jenny@example.com",
    topic: "order",
    orderNumber: "AB-123",
    message: "First line\nSecond line",
    turnstileToken: "token-with-whitespace"
  });
  assert.equal("website" in result.data, false);
  assert.equal("startedAt" in result.data, false);
});

test("accepts field length boundaries", () => {
  const result = validateContactRequest(validInput({
    name: "N".repeat(100),
    email: `${"e".repeat(242)}@example.com`,
    topic: "order",
    orderNumber: "O".repeat(64),
    message: "M".repeat(5_000),
    turnstileToken: "T".repeat(2_048)
  }), now);

  assert.equal(result.ok, true);
});

test("rejects values outside field length boundaries", () => {
  const cases = [
    ["name", "N", "name"],
    ["name", "N".repeat(101), "name"],
    ["email", `${"e".repeat(243)}@example.com`, "email"],
    ["orderNumber", "AB", "orderNumber", { topic: "order" }],
    ["orderNumber", "O".repeat(65), "orderNumber", { topic: "order" }],
    ["message", "M".repeat(9), "message"],
    ["message", "M".repeat(5_001), "message"],
    ["turnstileToken", "", "turnstileToken"],
    ["turnstileToken", "T".repeat(2_049), "turnstileToken"]
  ];

  for (const [key, value, field, other = {}] of cases) {
    assertFieldError(validInput({ ...other, [key]: value }), field);
  }
});

test("rejects invalid basic email formats", () => {
  for (const email of ["plainaddress", "missing@domain", "@example.com", "has space@example.com", "a@@example.com"]) {
    assertFieldError(validInput({ email }), "email");
  }
});

test("rejects a non-empty honeypot after trimming", () => {
  assertFieldError(validInput({ website: " spam.example " }), "website");
  assert.equal(validateContactRequest(validInput({ website: "   " }), now).ok, true);
});

test("rejects submissions completed in under two seconds", () => {
  assertFieldError(validInput({ startedAt: now - 1_999 }), "startedAt");
  assert.equal(validateContactRequest(validInput({ startedAt: now - 2_000 }), now).ok, true);
});

test("rejects non-object input and invalid field types", () => {
  assert.equal(validateContactRequest(null, now).ok, false);
  assertFieldError(validInput({ startedAt: "8000" }), "startedAt");
  assertFieldError(validInput({ name: 123 }), "name");
});
