const { test, expect } = require("@playwright/test");

const baseURL = process.env.QA_BASE_URL || "http://localhost:3001";
const forbidden = /demo|pre-launch|pending license|usage permission|placeholder|future service|original product page|best sellers|most-loved|before launch|backend|taxes calculated|(?:counsel|legal|operational) review|browser-local|browser-session|component state|sessionStorage|localStorage|stored in your browser|browser storage|does not (?:accept|process) (?:orders|payments)|does not accept orders|no external (?:checkout|payment)|current (?:site|website experience)|future (?:order|accepted order)|provided for browsing|local order review|use of this frontend|local checkout|real payment|without a real payment/i;
const legacyIdentity = /Quiet Nature|QNS/i;
const nonEnglish = /[\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF]|(?:\u00E2\u20AC|\u00C3.|\u00EF\u00BF\u00BD|\uFFFD)/;
const merchant = {
  legalName: "LEANGEL VONIX INC",
  address: "909 Nocturne Dr, Salt Lake City, UT 84116, United States",
  phone: "(818) 649-9363",
  phoneHref: "tel:+18186499363",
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
test.setTimeout(180_000);

function runtimeErrors(page) {
  const errors = [];
  page.on("console", (message) => { if (message.type() === "error") errors.push(`console: ${message.text()}`); });
  page.on("pageerror", (error) => errors.push(`page: ${error.message}`));
  return errors;
}

async function assertNoBlankSupportFields(locator) {
  const textOutsideForms = await locator.evaluate((node) => {
    const copy = node.cloneNode(true);
    copy.querySelectorAll("form").forEach((form) => form.remove());
    return copy.innerText;
  });
  const lines = textOutsideForms.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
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

async function expectWorkshopLedger(page) {
  const heading = page.locator(".product-heading-band");
  const workshop = page.locator(".product-workshop");
  const gallery = page.locator(".product-gallery");
  const ledger = page.locator(".product-ledger");
  const title = heading.getByRole("heading", { level: 1 });
  const [headingBox, workshopBox, galleryBox, ledgerBox, titleBox] = await Promise.all([
    heading.boundingBox(), workshop.boundingBox(), gallery.boundingBox(), ledger.boundingBox(), title.boundingBox(),
  ]);

  expect(headingBox).not.toBeNull();
  expect(workshopBox).not.toBeNull();
  expect(galleryBox).not.toBeNull();
  expect(ledgerBox).not.toBeNull();
  expect(titleBox).not.toBeNull();
  expect(titleBox.height).toBeLessThanOrEqual(120);
  expect(headingBox.height).toBeLessThanOrEqual(300);
  expect(headingBox.y + headingBox.height).toBeLessThanOrEqual(workshopBox.y + 1);
  expect(galleryBox.x + galleryBox.width).toBeLessThanOrEqual(ledgerBox.x);
  expect(ledgerBox.y).toBeGreaterThanOrEqual(workshopBox.y);
  await expectHorizontalBounds(page, heading);
  await expectHorizontalBounds(page, workshop);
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
  const paymentGroup = footer.getByRole("group", { name: "Accepted payments" });
  await expect(paymentGroup).toBeVisible();
  await expect(paymentGroup.locator("svg")).toHaveCount(5);
  await expect(paymentGroup.getByRole("link")).toHaveCount(0);
  await expect(paymentGroup.getByRole("button")).toHaveCount(0);
  await expect(paymentGroup).toContainText("Visa, Mastercard, American Express, PayPal, and Apple Pay");
  const desktopMarkBoxes = await paymentGroup.locator("svg").evaluateAll((marks) => marks.map((mark) => {
    const box = mark.getBoundingClientRect();
    return { width: box.width, height: box.height };
  }));
  for (const box of desktopMarkBoxes) {
    expect(box.height).toBeGreaterThanOrEqual(16);
    expect(box.height).toBeLessThanOrEqual(20);
    expect(box.width).toBeLessThanOrEqual(36);
  }
  await expectHorizontalBounds(page, paymentGroup);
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
  await page.goto(`${baseURL}/shop/crochet`, { waitUntil: "networkidle" });
  await expect(page.locator(".product-card")).toHaveCount(20);
  await expect(page.locator(".product-card").filter({ hasText: "$0.00" })).toHaveCount(0);
  await expect(page.locator(".product-card").filter({ hasText: "Free" })).toHaveCount(0);
  await expect(page.locator(".product-card").filter({ hasText: "$9.90" }).first()).toBeVisible();
  const firstTitleLink = page.locator(".product-title-link").first();
  await firstTitleLink.focus();
  await expect(firstTitleLink).toBeFocused();
  expect(await firstTitleLink.locator("xpath=ancestor::article").locator(".product-image-wrap img").evaluate((image) => getComputedStyle(image).transform)).not.toBe("none");
  const firstRowAlignment = await page.locator(".product-card").evaluateAll((cards) => cards.slice(0, 4).map((card) => {
    const image = card.querySelector(".product-image-wrap").getBoundingClientRect();
    const meta = card.querySelector(".product-meta").getBoundingClientRect();
    const title = card.querySelector(".product-title-link").getBoundingClientRect();
    const purchase = card.querySelector(".product-purchase").getBoundingClientRect();
    return {
      imageTop: Math.round(image.top),
      metaTop: Math.round(meta.top),
      titleTop: Math.round(title.top),
      purchaseBottom: Math.round(purchase.bottom),
    };
  }));
  for (const key of ["imageTop", "metaTop", "titleTop", "purchaseBottom"]) {
    expect(new Set(firstRowAlignment.map((item) => item[key])).size).toBe(1);
  }
  await page.goto(`${baseURL}/shop`, { waitUntil: "networkidle" });
  await expect(page.locator(".product-card")).toHaveCount(24);
  const unavailableCard = page.locator(".product-card").filter({ has: page.getByRole("heading", { name: "Victoria Sponge" }) });
  await expect(unavailableCard).toHaveCount(1);
  await expect(unavailableCard).toContainText("Currently unavailable");
  await expect(unavailableCard.getByRole("button", { name: /quick add/i })).toHaveCount(0);
  await assertPageHealth(page);
  const productImages = page.locator(".product-card img");
  await expect.poll(() => productImages.count()).toBeGreaterThanOrEqual(4);
  await expect.poll(() => productImages.evaluateAll((images) => images.slice(0, 4)
    .map((image) => image.complete && image.naturalWidth > 0 && image.naturalHeight > 0)))
    .toEqual([true, true, true, true]);
  await page.waitForTimeout(250);
  await page.screenshot({ path: "qa/screenshots/production-shop-1440x1000.png" });

  await page.goto(`${baseURL}/products/crochet-mini-crochet-embellishment`, { waitUntil: "networkidle" });
  await expect(page.locator(".product-heading-band").getByRole("heading", { level: 1, name: "Mini Crochet embellishment" })).toBeVisible();
  await expect(page.locator(".product-ledger").getByText("$9.90", { exact: true })).toBeVisible();
  await expect(page.locator(".product-ledger").getByText("Available", { exact: true })).toBeVisible();
  await expect(page.locator(".product-ledger").getByText("PAT0974", { exact: true })).toBeVisible();
  const productAddButton = page.locator(".product-ledger").getByRole("button", { name: "Add to cart · $9.90" });
  await expect(productAddButton).toBeEnabled();
  await productAddButton.focus();
  await expect(productAddButton).toBeFocused();
  expect(await productAddButton.evaluate((button) => {
    const style = getComputedStyle(button);
    return { color: style.outlineColor, style: style.outlineStyle, width: style.outlineWidth };
  })).toEqual({ color: "rgb(217, 147, 112)", style: "solid", width: "3px" });
  await expectWorkshopLedger(page);
  const detailImageRatio = await page.locator(".product-gallery img").evaluate((image) => {
    const bounds = image.getBoundingClientRect();
    return { displayed: bounds.width / bounds.height, intrinsic: image.naturalWidth / image.naturalHeight };
  });
  expect(Math.abs(detailImageRatio.displayed - detailImageRatio.intrinsic)).toBeLessThan(0.01);

  const mediaTrigger = page.getByRole("button", { name: "View larger image" });
  await expect(mediaTrigger).toHaveCount(1);
  await mediaTrigger.focus();
  await expect(mediaTrigger).toBeFocused();
  expect(await mediaTrigger.evaluate((button) => getComputedStyle(button).outlineColor)).toBe("rgb(217, 147, 112)");
  const baseImageSource = await page.locator(".product-media-viewer > img").evaluate((image) => image.currentSrc || image.src);
  await mediaTrigger.click();
  const mediaDialog = page.getByRole("dialog", { name: "Larger product image" });
  await expect(mediaDialog).toBeVisible();
  await expect(mediaDialog.getByRole("button", { name: "Close larger product image" })).toBeFocused();
  expect(await page.evaluate(() => document.body.style.overflow)).toBe("hidden");
  await expectFocusTrapWrap(page, mediaDialog);
  expect(await mediaDialog.getByRole("img", { name: "Mini Crochet embellishment" }).evaluate((image) => image.currentSrc || image.src)).toBe(baseImageSource);
  await expectWithinViewport(page, mediaDialog.getByRole("button", { name: "Close larger product image" }));
  await page.setViewportSize({ width: 1440, height: 1024 });
  await page.screenshot({ path: "qa/screenshots/production-product-viewer-1440x1024.png" });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.keyboard.press("Escape");
  await expect(mediaTrigger).toBeFocused();
  expect(await page.evaluate(() => document.body.style.overflow)).toBe("");
  await mediaTrigger.click();
  await page.locator(".product-media-backdrop").click({ position: { x: 4, y: 4 } });
  await expect(mediaDialog).toHaveCount(0);
  await expect(mediaTrigger).toBeFocused();
  await mediaTrigger.click();
  await mediaDialog.getByRole("button", { name: "Close larger product image" }).click();
  await expect(mediaTrigger).toBeFocused();

  const related = page.locator(".related-products");
  await expect(related.getByRole("heading", { name: "More in Crochet" })).toBeVisible();
  await expect(related.locator(".product-card")).toHaveCount(4);
  expect(await page.locator(".product-workshop").evaluate((workshop, relatedSelector) => {
    const relatedSection = document.querySelector(relatedSelector);
    return Boolean(workshop.compareDocumentPosition(relatedSection) & Node.DOCUMENT_POSITION_FOLLOWING);
  }, ".related-products")).toBe(true);
  const relatedLinks = await related.locator(".product-title-link").evaluateAll((links) => links.map((link) => link.getAttribute("href")));
  expect(new Set(relatedLinks).size).toBe(4);
  expect(relatedLinks).not.toContain("/products/crochet-mini-crochet-embellishment");
  expect(await related.innerText()).not.toMatch(/recommended for you|popular|rating|stock|sale|personalized?/i);
  const relatedAlignment = await related.locator(".product-card").evaluateAll((cards) => cards.map((card) => ({
    imageTop: Math.round(card.querySelector(".product-image-wrap").getBoundingClientRect().top),
    titleTop: Math.round(card.querySelector(".product-title-link").getBoundingClientRect().top),
    purchaseBottom: Math.round(card.querySelector(".product-purchase").getBoundingClientRect().bottom),
  })));
  for (const key of ["imageTop", "titleTop", "purchaseBottom"]) {
    expect(new Set(relatedAlignment.map((item) => item[key])).size).toBe(1);
  }

  const productLedger = page.locator(".product-ledger");
  await page.evaluate(() => window.scrollTo({ top: 650, behavior: "instant" }));
  await expect.poll(async () => Math.round((await productLedger.boundingBox()).y)).toBe(118);
  const headerHeight = await page.locator(".site-header").evaluate((header) => header.getBoundingClientRect().height);
  expect((await productLedger.boundingBox()).y).toBeGreaterThan(headerHeight);
  const productFooter = page.locator("footer");
  await productFooter.scrollIntoViewIfNeeded();
  const [ledgerAtFooter, footerAtBoundary] = await Promise.all([productLedger.boundingBox(), productFooter.boundingBox()]);
  expect(ledgerAtFooter.y + ledgerAtFooter.height).toBeLessThanOrEqual(footerAtBoundary.y);

  const shippingAndReturns = page.getByRole("group", { name: "Shipping and returns" });
  const shippingSummary = shippingAndReturns.locator("summary");
  await shippingSummary.focus();
  await expect(shippingSummary).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(shippingAndReturns).toHaveAttribute("open", "");
  expect(await shippingSummary.evaluate((summary) => getComputedStyle(summary).outlineColor)).toBe("rgb(217, 147, 112)");
  await expect(shippingAndReturns.getByText("United States service")).toBeVisible();
  await expect(shippingAndReturns.getByText("Return requests within 7 calendar days after delivery")).toBeVisible();
  const shippingPolicyLink = shippingAndReturns.getByRole("link", { name: "Shipping Policy" });
  await expect(shippingPolicyLink).toHaveAttribute("href", "/policies/shipping");
  await expect(shippingAndReturns.getByRole("link", { name: "Returns and Refunds" })).toHaveAttribute("href", "/policies/refund");
  await page.keyboard.press("Tab");
  await expect(shippingPolicyLink).toBeFocused();
  expect(await shippingPolicyLink.evaluate((link) => getComputedStyle(link).outlineColor)).toBe("rgb(217, 147, 112)");
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await assertPageHealth(page);
  await page.screenshot({
    path: "qa/screenshots/production-product-1440x1000.png",
    fullPage: true,
    style: ".skip-link:not(:focus) { visibility: hidden !important; }",
  });

  await page.getByRole("button", { name: "Add to cart · $9.90" }).click();
  const affectedCart = page.getByRole("dialog", { name: "Shopping cart" });
  await expect(affectedCart).toContainText("$9.90");
  await affectedCart.getByRole("button", { name: "Remove" }).click();
  await page.keyboard.press("Escape");

  await page.setViewportSize({ width: 1440, height: 1200 });
  await related.scrollIntoViewIfNeeded();
  await assertPageHealth(page);
  await page.screenshot({
    path: "qa/screenshots/production-product-discovery-1440x1200.png",
    fullPage: true,
    style: ".skip-link:not(:focus) { visibility: hidden !important; }",
  });
  const firstRelated = related.locator(".product-card").first();
  const relatedTitle = await firstRelated.getByRole("heading").innerText();
  const relatedPrice = await firstRelated.locator(".product-price").innerText();
  await firstRelated.getByRole("button", { name: "Quick add" }).click();
  const relatedCart = page.getByRole("dialog", { name: "Shopping cart" });
  await expect(relatedCart).toContainText(relatedTitle);
  await expect(relatedCart).toContainText(relatedPrice);
  await relatedCart.getByRole("button", { name: "Remove" }).click();
  await page.keyboard.press("Escape");
  await page.setViewportSize({ width: 1440, height: 1000 });

  await page.setViewportSize({ width: 720, height: 500 });
  await page.goto(`${baseURL}/products/crochet-the-mandala-coasters-crochet-kit`, { waitUntil: "networkidle" });
  await expect(page.getByRole("heading", { name: "The Mandala Coasters Crochet Kit" })).toBeVisible();
  await expect(page.getByText("Product reference")).toBeVisible();
  await expect(page.locator(".product-purchase-summary").getByText("Available", { exact: true })).toBeVisible();
  await expectHorizontalBounds(page, page.locator(".product-workshop"));
  await page.setViewportSize({ width: 1440, height: 1000 });

  await page.goto(`${baseURL}/products/crochet-victoria-sponge`, { waitUntil: "networkidle" });
  await expect(page.locator(".product-ledger").getByText("$9.90", { exact: true })).toBeVisible();
  await expect(page.getByText("Currently unavailable").first()).toBeVisible();
  await expect(page.getByText("Product reference")).toBeVisible();
  await expect(page.getByRole("button", { name: /add to cart|unavailable/i })).toHaveCount(0);
  await assertPageHealth(page);
  await page.screenshot({
    path: "qa/screenshots/production-product-unavailable-1440x1000.png",
    fullPage: true,
    style: ".skip-link:not(:focus) { visibility: hidden !important; }",
  });

  await page.goto(`${baseURL}/shop`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: /quick add/i }).first().click();
  const cart = page.getByRole("dialog", { name: "Shopping cart" });
  await expect(cart).toBeVisible();
  await expect(cart).not.toContainText(/USD.*AUD|AUD.*USD/);
  await page.screenshot({ path: "qa/screenshots/production-cart-1440x1000.png" });
  await cart.getByRole("link", { name: /continue to checkout/i }).click();
  const prepareOrderRequest = page.getByRole("button", { name: /prepare order request/i });
  await expect(prepareOrderRequest).toBeVisible();
  await assertPageHealth(page);
  await prepareOrderRequest.scrollIntoViewIfNeeded();
  await expectWithinViewport(page, prepareOrderRequest);
  await page.locator(".brand").focus();
  await expect(page.locator(".skip-link")).not.toBeFocused();
  await expect.poll(() => page.locator(".skip-link").evaluate((link) => getComputedStyle(link).top)).toBe("-50px");
  await page.screenshot({
    path: "qa/screenshots/production-checkout-1440x1000.png",
    fullPage: true,
    // Chromium can composite a negatively positioned fixed link into full-page captures.
    style: ".skip-link:not(:focus) { visibility: hidden !important; }",
  });

  await prepareOrderRequest.click();
  await expect(page.getByRole("textbox", { name: "Email" })).toBeFocused();
  await expect(page.getByText("Enter a valid email address.")).toBeVisible();
  await page.getByRole("textbox", { name: "Email" }).fill("maker@example.com");
  await page.getByRole("textbox", { name: "First name" }).fill("Lea");
  await page.getByRole("textbox", { name: "Last name" }).fill("Maker");
  await page.getByRole("textbox", { name: "Address" }).fill("123 Forest Lane");
  await page.getByRole("textbox", { name: "City" }).fill("Boulder");
  await page.getByRole("combobox", { name: "State" }).selectOption("WA");
  await page.getByRole("textbox", { name: "ZIP code" }).fill("80301");
  await page.getByRole("button", { name: /prepare order request/i }).click();
  await expect(page.getByRole("heading", { name: "Order request ready" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Call Customer Care" })).toHaveAttribute("href", "tel:+18186499363");
  await expect(page.locator("body")).not.toContainText(/order confirmed|payment authorized|paid|email sent|shipped|reserved|fulfilled/i);
  await assertPageHealth(page);
  await expect(page.getByText(/^ORDER REQUEST LVX-/)).toBeVisible();
  await page.screenshot({ path: "qa/screenshots/production-confirmation-1440x1000.png" });
  await page.reload({ waitUntil: "networkidle" });
  await expect(page.getByRole("heading", { name: "Order request ready" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: /prepare order request/i })).toBeVisible();
  await assertPageHealth(page);
  await page.goto(`${baseURL}/shop`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: /quick add/i }).first().click();
  await page.getByRole("dialog", { name: "Shopping cart" }).getByRole("link", { name: /continue to checkout/i }).click();
  await expect(page.getByRole("button", { name: /prepare order request/i })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Order request ready" })).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("mobile filter and cart keyboard flow and production evidence", async ({ page }) => {
  const errors = runtimeErrors(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(`${baseURL}/shop`, { waitUntil: "networkidle" });
  const firstMobileRow = await page.locator(".product-card").evaluateAll((cards) => cards.slice(0, 2).map((card) => ({
    top: Math.round(card.getBoundingClientRect().top),
    bottom: Math.round(card.getBoundingClientRect().bottom),
    purchaseBottom: Math.round(card.querySelector(".product-purchase").getBoundingClientRect().bottom),
  })));
  expect(new Set(firstMobileRow.map((item) => item.top)).size).toBe(1);
  expect(new Set(firstMobileRow.map((item) => item.bottom)).size).toBe(1);
  expect(new Set(firstMobileRow.map((item) => item.purchaseBottom)).size).toBe(1);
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
  const mobilePaymentGroup = footer.getByRole("group", { name: "Accepted payments" });
  await expect(mobilePaymentGroup).toBeVisible();
  await expect(mobilePaymentGroup.locator("svg")).toHaveCount(5);
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expectHorizontalBounds(page, mobilePaymentGroup);
  await expectWithinViewport(page, mobilePaymentGroup);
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

  await page.goto(`${baseURL}/products/crochet-mini-crochet-embellishment`, { waitUntil: "networkidle" });
  await expect(page.getByRole("heading", { name: "Mini Crochet embellishment" })).toBeVisible();
  await expect(page.getByText("Product reference")).toBeVisible();
  await expect(page.locator(".product-purchase-summary").getByText("Available", { exact: true })).toBeVisible();
  const mobileOrder = await page.locator(".product-workshop").evaluate((workshop) => {
    const summary = workshop.querySelector(".product-purchase-summary");
    const image = workshop.querySelector(".product-gallery");
    const narrative = workshop.querySelector(".product-narrative");
    const top = (node) => Math.round(node.getBoundingClientRect().top);
    return [top(summary), top(image), top(narrative)];
  });
  expect(mobileOrder[0]).toBeLessThan(mobileOrder[1]);
  expect(mobileOrder[1]).toBeLessThan(mobileOrder[2]);
  await expectWithinViewport(page, page.getByRole("button", { name: "Add to cart · $9.90" }));
  await expectHorizontalBounds(page, page.locator(".product-workshop"));
  const mobileMediaTrigger = page.getByRole("button", { name: "View larger image" });
  await mobileMediaTrigger.click();
  const mobileMediaDialog = page.getByRole("dialog", { name: "Larger product image" });
  await expectWithinViewport(page, mobileMediaDialog.getByRole("button", { name: "Close larger product image" }));
  expect(await page.evaluate(() => document.body.style.overflow)).toBe("hidden");
  await page.keyboard.press("Escape");
  await expect(mobileMediaTrigger).toBeFocused();
  expect(await page.evaluate(() => document.body.style.overflow)).toBe("");
  await assertPageHealth(page);
  await page.screenshot({ path: "qa/screenshots/production-product-390x844.png" });
  const mobileRelated = page.locator(".related-products");
  await expect(mobileRelated.locator(".product-card")).toHaveCount(4);
  expect(await mobileRelated.locator(".related-products-grid").evaluate((grid) => getComputedStyle(grid).gridTemplateColumns.split(" ").length)).toBe(1);
  await expectHorizontalBounds(page, mobileRelated);
  await mobileRelated.scrollIntoViewIfNeeded();
  await page.screenshot({
    path: "qa/screenshots/production-product-discovery-390x844.png",
    fullPage: true,
    style: ".skip-link:not(:focus) { visibility: hidden !important; }",
  });
  expect(errors).toEqual([]);
});

test("reduced motion disables transition duration", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${baseURL}/shop`, { waitUntil: "networkidle" });
  const durations = await page.locator(".product-card, .catalog-filter-mobile-trigger").evaluateAll((nodes) => nodes.flatMap((node) => getComputedStyle(node).transitionDuration.split(",")));
  expect(durations.every((duration) => Number.parseFloat(duration) === 0)).toBe(true);
  await page.goto(`${baseURL}/products/crochet-mini-crochet-embellishment`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "View larger image" }).click();
  const mediaDurations = await page.locator(".product-media-backdrop, .product-media-dialog, .product-media-close").evaluateAll((nodes) => nodes.flatMap((node) => [
    ...getComputedStyle(node).transitionDuration.split(","),
    ...getComputedStyle(node).animationDuration.split(","),
  ]));
  expect(mediaDurations.every((duration) => Number.parseFloat(duration) === 0)).toBe(true);
});

test("customer account, recovery, and care journey and production evidence", async ({ page, context }) => {
  const errors = runtimeErrors(page);
  const externalRequests = [];
  const expectedOrigin = new URL(baseURL).origin;
  const customerForbidden = /Recent requests|email (?:was )?sent|sent (?:you|an) email|ticket (?:was )?submitted|submitted ticket|real (?:authentication|customer care|support) backend/i;

  page.on("request", (request) => {
    const requestURL = new URL(request.url());
    if ((requestURL.protocol === "http:" || requestURL.protocol === "https:") && requestURL.origin !== expectedOrigin) {
      externalRequests.push(request.url());
    }
  });
  const assertCustomerPageHealth = async () => {
    await assertPageHealth(page);
    await expect(page.locator("body")).not.toContainText(customerForbidden);
    const failedImages = await page.locator("img").evaluateAll((images) => images
      .filter((image) => !image.complete || image.naturalWidth <= 0 || image.naturalHeight <= 0)
      .map((image) => ({ src: image.currentSrc || image.src, alt: image.alt })));
    expect(failedImages).toEqual([]);
  };

  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(`${baseURL}/account`, { waitUntil: "networkidle" });
  await page.evaluate(() => sessionStorage.clear());
  await page.reload({ waitUntil: "networkidle" });
  await expect(page.getByRole("heading", { name: "Welcome back" })).toBeVisible();
  await assertCustomerPageHealth();
  await page.screenshot({ path: "qa/screenshots/production-account-login-1440x1000.png" });

  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("textbox", { name: "Email" })).toBeFocused();
  expect(await page.getByRole("textbox", { name: "Email" }).evaluate((input) => {
    const style = getComputedStyle(input);
    return { color: style.outlineColor, style: style.outlineStyle, width: style.outlineWidth };
  })).toEqual({ color: "rgb(217, 147, 112)", style: "solid", width: "3px" });

  await page.getByRole("link", { name: "Create an account" }).click();
  await expect(page).toHaveURL(`${baseURL}/register`);
  await page.getByRole("textbox", { name: "First name" }).fill("River");
  await page.getByRole("textbox", { name: "Last name" }).fill("Stone");
  await page.getByRole("textbox", { name: "Email" }).fill("river@example.com");
  await page.getByLabel("Password", { exact: true }).fill("MakerPass8!");
  await page.getByLabel("Confirm password").fill("MakerPass8!");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(`${baseURL}/account`);
  await expect(page.getByRole("heading", { name: "Welcome, River" })).toBeVisible();
  await expect(page.getByText("river@example.com", { exact: true })).toBeVisible();

  await page.reload({ waitUntil: "networkidle" });
  await expect(page.getByRole("heading", { name: "Welcome, River" })).toBeVisible();
  await assertCustomerPageHealth();
  await page.screenshot({ path: "qa/screenshots/production-account-signed-in-1440x1000.png" });

  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page.getByRole("heading", { name: "Welcome back" })).toBeVisible();
  await page.getByRole("textbox", { name: "Email" }).fill("river@example.com");
  await page.getByLabel("Password", { exact: true }).fill("WrongPass8!");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.locator(".auth-alert")).toHaveText("Unable to sign in with those details");
  await expect(page.locator(".auth-alert")).toBeFocused();
  await page.getByLabel("Password", { exact: true }).fill("MakerPass8!");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { name: "Welcome, River" })).toBeVisible();

  await page.getByRole("button", { name: "Sign out" }).click();
  await page.getByRole("link", { name: "Forgot password?" }).click();
  await expect(page).toHaveURL(`${baseURL}/forgot-password`);
  await page.getByRole("textbox", { name: "Email" }).fill("river@example.com");
  await page.getByRole("button", { name: "Prepare reset code" }).click();
  await expect(page.getByText("Step 2 of 3")).toBeVisible();
  const resetCode = (await page.getByTestId("reset-verification-code").innerText()).trim();
  expect(resetCode).toMatch(/^\d{6}$/);
  await page.getByRole("textbox", { name: "Verification code" }).fill(resetCode);
  await page.getByRole("button", { name: "Verify code" }).click();
  await expect(page.getByText("Step 3 of 3")).toBeVisible();
  await page.getByLabel("New password", { exact: true }).fill("NewMaker8!");
  await page.getByLabel("Confirm new password").fill("NewMaker8!");
  await page.getByRole("button", { name: "Set new password" }).click();
  await expect(page.getByRole("heading", { name: "Recovery complete" })).toBeVisible();
  await page.getByRole("link", { name: "Return to sign in" }).click();
  await page.getByRole("textbox", { name: "Email" }).fill("river@example.com");
  await page.getByLabel("Password", { exact: true }).fill("NewMaker8!");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { name: "Welcome, River" })).toBeVisible();

  await page.goto(`${baseURL}/contact`, { waitUntil: "networkidle" });
  await expect(page.getByRole("textbox", { name: "Name" })).toHaveValue("River Stone");
  await expect(page.getByRole("textbox", { name: "Email" })).toHaveValue("river@example.com");
  await page.getByRole("combobox", { name: "Topic" }).selectOption("Product question");
  await page.getByRole("textbox", { name: "Message" }).fill("Please help me choose the appropriate kit for a quiet weekend project.");
  await page.getByRole("button", { name: "Prepare request" }).click();
  await expect(page.getByRole("heading", { name: "Request ready" })).toBeVisible();
  await expect(page.getByText(/^Customer Care reference CARE-[A-F0-9]{6}$/)).toBeVisible();
  await expect(page.getByText("Recent requests", { exact: true })).toHaveCount(0);
  await assertCustomerPageHealth();
  await page.getByRole("heading", { name: "Request ready" }).scrollIntoViewIfNeeded();
  await page.screenshot({ path: "qa/screenshots/production-contact-request-1440x1000.png" });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${baseURL}/forgot-password`, { waitUntil: "networkidle" });
  await page.getByRole("textbox", { name: "Email" }).fill("river@example.com");
  await page.getByRole("button", { name: "Prepare reset code" }).click();
  await expect(page.getByText("Step 2 of 3")).toBeVisible();
  const verificationInput = page.getByRole("textbox", { name: "Verification code" });
  await verificationInput.focus();
  await expect(verificationInput).toBeFocused();
  expect(await verificationInput.evaluate((input) => {
    const style = getComputedStyle(input);
    return { color: style.outlineColor, style: style.outlineStyle, width: style.outlineWidth };
  })).toEqual({ color: "rgb(217, 147, 112)", style: "solid", width: "3px" });
  await expectHorizontalBounds(page, page.locator(".auth-card"));
  await assertCustomerPageHealth();
  await page.locator(".auth-card").scrollIntoViewIfNeeded();
  await page.screenshot({ path: "qa/screenshots/production-password-reset-390x844.png" });

  await context.addInitScript(() => {
    if (!location.search.includes("qa-storage-denied")) return;
    const denied = () => { throw new DOMException("denied", "SecurityError"); };
    Storage.prototype.getItem = denied;
    Storage.prototype.setItem = denied;
    Storage.prototype.removeItem = denied;
  });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto(`${baseURL}/account?qa-storage-denied=1`, { waitUntil: "networkidle" });
  await expect(page.locator(".auth-alert")).toHaveText("We couldn't access account details. Please try again.");
  await expect(page.locator(".auth-alert")).toBeFocused();
  await assertCustomerPageHealth();

  expect(errors).toEqual([]);
  expect(externalRequests).toEqual([]);
});
