import { describe, expect, it } from "vitest";
import { formatMerchantAddress, merchant, merchantEmailHref, merchantPhoneHref } from "./merchant";

describe("merchant configuration", () => {
  it("contains the verified public merchant facts", () => {
    expect(merchant).toMatchObject({
      brandName: "LEANGEL VONIX",
      legalName: "LEANGEL VONIX INC",
      entityId: "2607071085598B",
      jurisdiction: "Colorado",
      phone: "(818) 649-9363",
      serviceCountries: ["United States"],
      returnWindowDays: 7,
      supportEmail: "support@voneliace.com",
      supportHours: null,
    });
    expect(formatMerchantAddress()).toBe("909 Nocturne Dr, Salt Lake City, UT 84116, United States");
    expect(merchantPhoneHref()).toBe("tel:+18186499363");
    expect(merchantEmailHref()).toBe("mailto:support@voneliace.com");
  });

  it("never contains internal identity or banking fields", () => {
    expect(JSON.stringify(merchant)).not.toMatch(/driver|license|bank|routing|account/i);
  });
});
