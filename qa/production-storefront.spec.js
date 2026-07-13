const { test, expect } = require("@playwright/test");

const baseURL = process.env.QA_BASE_URL || "http://localhost:3001";
const forbidden = /demo|pre-launch|pending license|usage permission|placeholder|future service|original product page|best sellers|most-loved|before launch|backend|taxes calculated/i;
const legacyIdentity = /Quiet Nature|QNS/i;
const nonEnglish = /[\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF]|(?:\u00E2\u20AC|\u00C3.|\u00EF\u00BF\u00BD|\uFFFD)/;
const merchant = {
  legalName: "LEANGEL VONIX INC",
  address: "909 Nocturne Dr, Salt Lake City, UT 84116, United States",
  phone: "654-654-9889",
  phoneHref: "tel:+16546549889",
};
const footerRoutes = [
  ["All Products", "/shop"], ["Crochet", "/shop/crochet"], ["Embroidery", "/shop/embroidery"],
  ["Painting", "/shop/painting"], ["Clay Craft", "/shop/clay"], ["Bookbinding", "/shop/bookbinding"],
  ["Contact", "/contact"], ["Frequently Asked Questions", "/faq"], ["Shipping Policy", "/policies/shipping"], ["Returns and Refunds", "/policies/refund"],
  ["Accessibility Statement", "/accessibility"], ["Privacy Policy", "/policies/privacy"], ["Terms of Use", "/policies/terms"],
  ["About LEANGEL VONIX", "/about"],
];
const reviewRoutes = [
  { route: "/contact", heading: "How can we help?", screenshot: "production-contact-1440x1000.png", factSelectors: [".merchant-details strong", { selector: ".merchant-details > p:first-of-type", expectedLines: [merchant.legalName, merchant.address] }, 'a[href^="tel:"]'] },
  { route: "/faq", heading: "Frequently asked questions", factSelectors: [".policy-contact > strong", ".policy-contact > span", '.policy-contact > a[href^="tel:"]'] },
  { route: "/policies/shipping", heading: "Shipping Policy", screenshot: "production-shipping-1440x1000.png", factSelectors: [".policy-contact > strong", ".policy-contact > span", '.policy-contact > a[href^="tel:"]'] },
  { route: "/policies/refund", heading: "Returns and Refunds", screenshot: "production-returns-1440x1000.png", factSelectors: [".policy-contact > strong", ".policy-contact > span", '.policy-contact > a[href^="tel:"]'] },
  { route: "/policies/privacy", heading: "Privacy Policy", screenshot: "production-privacy-1440x1000.png", factSelectors: [".policy-contact > strong", ".policy-contact > span", '.policy-contact > a[href^="tel:"]'] },
  { route: "/policies/terms", heading: "Terms of Use", screenshot: "production-terms-1440x1000.png", factSelectors: [".policy-contact > strong", ".policy-contact > span", '.policy-contact > a[href^="tel:"]'] },
  { route: "/accessibility", heading: "Accessibility statement", screenshot: "production-accessibility-1440x1000.png", factSelectors: [".policy-contact > strong", ".policy-contact > span", '.policy-contact > a[href^="tel:"]'] },
  { route: "/about", heading: "Make room for making.", factSelectors: [".about-company > h2", ".about-company > p:nth-of-type(2)", '.about-company > a[href^="tel:"]'] },
];
test.setTimeout(120_000);

function runtimeErrors(page) {
  const errors = [];
  page.on("console", (message) => { if (message.type() === "error") errors.push(`console: ${message.text()}`); });
  page.on("pageerror", (error) => errors.push(`page: ${error.message}`));
  return errors;
}

async function assertNoBlankSupportFields(locator) {
  const lines = (await locator.innerText()).split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  expect(lines.some((line) => /^(?:(?:support )?email|support hours):?$/i.test(line))).toBe(false);
}

async function assertExactMerchantFacts(page, routeContent, selectors) {
  const expected = [merchant.legalName, merchant.address, merchant.phone];
  for (let index = 0; index < selectors.length; index += 1) {
    const fieldSpec = typeof selectors[index] === "string" ? { selector: selectors[index] } : selectors[index];
    const field = routeContent.locator(fieldSpec.selector);
    await expect(field).toHaveCount(1);
    if (fieldSpec.expectedLines) {
      const lines = (await field.innerText()).split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
      expect(lines).toEqual(fieldSpec.expectedLines);
    } else {
      await expect(field).toHaveText(expected[index]);
    }
  }
  const phoneLinks = routeContent.locator('a[href^="tel:"]');
  await expect(phoneLinks).toHaveCount(1);
  await expect(phoneLinks).toHaveAttribute("href", merchant.phoneHref);
  const routeLines = (await routeContent.innerText()).split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  for (const fact of expected) expect(routeLines.filter((line) => line === fact)).toHaveLength(1);
  await assertNoBlankSupportFields(routeContent);
  await assertNoBlankSupportFields(page.locator("body"));
}

