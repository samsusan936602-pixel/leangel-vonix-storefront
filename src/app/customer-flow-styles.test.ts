import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const stylesheet = readFileSync(resolve(process.cwd(), "src/app/globals.css"), "utf8");
const startMarker = "/* Local customer flows */";
const endMarker = "/* End local customer flows */";
const startMarkers = stylesheet.match(/\/\* Local customer flows \*\//g) ?? [];
const endMarkers = stylesheet.match(/\/\* End local customer flows \*\//g) ?? [];
const startIndex = stylesheet.indexOf(startMarker);
const endIndex = stylesheet.indexOf(endMarker);
const flowStyles = stylesheet.slice(
  startIndex,
  endIndex + endMarker.length,
);
const compact = flowStyles.replace(/\s+/g, "");

describe("customer flow visual contract", () => {
  it("isolates one ordered customer-flow style block", () => {
    expect(startMarkers).toHaveLength(1);
    expect(endMarkers).toHaveLength(1);
    expect(startIndex).toBeGreaterThanOrEqual(0);
    expect(endIndex).toBeGreaterThan(startIndex);
  });

  it("uses the existing square form geometry across account, recovery, and care", () => {
    expect(compact).toContain(".customer-care-form{display:grid;gap:16px}");
    expect(compact).toContain(".auth-field{display:grid;gap:7px}");
    expect(compact).toMatch(
      /\.auth-fieldinput,\.customer-care-forminput,\.customer-care-formselect,\.customer-care-formtextarea\{[^}]*width:100%;[^}]*min-width:0;[^}]*max-width:100%;[^}]*min-height:48px;[^}]*padding:14px;[^}]*border:1pxsolid#bfb9af;[^}]*background:white;[^}]*box-sizing:border-box/,
    );
    expect(compact).toContain(".customer-care-formlabel{display:flex;flex-direction:column;gap:7px;font-size:10px;text-transform:uppercase;letter-spacing:.07em}");
    expect(compact).toContain("[aria-invalid=\"true\"]{border-color:#8b2f26}");
  });

  it("keeps alerts, recovery codes, links, profiles, and care success in the approved visual family", () => {
    expect(compact).toMatch(
      /\.auth-alert,\.care-form-alert,\.care-request-success\{[^}]*border-left:3pxsolidvar\(--apricot\);[^}]*background:var\(--parchment\)/,
    );
    expect(compact).toContain(".auth-links{display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px}");
    expect(compact).toContain(".auth-profile{display:grid;gap:18px}");
    expect(compact).toMatch(/\.reset-code\{[^}]*border:1pxsolid#d7cfc2;[^}]*letter-spacing:\.28em;[^}]*text-align:center/);
    expect(compact).toMatch(/\.customer-care-form\{[^}]*margin-top:42px;[^}]*padding:32px;[^}]*background:var\(--parchment\)/);
    expect(compact).toMatch(/\.customer-care-formtextarea\{[^}]*min-height:150px;[^}]*resize:vertical/);
    expect(compact).toMatch(/\.care-request-successh2\{[^}]*font-size:38px/);
  });

  it("makes every customer-flow control visibly keyboard focusable", () => {
    const focusRule = compact.match(/[^{}]*:focus-visible[^{}]*\{outline:3pxsolidvar\(--apricot\);outline-offset:[^}]+\}/)?.[0] ?? "";
    for (const selector of [
      ".auth-cardinput:focus-visible",
      ".auth-cardbutton:focus-visible",
      ".auth-carda:focus-visible",
      ".customer-care-forminput:focus-visible",
      ".customer-care-formselect:focus-visible",
      ".customer-care-formtextarea:focus-visible",
      ".customer-care-formbutton:focus-visible",
      ".care-request-successa:focus-visible",
      ".care-request-successbutton:focus-visible",
      ".auth-form-alert:focus-visible",
      ".auth-alert:focus-visible",
      ".care-form-alert:focus-visible",
    ]) {
      expect(focusRule).toContain(selector);
    }
  });

  it("reduces care-form padding and reflows links on narrow screens without restating the auth card", () => {
    expect(compact).toMatch(/@media\(max-width:640px\)[\s\S]*\.customer-care-form\{[^}]*padding:[^}]+\}/);
    expect(compact).toMatch(/@media\(max-width:640px\)[\s\S]*\.auth-links\{[^}]*flex-direction:column/);
    expect(compact).not.toMatch(/\.auth-card\{[^}]*padding:/);
  });

  it("normalizes Customer Care success actions without losing their link treatment", () => {
    expect(compact).toMatch(/\.care-request-success\.text-link\{[^}]*background:transparent;[^}]*border:0;[^}]*border-bottom:1pxsolidcurrentColor;[^}]*padding:[^}]+;[^}]*color:inherit;[^}]*font:inherit;[^}]*cursor:pointer/);
    expect(compact).toContain(".care-request-successa.button{text-decoration:none}");
  });

  it("does not introduce a new decorative or motion language", () => {
    expect(flowStyles).not.toMatch(/border-radius|box-shadow|gradient\(|\btransition\s*:|:root\s*\{[^}]*--|(?:^|[;{])\s*--[\w-]+\s*:/m);
  });
});
