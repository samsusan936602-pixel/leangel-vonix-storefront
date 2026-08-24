import { chromium } from "playwright";

const baseUrl = process.env.PLAYWRIGHT_BASE_URL ?? "http://127.0.0.1:3001";

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.addInitScript(() => {
  window.localStorage.clear();
});

await page.goto(baseUrl, { waitUntil: "networkidle" });
await page.getByRole("button", { name: /Customize/i }).click();
await page.getByLabel("Analytics cookies").check();
await page.getByRole("button", { name: /Save choices/i }).click();
await page.getByRole("button", { name: /Privacy choices/i }).click();
await page.getByRole("button", { name: /Reject optional/i }).click();
const heroShot = await page.locator(".hero").screenshot();
if (heroShot.length < 10000) {
  throw new Error("Hero screenshot appears blank or too small.");
}
await page.locator("main").getByRole("link", { name: /Shop paddles/i }).click();
await page.waitForURL("**/categories/paddles");
await page.locator(".product-card__media").first().click();
await page.waitForURL("**/products/**");
const firstVariantOption = page.locator(".variant-groups button").first();
if (await firstVariantOption.count()) {
  await firstVariantOption.click();
}
await page.getByRole("button", { name: /Add selected variant/i }).click();
await page.getByRole("button", { name: /Added/i }).first().waitFor();
await page.getByRole("button", { name: /Increase quantity/i }).click();
await page.getByRole("button", { name: /Decrease quantity/i }).click();
await page.getByRole("button", { name: /Remove/i }).click();
await page.getByText("No gear added yet").waitFor();
await page.getByRole("button", { name: /Close cart/i }).last().click();
await page.waitForTimeout(1500);
await page.getByRole("button", { name: /Add selected variant/i }).click();
await page.getByRole("link", { name: /Checkout preview/i }).click();
await page.waitForURL("**/checkout");
await page.getByText("No payment is collected. No real order is created. No address validation is performed. No tax is finalized.").waitFor();
await page.getByRole("button", { name: /Continue/i }).click();
await page.getByLabel("First name").fill("Alex");
await page.getByLabel("Last name").fill("Court");
await page.getByLabel("Address").fill("100 Preview Court");
await page.getByLabel("City").fill("Austin");
await page.getByLabel("State").fill("TX");
await page.getByLabel("ZIP code").fill("78701");
await page.getByLabel(/Expedited 2-4 business days/i).check();
await page.getByRole("button", { name: /Continue/i }).click();
await page.getByText("No payment is collected here.").waitFor();
await page.getByRole("button", { name: /Continue/i }).click();
await page.getByRole("button", { name: /Preview only - no order will be placed/i }).waitFor();
await page.getByLabel("Promo code preview").fill("DINK10");
await page.getByRole("button", { name: /Apply code/i }).click();
await page.getByText("DINK10 = 10% off preview").waitFor();

await page.goto(baseUrl, { waitUntil: "networkidle" });
await page.getByRole("button", { name: /Search products/i }).click();
const focusedSearchId = await page.evaluate(() => document.activeElement?.id);
if (focusedSearchId !== "site-search") {
  throw new Error(`Expected search input focus, got ${focusedSearchId || "no active element"}`);
}
await page.locator("#site-search").fill("zzzz-no-match");
await page.getByText("No products match that search.").waitFor();
await page.keyboard.press("Escape");
const focusedAfterEscape = await page.evaluate(() => document.activeElement?.getAttribute("aria-label"));
if (focusedAfterEscape !== "Search products") {
  throw new Error(`Expected focus to return to search trigger, got ${focusedAfterEscape || "no active element"}`);
}
await page.getByRole("button", { name: /Search products/i }).click();
await page.locator("#site-search").fill("carbon");
await page.locator(".search-results a").first().click();
await page.waitForURL("**/products/**");

await page.setViewportSize({ width: 390, height: 844 });
await page.goto(`${baseUrl}/categories/training-kits`, { waitUntil: "networkidle" });
await page.locator(".product-card__media").first().click();
await page.waitForURL("**/products/**");
const mobileStickyCta = page.locator(".mobile-sticky-cta");
if (await mobileStickyCta.isVisible()) {
  throw new Error("Expected the mobile purchase bar to stay hidden on initial load");
}
await page.locator(".pdp__actions").scrollIntoViewIfNeeded();
if (await mobileStickyCta.isVisible()) {
  throw new Error("Expected the mobile purchase bar to stay hidden while the primary actions are visible");
}
await page.mouse.wheel(0, 600);
await page.locator(".mobile-sticky-cta.is-visible").waitFor();
await mobileStickyCta.getByText("Add", { exact: true }).waitFor();

await page.setViewportSize({ width: 1440, height: 900 });
await page.goto(`${baseUrl}/account`, { waitUntil: "networkidle" });
await page.getByRole("tab", { name: /Create account/i }).click();
await page.getByLabel("First name").fill("Alex");
await page.getByLabel("Last name").fill("Court");
await page.getByRole("textbox", { name: /^Email$/i }).fill("alex@example.com");
await page.getByLabel("Password").fill("previewpass");
await page.getByRole("button", { name: /Create account preview/i }).click();
await page.getByText("No real account is created.").waitFor();
await page.getByRole("tab", { name: /^Sign in$/i }).click();
await page.getByRole("textbox", { name: /^Email$/i }).fill("alex@example.com");
await page.getByLabel("Password").fill("previewpass");
await page.getByRole("button", { name: /Sign in preview/i }).click();
await page.getByText("No password is stored.").waitFor();

for (const route of ["/order-status", "/wishlist", "/faq", "/policies/shipping", "/policies/privacy"]) {
  const response = await page.goto(`${baseUrl}${route}`, { waitUntil: "networkidle" });
  if (!response || response.status() >= 400) {
    throw new Error(`Expected ${route} to load, got ${response?.status() ?? "no response"}`);
  }
  await page.locator("main").waitFor();
}

await browser.close();
console.log("Playwright storefront smoke passed.");
