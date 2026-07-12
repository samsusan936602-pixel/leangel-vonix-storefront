const { test, expect } = require("@playwright/test");

const baseURL = process.env.QA_BASE_URL || "http://localhost:3001";
test.setTimeout(90_000);

function captureRuntimeErrors(page) {
  const errors = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(`console: ${message.text()}`);
  });
  page.on("pageerror", (error) => errors.push(`page: ${error.message}`));
  return errors;
}

test("desktop catalog filters, URL restoration, history, empty state, and sourced detail", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  const errors = captureRuntimeErrors(page);
  await page.goto(`${baseURL}/shop`, { waitUntil: "domcontentloaded" });
  await expect(page.getByText("100 thoughtfully curated kits")).toBeVisible();
  await expect(page.locator(".product-card")).toHaveCount(100);

  const desktopFilterButton = page.locator(".catalog-filter-trigger");
  await page.waitForTimeout(1500);
  await desktopFilterButton.click();
  await expect(desktopFilterButton).toHaveAttribute("aria-expanded", "true");
  await page.getByRole("checkbox", { name: "Bookbinding" }).check();
  await expect(page).toHaveURL(/category=bookbinding/);
  await expect(page.locator(".product-card")).toHaveCount(20);

  const filteredURL = page.url();
  await page.goto(`${baseURL}/about`, { waitUntil: "domcontentloaded" });
  await page.goBack();
  await expect(page).toHaveURL(filteredURL);
  await expect(page.getByRole("checkbox", { name: "Bookbinding" })).toBeChecked();

  await page.getByRole("textbox", { name: "Search this collection" }).fill("no-real-product-matches-this");
  await expect(page.getByText(/no kits found/i)).toBeVisible();
  await page.getByRole("button", { name: "Clear all filters" }).click();
  await expect(page).toHaveURL(`${baseURL}/shop`);
  await expect(page.locator(".product-card")).toHaveCount(100);

  const productHref = await page.locator(".product-card").first().locator("a").last().getAttribute("href");
  await page.goto(`${baseURL}${productHref}`, { waitUntil: "domcontentloaded" });
  await expect(page.getByText(/usage permission pending before launch/i)).toBeVisible();
  await expect(page.getByRole("link", { name: "View original product page" })).toHaveAttribute("href", /^https:\/\//);
  await expect(page.getByText(/generated demo photography|demo reviews/i)).toHaveCount(0);
  await page.screenshot({ path: "qa/screenshots/real-catalog-1440x1000.png", fullPage: true });

  const overflow = await page.evaluate(() => ({ document: document.documentElement.scrollWidth - document.documentElement.clientWidth, body: document.body.scrollWidth - document.body.clientWidth }));
  expect(overflow.document).toBeLessThanOrEqual(0);
  expect(overflow.body).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});

test("mobile drawer keyboard flow and overflow", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errors = captureRuntimeErrors(page);
  await page.goto(`${baseURL}/shop?category=clay`, { waitUntil: "domcontentloaded" });
  await expect(page.locator(".product-card")).toHaveCount(20);

  const trigger = page.getByRole("button", { name: "Open mobile filters" });
  await trigger.click();
  await expect(page.getByRole("dialog", { name: "Filter kits" })).toBeVisible();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "Filter kits" })).toHaveCount(0);
  await expect(trigger).toBeFocused();

  await trigger.click();
  await page.getByRole("checkbox", { name: "Clay Craft" }).uncheck();
  await page.getByRole("checkbox", { name: "Embroidery" }).check();
  await page.getByRole("button", { name: /show 20 kits/i }).click();
  await expect(page).toHaveURL(/category=embroidery/);
  await expect(page.locator(".product-card")).toHaveCount(20);
  await page.waitForFunction(() => [...document.querySelectorAll(".product-card img")].slice(0, 4).every((image) => image.complete && image.naturalWidth > 0));
  await page.screenshot({ path: "qa/screenshots/real-catalog-390x844.png" });

  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});
