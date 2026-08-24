import { chromium } from "playwright";

const baseUrl = process.env.PRODUCTION_BASE_URL ?? "https://langorace.com";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const browserMessages = [];
page.on("console", (message) => browserMessages.push(`console:${message.type()}:${message.text()}`));
page.on("pageerror", (error) => browserMessages.push(`pageerror:${error.message}`));
page.on("requestfailed", (request) => {
  if (request.url().includes("challenges.cloudflare.com")) {
    browserMessages.push(`requestfailed:${request.url()}:${request.failure()?.errorText ?? "unknown"}`);
  }
});

try {
  const response = await page.goto(`${baseUrl}/contact`, { waitUntil: "domcontentloaded" });
  if (!response || !response.ok()) throw new Error(`Contact page returned ${response?.status() ?? "no response"}.`);

  await page.getByRole("link", { name: "support@langorace.com" }).first().waitFor();
  await page.locator('script[src*="challenges.cloudflare.com/turnstile"]').waitFor({ state: "attached", timeout: 30_000 });
  await page.locator('input[name="cf-turnstile-response"]').waitFor({ state: "attached", timeout: 30_000 });
  const widgetInitialized = await page.evaluate(() => typeof window.turnstile === "object");
  if (!widgetInitialized) throw new Error(`Turnstile did not initialize: ${browserMessages.join(" | ")}`);

  const apiResponse = await fetch(`${baseUrl}/api/contact`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      name: "Production verification",
      email: "jennymazak12@gmail.com",
      topic: "other",
      orderNumber: "",
      message: "Verify that the production API rejects a forged Turnstile token.",
      turnstileToken: "forged-production-token",
      website: "",
      startedAt: Date.now() - 3_000
    })
  });
  const apiResult = await apiResponse.json();
  if (apiResponse.status !== 403 || apiResult.code !== "BOT_CHECK") {
    throw new Error(`Expected bot rejection, got ${apiResponse.status}: ${JSON.stringify(apiResult)}`);
  }

  console.log(JSON.stringify({ ok: true, widgetInitialized, forgedTokenRejected: true }));
} finally {
  await browser.close();
}
