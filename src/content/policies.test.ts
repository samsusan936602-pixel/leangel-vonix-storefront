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
    expect(rendered).toContain("LEANGEL VONIX INC will cover return shipping for a verified damaged, defective, or incorrect item.");
    expect(rendered).not.toMatch(/reasonable return shipping/i);
  });

  it("accurately describes checkout field handling and local confirmation storage", () => {
    const privacy = JSON.stringify(policyContent.privacy);

    expect(privacy).toMatch(/checkout form.*email.*delivery address/i);
    expect(privacy).toMatch(/component state.*page session/i);
    expect(privacy).toMatch(/confirmation metadata.*sessionStorage/i);
    expect(privacy).toMatch(/local.*browser-session confirmation/i);
    expect(privacy).toMatch(/not.*transmit.*server/i);
    expect(privacy).toMatch(/does not.*external order/i);
    expect(privacy).toMatch(/does not.*payment/i);
    expect(privacy).toMatch(/does not.*email.*fulfillment/i);
    expect(privacy).not.toMatch(/does not provide.*checkout.*form/i);
  });

  it("describes only the current local browser experience", () => {
    expect(rendered).toMatch(/browser.*device/i);
    expect(rendered).not.toMatch(/cookie banner|analytics provider|payment processor|sell your personal data/i);
  });

  it("omits unset and unsupported claims", () => {
    expect(rendered).not.toMatch(/support email|business hours|coming soon|before launch|live backend|free shipping|guaranteed delivery|instant refund/i);
  });
});
