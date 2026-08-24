import assert from "node:assert/strict";
import test from "node:test";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const read = (file) => readFileSync(join(root, file), "utf8");

test("support email is visibly published on contact page and global footer", () => {
  const contact = read("src/app/contact/page.tsx");
  const layout = read("src/app/layout.tsx");
  for (const source of [contact, layout]) {
    assert.match(source, /support@langorace\.com/);
    assert.match(source, /mailto:support@langorace\.com/);
  }
  assert.doesNotMatch(contact, /does not send email|Preview boundary/);
});

test("contact page exposes the live support form", () => {
  assert.equal(existsSync(join(root, "src/components/ContactForm.tsx")), true);
  const contact = read("src/app/contact/page.tsx");
  const form = read("src/components/ContactForm.tsx");
  assert.match(contact, /<ContactForm/);
  for (const value of ["order", "returns", "warranty", "privacy", "accessibility", "other"]) {
    assert.match(form, new RegExp(`value=\\"${value}\\"`));
  }
  assert.match(form, /\/api\/contact/);
  assert.match(form, /turnstile/i);
  assert.match(form, /requestId/);
});

test("policies publish the support address and email-provider disclosure", () => {
  const policies = read("src/lib/policies.ts");
  assert.match(policies, /support@langorace\.com/);
  assert.match(policies, /Brevo/);
  assert.match(policies, /Cloudflare/);
});
