import { describe, expect, it } from "vitest";
import { faqContent, policyContent } from "./policies";

const rendered = JSON.stringify({ policyContent, faqContent });

describe("public policy content", () => {
  it("uses consistent verified merchant facts", () => {
    expect(rendered).toContain("LEANGEL VONIX INC");
    expect(rendered).toContain("909 Nocturne Dr");
    expect(rendered).toContain("654-654-9889");
    expect(rendered).toContain("United States");
    expect(rendered).toMatch(/7 calendar days/i);
  });

  it("states the approved return responsibilities", () => {
    expect(rendered).toMatch(/unused, unopened, and in original condition/i);
    expect(rendered).toMatch(/customer.*return shipping/i);
    expect(rendered).toMatch(/damaged, defective, or incorrect/i);
    expect(rendered).toMatch(/cover.*return shipping/i);
  });

  it("describes only the current local browser experience", () => {
    expect(rendered).toMatch(/browser.*device/i);
    expect(rendered).toMatch(/does not.*payment/i);
    expect(rendered).not.toMatch(/cookie banner|analytics provider|payment processor|sell your personal data/i);
  });

  it("omits unset and unsupported claims", () => {
    expect(rendered).not.toMatch(/support email|business hours|coming soon|before launch|live backend|free shipping|guaranteed delivery|instant refund/i);
  });
});