async function assertPageHealth(page) {
  await expect(page.locator("body")).not.toContainText(forbidden);
  await expect(page.locator("body")).not.toContainText(legacyIdentity);
  const visibleText = await page.locator("body").innerText();
  expect(visibleText).not.toMatch(nonEnglish);
  const visitorBoundaryValues = await page.evaluate(() => [
    document.title,
    ...Array.from(document.querySelectorAll('meta[name="description"], [aria-label], [alt], [title], [placeholder]')).flatMap((node) =>
      ["content", "aria-label", "alt", "title", "placeholder"].flatMap((attribute) => {
        const value = node.getAttribute(attribute);
        return value === null ? [] : [value];
      })),
  ]);
  for (const value of visitorBoundaryValues) {
    expect(value).not.toMatch(nonEnglish);
    expect(value).not.toMatch(legacyIdentity);
  }
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
  let visibleImages = [];
  try {
    await expect.poll(async () => {
      visibleImages = await page.locator("img:visible").evaluateAll((nodes) => nodes
        .filter((image) => {
          const bounds = image.getBoundingClientRect();
          return bounds.bottom > 0 && bounds.top < window.innerHeight;
        })
        .map((image) => ({
          src: image.currentSrc || image.src,
          alt: image.alt,
          complete: image.complete,
          width: image.naturalWidth,
          height: image.naturalHeight,
        })));
      return visibleImages.every((image) => image.complete && image.width > 0 && image.height > 0);
    }, { message: `visible images should load on ${page.url()}`, timeout: 5_000 }).toBe(true);
  } catch (error) {
    const failedImages = visibleImages.filter((image) => !image.complete || image.width <= 0 || image.height <= 0);
    throw new Error(`Visible images failed to load on ${page.url()}: ${JSON.stringify(failedImages)}\n${error.message}`);
  }
}

async function assertBrandAndFooter(page) {
  const footer = page.locator("footer");
  await expect(page.locator("header")).toContainText("LEANGEL VONIX");
  await expect(footer).toContainText("LEANGEL VONIX");
  await expect(page.locator("header")).not.toContainText(legacyIdentity);
  await expect(footer).not.toContainText(legacyIdentity);
  await assertNoBlankSupportFields(footer);
}

async function expectHorizontalBounds(page, locator) {
  const bounds = await locator.boundingBox();
  const viewport = page.viewportSize();
  expect(bounds).not.toBeNull();
  expect(bounds.x).toBeGreaterThanOrEqual(0);
  expect(bounds.x + bounds.width).toBeLessThanOrEqual(viewport.width);
}

async function expectWithinViewport(page, locator) {
  const bounds = await locator.boundingBox();
  const viewport = page.viewportSize();
  expect(bounds).not.toBeNull();
  expect(bounds.x).toBeGreaterThanOrEqual(0);
  expect(bounds.y).toBeGreaterThanOrEqual(0);
  expect(bounds.x + bounds.width).toBeLessThanOrEqual(viewport.width);
  expect(bounds.y + bounds.height).toBeLessThanOrEqual(viewport.height);
}

async function expectFocusTrapWrap(page, dialog) {
  const selector = 'button:not([disabled]), input:not([disabled]), select:not([disabled]), [href], [tabindex]:not([tabindex="-1"])';
  await expect.poll(() => dialog.evaluate((node) => node.contains(document.activeElement))).toBe(true);
  await expect.poll(() => dialog.evaluate((node, focusableSelector) => document.activeElement === node.querySelector(focusableSelector), selector)).toBe(true);
  await page.keyboard.press("Shift+Tab");
  await expect.poll(() => dialog.evaluate((node, focusableSelector) => {
    const focusable = [...node.querySelectorAll(focusableSelector)];
    return node.contains(document.activeElement) && document.activeElement === focusable.at(-1);
  }, selector)).toBe(true);
  await page.keyboard.press("Tab");
  await expect.poll(() => dialog.evaluate((node, focusableSelector) => document.activeElement === node.querySelector(focusableSelector), selector)).toBe(true);
}

