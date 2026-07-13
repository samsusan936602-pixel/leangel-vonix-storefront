import { describe, expect, it } from "vitest";
import { formatMerchantAddress, merchant, merchantPhoneHref } from "./merchant";

describe("merchant configuration", () => {
  it("contains the verified public merchant facts", () => {
    expect(merchant).toMatchObject({
      brandName: "LEANGEL VONIX",
      legalName: "LEANGEL VONIX INC",
      jurisdiction: "Colorado",
      phone: "654-654-9889",
      serviceCountries: ["United States"],
      returnWindowDays: 7,
      supportEmail: null,
      supportHours: null,
    });
    expect(formatMerchantAddress()).toBe("909 Nocturne Dr, Salt Lake City, UT 84116, United States");
    expect(merchantPhoneHref()).toBe("tel:+16546549889");
  });

  it("never contains internal identity or banking fields", () => {
    expect(JSON.stringify(merchant)).not.toMatch(/driver|license|bank|routing|account|entity.?id/i);
  });
});
