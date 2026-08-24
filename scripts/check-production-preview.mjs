const baseUrl = process.env.PLAYWRIGHT_BASE_URL ?? process.env.PRODUCTION_BASE_URL ?? "http://127.0.0.1:3020";

const requiredPages = [
  "/",
  "/categories/paddles",
  "/products/carbon-rally-pro-paddle",
  "/cart",
  "/checkout",
  "/account",
  "/order-status",
  "/wishlist",
  "/policies/privacy"
];

const blockedPatterns = [
  /supplier/i,
  /sourceUrl/i,
  /sourceDomain/i,
  /officially approved/i,
  /official partner/i,
  /performance is guaranteed/i,
  /guaranteed performance improvement/i,
  /verified purchase/i
];

for (const path of requiredPages) {
  const response = await fetch(`${baseUrl}${path}`);
  if (!response.ok) {
    throw new Error(`Production preview failed for ${path}: ${response.status}`);
  }
  const html = await response.text();
  for (const pattern of blockedPatterns) {
    if (pattern.test(html)) {
      throw new Error(`Production preview ${path} contains blocked text pattern ${pattern}`);
    }
  }
}

console.log(`Production preview smoke passed for ${requiredPages.length} pages at ${baseUrl}.`);