async function expectWheelScrollLocked(page) {
  const before = await page.evaluate(() => window.scrollY);
  await page.mouse.wheel(0, 600);
  await page.waitForTimeout(100);
  expect(await page.evaluate(() => window.scrollY)).toBe(before);
}

test("desktop storefront journey and production evidence", async ({ page }) => {
  const errors = runtimeErrors(page);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.emulateMedia({ reducedMotion: "reduce" });

  await page.goto(baseURL, { waitUntil: "networkidle" });
  await expect(page.getByText("FEATURED PROJECTS")).toBeVisible();
  await assertBrandAndFooter(page);
  await assertPageHealth(page);
  await page.screenshot({ path: "qa/screenshots/production-home-1440x1000.png" });

  const footer = page.locator("footer");
  await footer.scrollIntoViewIfNeeded();
  await expect(footer.locator("nav.footer-group > h3")).toHaveText(["Shop", "Customer Care", "Legal", "Company"]);
  await expect(footer.getByRole("navigation", { name: "Shop" }).getByRole("link")).toHaveText(["All Products", "Crochet", "Embroidery", "Painting", "Clay Craft", "Bookbinding"]);
  await expect(footer.getByRole("navigation", { name: "Customer Care" }).getByRole("link")).toHaveText(["Contact", "Frequently Asked Questions", "Shipping Policy", "Returns and Refunds", "Accessibility Statement"]);
  await expect(footer.getByRole("navigation", { name: "Legal" }).getByRole("link")).toHaveText(["Privacy Policy", "Terms of Use"]);
  await expectHorizontalBounds(page, footer);
  await page.screenshot({ path: "qa/screenshots/production-footer-1440x1000.png" });

  for (const [label, href] of footerRoutes) {
    await page.goto(baseURL, { waitUntil: "domcontentloaded" });
    const link = page.locator("footer").getByRole("link", { name: label, exact: true });
    await expect(link).toHaveAttribute("href", href);
    const response = await page.goto(`${baseURL}${href}`, { waitUntil: "networkidle" });
    expect(response?.status()).toBeLessThan(400);
    await expect(page.locator("body")).not.toContainText(/404|directory listing|index of \/|this page could not be found/i);
    await assertPageHealth(page);
  }

  for (const { route, heading, screenshot, factSelectors } of reviewRoutes) {
    const response = await page.goto(`${baseURL}${route}`, { waitUntil: "networkidle" });
    expect(response?.status()).toBeLessThan(400);
    await expect(page.getByRole("heading", { level: 1, name: heading })).toBeVisible();
    const routeContent = page.locator("#main > :first-child");
    await assertExactMerchantFacts(page, routeContent, factSelectors);
    await assertBrandAndFooter(page);
    await assertPageHealth(page);
    if (screenshot) await page.screenshot({ path: `qa/screenshots/${screenshot}`, fullPage: true });
  }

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
  const unavailableCard = page.locator(".product-card").filter({ has: page.getByRole("heading", { name: "Victoria Sponge" }) });
  await expect(unavailableCard).toHaveCount(1);
  await expect(unavailableCard).toContainText("Unavailable");
  await expect(unavailableCard.getByRole("button", { name: /quick add/i })).toHaveCount(0);
  await assertPageHealth(page);
  const productImages = page.locator(".product-card img");
  await expect.poll(() => productImages.count()).toBeGreaterThanOrEqual(4);
  await expect.poll(() => productImages.evaluateAll((images) => images.slice(0, 4)
    .map((image) => image.complete && image.naturalWidth > 0 && image.naturalHeight > 0)))
    .toEqual([true, true, true, true]);
  await page.waitForTimeout(250);
  await page.screenshot({ path: "qa/screenshots/production-shop-1440x1000.png" });

  const productHref = await page.locator(".product-card a").first().getAttribute("href");
  await page.goto(`${baseURL}${productHref}`, { waitUntil: "networkidle" });
  await assertPageHealth(page);
  await page.screenshot({ path: "qa/screenshots/production-product-1440x1000.png", fullPage: true });

  await page.goto(`${baseURL}/shop`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: /quick add/i }).first().click();
  const cart = page.getByRole("dialog", { name: "Shopping cart" });
  await expect(cart).toBeVisible();
  await expect(cart).not.toContainText(/USD.*AUD|AUD.*USD/);
  await page.screenshot({ path: "qa/screenshots/production-cart-1440x1000.png" });
  await cart.getByRole("link", { name: /continue to checkout/i }).click();
  const placeOrder = page.getByRole("button", { name: /place order/i });
  await expect(placeOrder).toBeVisible();
  await assertPageHealth(page);
  await placeOrder.scrollIntoViewIfNeeded();
  await expectWithinViewport(page, placeOrder);
  await page.locator(".brand").focus();
  await expect(page.locator(".skip-link")).not.toBeFocused();
  await expect.poll(() => page.locator(".skip-link").evaluate((link) => getComputedStyle(link).top)).toBe("-50px");
  await page.screenshot({
    path: "qa/screenshots/production-checkout-1440x1000.png",
    fullPage: true,
    // Chromium can composite a negatively positioned fixed link into full-page captures.
    style: ".skip-link:not(:focus) { visibility: hidden !important; }",
  });

  await placeOrder.click();
  await expect(page.getByRole("textbox", { name: "Email" })).toBeFocused();
  await expect(page.getByText("Enter a valid email address.")).toBeVisible();
  await page.getByRole("textbox", { name: "Email" }).fill("maker@example.com");
  await page.getByRole("textbox", { name: "First name" }).fill("Lea");
  await page.getByRole("textbox", { name: "Last name" }).fill("Maker");
  await page.getByRole("textbox", { name: "Address" }).fill("123 Forest Lane");
  await page.getByRole("textbox", { name: "City" }).fill("Boulder");
  await page.getByRole("combobox", { name: "State" }).selectOption("WA");
  await page.getByRole("textbox", { name: "ZIP code" }).fill("80301");
  await page.getByRole("button", { name: /place order/i }).click();
  await expect(page.getByRole("heading", { name: "Order confirmed" })).toBeVisible();
  await expect(page.locator("body")).not.toContainText(/paid|email sent|shipped|reserved|fulfilled/i);
  const confirmationText = await page.getByText(/^ORDER LVX-/).textContent();
  await page.reload({ waitUntil: "networkidle" });
  await expect(page.getByRole("heading", { name: "Order confirmed" })).toBeVisible();
  await expect(page.getByText(confirmationText)).toBeVisible();
  await page.screenshot({ path: "qa/screenshots/production-confirmation-1440x1000.png" });
  await page.goto(`${baseURL}/shop`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: /quick add/i }).first().click();
  await page.getByRole("dialog", { name: "Shopping cart" }).getByRole("link", { name: /continue to checkout/i }).click();
  await expect(page.getByRole("button", { name: /place order/i })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Order confirmed" })).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("mobile filter and cart keyboard flow and production evidence", async ({ page }) => {
  const errors = runtimeErrors(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(`${baseURL}/shop`, { waitUntil: "networkidle" });
  await page.evaluate(() => window.scrollTo(0, 300));
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  const filterTrigger = page.getByRole("button", { name: "Open mobile filters" });
  await filterTrigger.click();
  const filterDialog = page.getByRole("dialog", { name: "Filter kits" });
  await expect(filterDialog).toBeVisible();
  expect(await page.evaluate(() => document.body.style.overflow)).toBe("hidden");
  await expectFocusTrapWrap(page, filterDialog);
  await expectWheelScrollLocked(page);
  await expectWithinViewport(page, filterDialog.locator(".catalog-filter-drawer-actions"));
  await page.keyboard.press("Escape");
  await expect(filterTrigger).toBeFocused();
  expect(await page.evaluate(() => document.body.style.overflow)).toBe("");
  await page.evaluate(() => window.scrollTo(0, 0));
  await assertPageHealth(page);
  await page.screenshot({ path: "qa/screenshots/production-shop-390x844.png" });

  const footer = page.locator("footer");
  await footer.scrollIntoViewIfNeeded();
  await expectHorizontalBounds(page, footer);
  await assertBrandAndFooter(page);
  await page.screenshot({ path: "qa/screenshots/production-footer-390x844.png" });

  await page.evaluate(() => window.scrollTo(0, 600));
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  await page.getByRole("button", { name: /quick add/i }).first().click();
  const cart = page.getByRole("dialog", { name: "Shopping cart" });
  await expect(cart).toBeVisible();
  await expectWithinViewport(page, cart);
  expect(await page.evaluate(() => document.body.style.overflow)).toBe("hidden");
  await expectFocusTrapWrap(page, cart);
  await expectWheelScrollLocked(page);
  await expectWithinViewport(page, cart.locator(".drawer-summary .button"));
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
