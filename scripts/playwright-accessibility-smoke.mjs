import { chromium } from "playwright";

const baseUrl = process.env.PLAYWRIGHT_BASE_URL ?? "http://127.0.0.1:3001";

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

await page.goto(baseUrl, { waitUntil: "networkidle" });
await page.getByRole("button", { name: /Customize/i }).focus();
await page.keyboard.press("Enter");
await page.getByLabel("Analytics cookies").focus();
await page.keyboard.press("Space");
await page.getByRole("button", { name: /Save choices/i }).focus();
await page.keyboard.press("Enter");

await page.getByRole("button", { name: /Search products/i }).focus();
await page.keyboard.press("Enter");
await page.waitForFunction(() => document.activeElement?.id === "site-search");
await page.keyboard.press("Escape");
assert(
  (await page.evaluate(() => document.activeElement?.getAttribute("aria-label"))) === "Search products",
  "Search trigger should regain focus after Escape."
);

await page.setViewportSize({ width: 390, height: 844 });
await page.getByRole("button", { name: /Open menu/i }).focus();
await page.keyboard.press("Enter");
await page.getByRole("button", { name: /Close menu/i }).waitFor();
await page.getByRole("button", { name: /Close menu/i }).focus();
await page.keyboard.press("Escape");
assert(
  (await page.evaluate(() => document.activeElement?.getAttribute("aria-label"))) === "Open menu",
  "Mobile menu trigger should regain focus after Escape."
);

await page.setViewportSize({ width: 1440, height: 900 });
await page.goto(`${baseUrl}/products/carbon-rally-pro-paddle`, { waitUntil: "networkidle" });
const firstVariant = page.locator(".variant-groups button").first();
if (await firstVariant.count()) {
  await firstVariant.focus();
  await page.keyboard.press("Space");
}
await page.getByRole("button", { name: /Add selected variant/i }).focus();
await page.keyboard.press("Enter");
await page.getByLabel("Cart drawer").waitFor();
await page.getByRole("button", { name: /Increase quantity/i }).focus();
await page.keyboard.press("Enter");
await page.keyboard.press("Escape");

await page.goto(`${baseUrl}/account`, { waitUntil: "networkidle" });
await page.getByRole("tab", { name: /Create account/i }).focus();
await page.keyboard.press("Enter");
assert(
  await page.getByRole("tab", { name: /Create account/i }).getAttribute("aria-selected") === "true",
  "Create account tab should activate by keyboard."
);

await page.goto(`${baseUrl}/checkout`, { waitUntil: "networkidle" });
await page.getByRole("button", { name: /Continue/i }).focus();
await page.keyboard.press("Enter");
assert(
  await page.getByRole("tab", { name: /Shipping/i }).getAttribute("aria-selected") === "true",
  "Checkout Continue should advance to Shipping."
);

const reduced = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await reduced.emulateMedia({ reducedMotion: "reduce" });
await reduced.goto(baseUrl, { waitUntil: "networkidle" });
assert(await reduced.locator(".hero h1").isVisible(), "Hero content should remain visible with reduced motion.");
assert(
  await reduced.evaluate(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches),
  "Reduced motion media query should be active."
);

await browser.close();
console.log("Playwright accessibility smoke passed.");
