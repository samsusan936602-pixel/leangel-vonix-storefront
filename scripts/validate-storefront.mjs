import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const requiredFiles = [
  "public/images/generated/hero-paddle-court.png",
  "public/images/generated/starter-kit.png",
  "public/images/generated/paddle-lineup.png",
  "public/images/generated/paddle-tech.png",
  "src/app/page.tsx",
  "src/app/globals.css",
  "src/lib/commerce-contracts.ts",
  "src/lib/policies.ts"
];

const missing = requiredFiles.filter((file) => !existsSync(join(process.cwd(), file)));
if (missing.length) {
  console.error(`Missing required files:\n${missing.join("\n")}`);
  process.exit(1);
}

const css = readFileSync(join(process.cwd(), "src/app/globals.css"), "utf8");
const page = readFileSync(join(process.cwd(), "src/components/StorefrontClient.tsx"), "utf8");
const pdp = readFileSync(join(process.cwd(), "src/components/ProductDetailClient.tsx"), "utf8");

const requiredCss = [
  "min-height: calc(100svh - 76px)",
  "min-height: clamp(420px, 56svh, 540px)",
  "grid-template-rows: minmax(48px, auto) minmax(46px, auto) 34px 46px",
  "@media (prefers-reduced-motion: reduce)",
  ".mobile-sticky-cta"
];

for (const needle of requiredCss) {
  if (!css.includes(needle)) {
    console.error(`Missing CSS requirement: ${needle}`);
    process.exit(1);
  }
}

for (const needle of ["Shop paddles", "Build a court kit", "FTC-aware shipping"]) {
  if (!page.includes(needle)) {
    console.error(`Missing homepage copy or control: ${needle}`);
    process.exit(1);
  }
}

for (const removedNeedle of ["Pause motion", "HeroCourtMotion", "motionPaused"]) {
  if (page.includes(removedNeedle)) {
    console.error(`Removed hero animation artifact is still present: ${removedNeedle}`);
    process.exit(1);
  }
}

for (const needle of ["selectedVariant", "USAP status", "Add selected variant", "mobile-sticky-cta"]) {
  if (!pdp.includes(needle)) {
    console.error(`Missing PDP behavior: ${needle}`);
    process.exit(1);
  }
}

console.log("Storefront static validation passed.");
