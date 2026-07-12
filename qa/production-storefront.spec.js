const { test, expect } = require("@playwright/test");

const baseURL = process.env.QA_BASE_URL || "http://localhost:3001";
const forbidden = /demo|pre-launch|pending license|usage permission|placeholder|future service|original product page|best sellers|most-loved/i;
test.setTimeout(120_000);

function runtimeErrors(page) {
  const errors = [];
  page.on("console", (message) => { if (message.type() === "error") errors.push(`console: ${message.text()}`); });
  page.on("pageerror", (error) => errors.push(`page: ${error.message}`));
  return errors;
}

async function assertPageHealth(page) {
  await expect(page.locator("body")).not.toContainText(forbidden);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
  const images = await page.locator("img:visible").evaluateAll((nodes) => nodes
    .filter((image) => {
      const bounds = image.getBoundingClientRect();
      return bounds.bottom > 0 && bounds.top < window.innerHeight;
    })
    .map((image) => ({ complete: image.complete, width: image.naturalWidth, height: image.naturalHeight })));
  expect(images.every((image) => image.complete && image.width > 0 && image.height > 0)).toBe(true);
}

test("desktop storefront journey and production evidence", async ({ page }) => {
  const errors = runtimeErrors(page);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.emulateMedia({ reducedMotion: "reduce" });

  await page.goto(baseURL, { waitUntil: "networkidle" });
  await expect(page.getByText("FEATURED PROJECTS")).toBeVisible();
  await assertPageHealth(page);
  await page.screenshot({ path: "qa/screenshots/production-home-1440x1000.png" });

  await page.goto(`${baseURL}/shop?category=bookbinding`, { waitUntil: "networkidle" });
  await expect(page.getByRole("checkbox", { name: "Bookbinding" })).toBeChecked();
  const restoredURL = page.url();
  await page.goto(`${baseURL}/about`, { waitUntil: "networkidle" });
  await page.goBack({ waitUntil: "networkidle" });
  await expect(page).toHaveURL(restoredURL);
  await expect(page.getByRole("checkbox", { name: "Bookbinding" })).toBeChecked();
  await page.goForward({ waitUntil: "networkidle" });
  await page.goBack({ waitUntil: "networkidle" });
  await expect(page).toHaveURL(restoredURL);
  await page.goto(`${baseURL}/shop`, { waitUntil: "networkidle" });
  await expect(page.locator(".product-card")).toHaveCount(24);
  await expect(page.locator(".product-card:not(:has(.quick-add)) .quick-add")).toHaveCount(0);
  await assertPageHealth(page);
  await page.screenshot({ path: "qa/screenshots/production-shop-1440x1000.png" });

  const productHref = await page.locator(".product-card a").first().getAttribute("href");
  await page.goto(`${baseURL}${productHref}`, { waitUntil: "networkidle" });
  await assertPageHealth(page);
  await page.screenshot({ path: "qa/screenshots/production-product-1440x1000.png" });

  await page.goto(`${baseURL}/shop`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: /quick add/i }).first().click();
  const cart = page.getByRole("dialog", { name: "Shopping cart" });
  await expect(cart).toBeVisible();
  await expect(cart).not.toContainText(/USD.*AUD|AUD.*USD/);
  await page.screenshot({ path: "qa/screenshots/production-cart-1440x1000.png" });
  await cart.getByRole("link", { name: /continue to checkout/i }).click();
  await expect(page.getByRole("button", { name: /place order/i })).toBeVisible();
  await assertPageHealth(page);
  await page.screenshot({ path: "qa/screenshots/production-checkout-1440x1000.png" });

  await page.getByRole("button", { name: /place order/i }).click();
  await expect(page.getByRole("textbox", { name: "Email" })).toBeFocused();
  await expect(page.getByText("Enter a valid email address.")).toBeVisible();
  await page.getByRole("textbox", { name: "Email" }).fill("maker@example.com");
  await page.getByRole("textbox", { name: "First name" }).fill("Quiet");
  await page.getByRole("textbox", { name: "Last name" }).fill("Maker");
  await page.getByRole("textbox", { name: "Address" }).fill("123 Forest Lane");
  await page.getByRole("textbox", { name: "City" }).fill("Boulder");
  await page.getByRole("combobox", { name: "State" }).selectOption("CO");
  await page.getByRole("textbox", { name: "ZIP code" }).fill("80301");
  await page.getByRole("button", { name: /place order/i }).click();
  await expect(page.getByRole("heading", { name: "Order confirmed" })).toBeVisible();
  await expect(page.locator("body")).not.toContainText(/paid|email sent|shipped|reserved|fulfilled/i);
  await page.screenshot({ path: "qa/screenshots/production-confirmation-1440x1000.png" });
  expect(errors).toEqual([]);
});

test("mobile filter and cart keyboard flow and production evidence", async ({ page }) => {
  const errors = runtimeErrors(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(`${baseURL}/shop`, { waitUntil: "networkidle" });
  const filterTrigger = page.getByRole("button", { name: "Open mobile filters" });
  await filterTrigger.click();
  const filterDialog = page.getByRole("dialog", { name: "Filter kits" });
  await expect(filterDialog).toBeVisible();
  expect(await page.evaluate(() => document.body.style.overflow)).toBe("hidden");
  await page.keyboard.press("Shift+Tab");
  await expect(filterDialog).toContainText("Filter kits");
  await page.keyboard.press("Escape");
  await expect(filterTrigger).toBeFocused();
  expect(await page.evaluate(() => document.body.style.overflow)).toBe("");
  await assertPageHealth(page);
  await page.screenshot({ path: "qa/screenshots/production-shop-390x844.png" });

  await page.getByRole("button", { name: /quick add/i }).first().click();
  const cart = page.getByRole("dialog", { name: "Shopping cart" });
  await expect(cart).toBeVisible();
  const cartBounds = await cart.boundingBox();
  expect(cartBounds.x).toBeGreaterThanOrEqual(0);
  expect(cartBounds.x + cartBounds.width).toBeLessThanOrEqual(390);
  expect(await page.evaluate(() => document.body.style.overflow)).toBe("hidden");
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  await expect(cart).toBeVisible();
  await page.screenshot({ path: "qa/screenshots/production-cart-390x844.png" });
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: /cart with 1 items/i })).toBeFocused();
  expect(await page.evaluate(() => document.body.style.overflow)).toBe("");
  await assertPageHealth(page);
  expect(errors).toEqual([]);
});

test("reduced motion disables transition duration", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${baseURL}/shop`, { waitUntil: "networkidle" });
  const durations = await page.locator(".product-card, .catalog-filter-mobile-trigger").evaluateAll((nodes) => nodes.flatMap((node) => getComputedStyle(node).transitionDuration.split(",")));
  expect(durations.every((duration) => Number.parseFloat(duration) === 0)).toBe(true);
});
