export interface MerchantConfig {
  brandName: string;
  legalName: string;
  entityForm: "Corporation";
  jurisdiction: "Colorado";
  address: {
    street: string;
    city: string;
    region: string;
    postalCode: string;
    country: "United States";
  };
  phone: string;
  supportEmail: string | null;
  supportHours: string | null;
  serviceCountries: readonly ["United States"];
  returnWindowDays: 7;
  changeOfMindReturnShipping: "customer";
  merchantErrorReturnShipping: "merchant";
  policyEffectiveDate: "July 13, 2026";
}

export const merchant: MerchantConfig = {
  brandName: "LEANGEL VONIX",
  legalName: "LEANGEL VONIX INC",
  entityForm: "Corporation",
  jurisdiction: "Colorado",
  address: {
    street: "909 Nocturne Dr",
    city: "Salt Lake City",
    region: "UT",
    postalCode: "84116",
    country: "United States",
  },
  phone: "654-654-9889",
  supportEmail: null,
  supportHours: null,
  serviceCountries: ["United States"],
  returnWindowDays: 7,
  changeOfMindReturnShipping: "customer",
  merchantErrorReturnShipping: "merchant",
  policyEffectiveDate: "July 13, 2026",
};

export function formatMerchantAddress(): string {
  const { street, city, region, postalCode, country } = merchant.address;
  return `${street}, ${city}, ${region} ${postalCode}, ${country}`;
}

export function merchantPhoneHref(): string {
  return `tel:+1${merchant.phone.replace(/\D/g, "")}`;
}
