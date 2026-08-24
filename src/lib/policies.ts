export type Policy = {
  slug: string;
  title: string;
  effectiveDate: string;
  lastUpdated: string;
  summary: string;
  actionLabel?: string;
  sections: { heading: string; body: string[] }[];
};

export const merchantInfo = {
  publicName: "LEANGEL VONIX",
  supportName: "LEANGEL VONIX Support",
  legalName: "LEANGEL VONIX INC",
  formOfEntity: "Corporation",
  jurisdiction: "CO",
  entityId: "2607071085598B",
  legalAddress: "909 Nocturne Dr, Salt Lake City, UT 84116",
  legalAddressSameAsDba: true,
  legalPhone: "654-654-9889",
  supportEmail: "support@langorace.com",
  contactPath: "/contact",
  region: "United States"
};

const metadata = {
  effectiveDate: "2026-07-09",
  lastUpdated: "2026-07-14"
};

export const policies: Policy[] = [
  {
    slug: "shipping",
    title: "Shipping Policy",
    summary: "Processing times, delivery estimates, shipment tracking, delays, and package issue handling.",
    ...metadata,
    sections: [
      {
        heading: "Where we ship",
        body: [
          "LEANGEL VONIX currently ships customer orders within the United States.",
          "International shipping is not available at this time. If international shipping is added later, duties, taxes, carrier options, and delivery restrictions will be disclosed before checkout."
        ]
      },
      {
        heading: "Processing time",
        body: [
          "Orders are normally processed Monday through Friday, excluding US federal holidays.",
          "Most in-stock orders are prepared for shipment within 1 to 3 business days after the order is accepted and payment is authorized."
        ]
      },
      {
        heading: "Delivery estimates",
        body: [
          "Standard shipping is estimated at 5 to 8 business days after processing.",
          "Expedited shipping, when available, is estimated at 2 to 4 business days after processing. Delivery dates are estimates and may vary based on carrier service, destination, weather, holidays, and other events outside our control."
        ]
      },
      {
        heading: "Tracking",
        body: [
          "When a shipping label is created, customers receive tracking information using the email address provided at checkout.",
          "Carrier tracking updates may take up to 24 hours to appear after the package is accepted by the carrier."
        ]
      },
      {
        heading: "Shipping delays and cancellation",
        body: [
          "If we cannot ship an accepted order within the stated processing time, we will notify the customer and provide an updated timing option or a cancellation path where required.",
          "Orders that have not yet shipped may be eligible for cancellation. Once an order has shipped, the return policy applies."
        ]
      },
      {
        heading: "Lost, damaged, or missing packages",
        body: [
          "Customers should contact LEANGEL VONIX Support at support@langorace.com or through the Contact page within 7 days of carrier delivery for damaged packages or missing items.",
          "For packages that appear lost, customers should contact LEANGEL VONIX Support within 14 days of the expected delivery date. Photos of packaging, labels, damaged items, and carrier status may be requested to help resolve the issue."
        ]
      }
    ]
  },
  {
    slug: "returns-refunds",
    title: "Returns and Refunds",
    summary: "Return window, eligible items, return shipping, inspection, refunds, exchanges, and cancellation rules.",
    ...metadata,
    sections: [
      {
        heading: "Return window",
        body: [
          "Most unused items may be returned within 7 days of delivery.",
          "Returned items must be clean, unused, unmodified, and returned with included accessories, packaging, and proof of purchase where applicable."
        ]
      },
      {
        heading: "Items not eligible for return",
        body: [
          "Used balls, worn apparel, opened grip tape, customized products, gift cards, and final-sale items are not eligible for return unless they arrived defective, damaged, missing, or incorrect.",
          "Items showing wear, misuse, odor, modification, missing accessories, or damage after delivery may be refused or refunded only in part."
        ]
      },
      {
        heading: "How to start a return",
        body: [
          "Customers should contact LEANGEL VONIX Support at support@langorace.com or through the Contact page before sending any item back.",
          "The return request should include the order number, customer email, item name, reason for return, and photos when the item is defective, damaged, missing, or incorrect."
        ]
      },
      {
        heading: "Return shipping",
        body: [
          "Customers are responsible for return shipping costs for preference-based returns, including size, color, fit, or changed-mind returns.",
          "If the return is caused by a LEANGEL VONIX fulfillment error or an item arrives defective, damaged, missing, or incorrect, LEANGEL VONIX will provide a reasonable return or replacement path."
        ]
      },
      {
        heading: "Inspection and refunds",
        body: [
          "Returned items are inspected after arrival. Refund approval depends on eligibility, item condition, included accessories, and return evidence.",
          "Approved refunds are issued to the original payment method. Refunds are typically submitted within 5 to 10 business days after inspection, and the customer's bank or payment provider may take additional time to post the credit."
        ]
      },
      {
        heading: "Exchanges",
        body: [
          "Exchanges are handled based on product availability.",
          "When a direct exchange is not available, the customer may return an eligible item and place a new order for the replacement item."
        ]
      },
      {
        heading: "Order cancellation",
        body: [
          "Customers may request cancellation before an order has shipped. Cancellation is not guaranteed once fulfillment has started.",
          "Orders that have already shipped cannot be cancelled and must follow the return process if eligible."
        ]
      }
    ]
  },
  {
    slug: "warranty",
    title: "Limited Warranty",
    summary: "Covered products, warranty period, covered defects, exclusions, evidence, and available remedies.",
    ...metadata,
    sections: [
      {
        heading: "Covered products and period",
        body: [
          "LEANGEL VONIX paddles and bags are covered against manufacturing defects in materials and workmanship for one year from the delivery date.",
          "Balls, grip tape, apparel, towels, accessories, and other consumable products may have different warranty coverage or no warranty coverage unless stated on the product page."
        ]
      },
      {
        heading: "Covered defects",
        body: [
          "Warranty coverage applies to defects that occur under normal recreational use.",
          "Examples may include structural manufacturing defects, premature seam failure, or material separation not caused by misuse or ordinary wear."
        ]
      },
      {
        heading: "Exclusions",
        body: [
          "This limited warranty does not cover misuse, impact abuse, normal wear, cosmetic scuffs, edge guard wear, heat damage, water damage, modification, unauthorized repair, improper storage, or commercial/rental use.",
          "No product is represented as injury-proof, performance-guaranteed, or suitable for every player, league, or event."
        ]
      },
      {
        heading: "How to submit a warranty request",
        body: [
          "Customers should contact LEANGEL VONIX Support at support@langorace.com or through the Contact page with the order number, purchase date, product name, defect description, and clear photos.",
          "Additional photos of serial numbers, identifying marks, packaging, or the affected area may be requested."
        ]
      },
      {
        heading: "Available remedies",
        body: [
          "If a claim is approved, LEANGEL VONIX may offer repair, replacement, store credit, refund, or another appropriate remedy.",
          "The remedy may depend on evidence, product availability, purchase record, and applicable law."
        ]
      }
    ]
  },
  {
    slug: "privacy",
    title: "Privacy Policy",
    summary: "Personal information categories, purposes, service providers, cookies, privacy rights, minors, security, and regional notices.",
    ...metadata,
    actionLabel: "Manage privacy choices",
    sections: [
      {
        heading: "Information we collect",
        body: [
          "LEANGEL VONIX may collect contact information, account information, order information, shipping information, payment-related tokens, support messages, device information, cookie data, preference data, and site interaction data.",
          "We do not store full payment card numbers on our servers. Payment information is handled by payment processors and payment methods used at checkout."
        ]
      },
      {
        heading: "How we use information",
        body: [
          "We use personal information to process orders, provide customer support, manage accounts, prevent fraud, operate the storefront, improve the site, send service messages, comply with legal obligations, and provide marketing where permitted.",
          "We may also use aggregated or de-identified information to understand product interest and storefront performance."
        ]
      },
      {
        heading: "Service providers",
        body: [
          "We may share information with service providers that help operate the store, including hosting providers, payment processors, shipping carriers, fraud prevention tools, analytics providers, email providers, support tools, and consent management tools. Cloudflare helps route and protect website and support traffic, and Brevo processes transactional support email.",
          "Service providers are expected to process information only as needed to provide their services to LEANGEL VONIX or as permitted by law."
        ]
      },
      {
        heading: "Cookies and advertising choices",
        body: [
          "Necessary cookies support cart, checkout, security, account, preference, and site operation functions.",
          "Analytics and marketing cookies are optional where required. Customers can manage available choices through Cookie Preferences and Do Not Sell or Share."
        ]
      },
      {
        heading: "Privacy rights",
        body: [
          "Depending on location, customers may have rights to request access, deletion, correction, portability, restriction, opt-out of sale/share, opt-out of targeted advertising, or appeal of a privacy decision.",
          "Customers can submit privacy-related requests at support@langorace.com or through the Contact page. LEANGEL VONIX may need to verify the request before taking action."
        ]
      },
      {
        heading: "Retention",
        body: [
          "We keep personal information for as long as reasonably necessary for order processing, customer support, legal, tax, accounting, fraud prevention, security, and business record purposes.",
          "Retention periods may vary based on the type of information and applicable legal requirements."
        ]
      },
      {
        heading: "Children and security",
        body: [
          "The LEANGEL VONIX storefront is not directed to children under 13 and does not knowingly collect personal information from children under 13.",
          "We use reasonable administrative, technical, and organizational safeguards designed to protect personal information, but no method of transmission or storage is completely secure."
        ]
      }
    ]
  },
  {
    slug: "terms",
    title: "Terms of Service",
    summary: "Eligibility, product information, pricing, orders, payment, acceptable use, intellectual property, disclaimers, and liability limits.",
    ...metadata,
    sections: [
      {
        heading: "Eligibility",
        body: [
          "By using the LEANGEL VONIX storefront, customers represent that they can form a binding agreement under applicable law.",
          "Customers are responsible for providing accurate account, shipping, billing, and contact information."
        ]
      },
      {
        heading: "Product information",
        body: [
          "We work to present product descriptions, dimensions, images, prices, promotions, and availability accurately.",
          "Errors may occur. We may correct errors, update information, or cancel affected orders where permitted by law."
        ]
      },
      {
        heading: "Orders and acceptance",
        body: [
          "Submitting an order does not guarantee acceptance. An order is accepted when payment is authorized and the order is confirmed for fulfillment.",
          "We may refuse or cancel orders for suspected fraud, payment issues, inventory errors, shipping restrictions, product restrictions, or violation of these terms."
        ]
      },
      {
        heading: "Payment",
        body: [
          "Customers agree to provide current and accurate payment information.",
          "Payments are processed by third-party payment providers. LEANGEL VONIX does not store full payment card numbers on its servers."
        ]
      },
      {
        heading: "Acceptable use",
        body: [
          "Customers may not misuse the site, interfere with security, scrape at abusive scale, submit unlawful content, attempt unauthorized access, or use the storefront for fraudulent activity.",
          "We may limit, suspend, or refuse access where we believe site use violates these terms or applicable law."
        ]
      },
      {
        heading: "Intellectual property",
        body: [
          "LEANGEL VONIX names, logos, product presentation, copy, images, and site materials are owned by or licensed to LEANGEL VONIX and protected by applicable intellectual property laws.",
          "Customers may not copy, modify, distribute, or commercially exploit site materials without permission."
        ]
      },
      {
        heading: "Product and safety disclaimers",
        body: [
          "No product is guaranteed to prevent injury, improve athletic results, or qualify for every event, league, or tournament.",
          "Customers are responsible for using products safely and checking event or league rules where product eligibility matters."
        ]
      },
      {
        heading: "Limitation of liability",
        body: [
          "To the fullest extent permitted by law, LEANGEL VONIX is not liable for indirect, incidental, special, consequential, or punitive damages arising from use of the storefront or products.",
          "Nothing in these terms limits rights that cannot be limited under applicable law."
        ]
      }
    ]
  },
  {
    slug: "accessibility",
    title: "Accessibility",
    summary: "Accessibility target, feedback options, keyboard support, reduced motion, and continuous improvement.",
    ...metadata,
    sections: [
      {
        heading: "Accessibility commitment",
        body: [
          "LEANGEL VONIX aims to provide a storefront that is accessible to customers with disabilities.",
          "Our target is WCAG 2.2 AA, including semantic structure, readable contrast, keyboard support, focus visibility, and reduced-motion support."
        ]
      },
      {
        heading: "Feedback",
        body: [
          "Customers who experience accessibility barriers can contact LEANGEL VONIX Support at support@langorace.com or through the Contact page.",
          "Helpful information includes the page URL, device, browser, assistive technology if any, and a description of the issue."
        ]
      },
      {
        heading: "Ongoing improvements",
        body: [
          "Accessibility is an ongoing effort. We review customer feedback and storefront updates to improve usability over time.",
          "Some third-party services or embedded tools may have independent accessibility behavior, and we will work with providers where issues are identified."
        ]
      }
    ]
  },
  {
    slug: "do-not-sell-share",
    title: "Do Not Sell or Share",
    summary: "Sale/share opt-out, targeted advertising choices, Global Privacy Control, and browser-based preference storage.",
    ...metadata,
    actionLabel: "Save opt-out choice",
    sections: [
      {
        heading: "Sale/share and targeted advertising",
        body: [
          "LEANGEL VONIX does not sell personal information for money.",
          "If advertising or analytics tools are used in a way that is considered a sale, sharing, or targeted advertising under applicable privacy laws, eligible customers may opt out."
        ]
      },
      {
        heading: "How to opt out",
        body: [
          "Customers can use the Do Not Sell or Share controls on this page or the Cookie Preferences controls where available.",
          "Opt-out choices are stored in this browser and should be kept enabled when the customer returns to the storefront from the same browser."
        ]
      },
      {
        heading: "Global Privacy Control",
        body: [
          "Where legally required, LEANGEL VONIX intends to honor Global Privacy Control and similar recognized browser-based opt-out preference signals.",
          "If a Global Privacy Control signal conflicts with a manual setting, the more privacy-protective choice should apply."
        ]
      }
    ]
  },
  {
    slug: "cookie-preferences",
    title: "Cookie Preferences",
    summary: "Necessary cookies, analytics cookies, marketing cookies, sale/share choices, and preference management.",
    ...metadata,
    actionLabel: "Customize cookie choices",
    sections: [
      {
        heading: "Cookie categories",
        body: [
          "Necessary cookies are used for cart, checkout, security, account, preference, and site operation functions. These are always on because the storefront cannot function properly without them.",
          "Analytics cookies help measure site performance and product interest. Marketing cookies may support advertising, measurement, and campaign performance where enabled."
        ]
      },
      {
        heading: "Managing choices",
        body: [
          "Customers can accept optional cookies, reject optional cookies, or customize available choices.",
          "Cookie choices are stored in this browser. Clearing browser storage may reset the choice."
        ]
      },
      {
        heading: "Changes to cookie use",
        body: [
          "LEANGEL VONIX may update cookie categories or providers as storefront services change.",
          "When material changes are made, customers may be asked to review cookie choices again."
        ]
      }
    ]
  },
  {
    slug: "legal-notice",
    title: "Legal Notice",
    summary: "Merchant identity, contact route, storefront operator, and intellectual property notice.",
    ...metadata,
    sections: [
      {
        heading: "Storefront operator",
        body: [
          "LEANGEL VONIX is the public-facing brand of LEANGEL VONIX INC, a Colorado corporation (jurisdiction code CO).",
          "Colorado entity ID: 2607071085598B.",
          "Legal business address (same as DBA): 909 Nocturne Dr, Salt Lake City, UT 84116."
        ]
      },
      {
        heading: "Contact",
        body: [
          "Legal phone number: 654-654-9889.",
          "Support email: support@langorace.com.",
          "Customers can contact LEANGEL VONIX Support through the Contact page for order support, returns, privacy requests, warranty requests, and accessibility feedback.",
          "LEANGEL VONIX Support reviews customer requests during normal business operations."
        ]
      },
      {
        heading: "Intellectual property notice",
        body: [
          "LEANGEL VONIX names, marks, product presentation, copy, images, and site materials are owned by or licensed to LEANGEL VONIX INC unless otherwise stated.",
          "All rights reserved."
        ]
      }
    ]
  }
];

export function getPolicyBySlug(slug: string) {
  return policies.find((policy) => policy.slug === slug);
}
