import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { chromium } from "playwright";

const baseUrl = process.env.PLAYWRIGHT_BASE_URL ?? "http://127.0.0.1:3001";
const outputDir = join(process.cwd(), "test-results", "launch-audit");

const shots = [
  { name: "home", path: "/", viewport: { width: 1440, height: 900 } },
  { name: "category-paddles", path: "/categories/paddles", viewport: { width: 1440, height: 900 } },
  { name: "pdp", path: "/products/carbon-rally-pro-paddle", viewport: { width: 1440, height: 900 } },
  { name: "checkout", path: "/checkout", viewport: { width: 1440, height: 900 } },
  { name: "account-sign-in", path: "/account", viewport: { width: 1440, height: 900 } },
  { name: "account-register", path: "/account", viewport: { width: 1440, height: 900 }, action: "register-tab" },
  { name: "order-status", path: "/order-status", viewport: { width: 1440, height: 900 } },
  { name: "wishlist", path: "/wishlist", viewport: { width: 1440, height: 900 } },
  { name: "faq", path: "/faq", viewport: { width: 1440, height: 900 } },
  { name: "contact", path: "/contact", viewport: { width: 1440, height: 900 } },
  { name: "shipping-policy", path: "/policies/shipping", viewport: { width: 1440, height: 900 } },
  { name: "privacy-policy", path: "/policies/privacy", viewport: { width: 1440, height: 900 } },
  { name: "legal-notice", path: "/policies/legal-notice", viewport: { width: 1440, height: 900 } },
  { name: "mobile-home", path: "/", viewport: { width: 390, height: 844 } },
  { name: "mobile-contact", path: "/contact", viewport: { width: 390, height: 844 } },
  { name: "mobile-pdp", path: "/products/carbon-rally-pro-paddle", viewport: { width: 390, height: 844 } },
  { name: "mobile-account", path: "/account", viewport: { width: 390, height: 844 } },
  { name: "mobile-checkout", path: "/checkout", viewport: { width: 390, height: 844 } }
];

await mkdir(outputDir, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage();

async function settlePrivacyBanner() {
  const reject = page.getByRole("button", { name: /Reject optional/i });
  if (await reject.isVisible().catch(() => false)) {
    await reject.click();
  }
}

async function revealPage() {
  await page.evaluate(async () => {
    const delay = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));
    const max = Math.max(document.body.scrollHeight, document.documentElement.scrollHeight);
    for (let y = 0; y <= max; y += Math.max(360, Math.floor(window.innerHeight * 0.75))) {
      window.scrollTo(0, y);
      await delay(80);
    }
    window.scrollTo(0, 0);
    await delay(160);
  });
}

async function prepareScreenshotMode() {
  await page.addStyleTag({
    content: `
      .site-header { position: static !important; }
      .privacy-reopen { display: none !important; }
    `
  });
}

for (const shot of shots) {
  await page.setViewportSize(shot.viewport);
  await page.goto(`${baseUrl}${shot.path}`, { waitUntil: "networkidle" });
  await settlePrivacyBanner();

  if (shot.action === "register-tab") {
    await page.getByRole("tab", { name: /Create account/i }).click();
  }

  await revealPage();
  await prepareScreenshotMode();
  await page.screenshot({
    path: join(outputDir, `${shot.name}.png`),
    fullPage: true
  });
}

await page.setViewportSize({ width: 1440, height: 900 });
await page.goto(`${baseUrl}/products/carbon-rally-pro-paddle`, { waitUntil: "networkidle" });
await settlePrivacyBanner();
await page.getByRole("button", { name: /Add selected variant/i }).click();
await page.screenshot({
  path: join(outputDir, "cart-drawer.png"),
  fullPage: true
});

await browser.close();
console.log(`Visual audit screenshots written to ${outputDir}`);
