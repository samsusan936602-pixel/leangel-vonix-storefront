import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const stylesheet = readFileSync(resolve(process.cwd(), "src/app/globals.css"), "utf8");
const mobileHeaderStart = "@media(max-width:640px){.site-header{padding:0 18px}";
const mobileHeaderStyles = stylesheet.slice(
  stylesheet.indexOf(mobileHeaderStart),
  stylesheet.indexOf("@media(prefers-reduced-motion", stylesheet.indexOf(mobileHeaderStart)),
);

describe("mobile header styles", () => {
  it("covers the complete viewport when the navigation menu opens", () => {
    expect(mobileHeaderStyles).toContain(".nav{left:0}");
    expect(mobileHeaderStyles).not.toContain(".nav{left:8%}");
  });
});
