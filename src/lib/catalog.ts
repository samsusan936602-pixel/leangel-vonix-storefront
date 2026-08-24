import type { PlayStyle, Product, ProductCategory, SkillLevel } from "./types";

export const categories: ProductCategory[] = [
  "Paddles",
  "Balls",
  "Bags",
  "Court Essentials",
  "Training Kits",
  "Apparel"
];

export function categoryToSlug(category: ProductCategory) {
  return category.toLowerCase().replace(/\s+/g, "-");
}

export function categoryFromSlug(slug: string): ProductCategory | undefined {
  return categories.find((category) => categoryToSlug(category) === slug);
}

export const products: Product[] = [
  {
    "id": "dl-pdl-001",
    "slug": "carbon-rally-pro-paddle",
    "brand": "LEANGEL VONIX",
    "name": "Carbon Rally Pro Paddle",
    "category": "Paddles",
    "tagline": "Carbon-tech feel with a stable sweet spot for fast exchanges.",
    "description": "Built for controlled resets, quick counters, and confident baseline drives. Choose thickness, color, or feel options where available, then match the paddle to your preferred pace.",
    "price": 299.95,
    "image": "/images/imported/dl-pdl-001.jpg",
    "gallery": [
      "/images/imported/dl-pdl-001.jpg"
    ],
    "color": "Court black",
    "skillLevel": "Competitive",
    "playStyle": "Power",
    "options": [
      {
        "name": "Thickness",
        "values": [
          "16mm",
          "14mm"
        ]
      },
      {
        "name": "Color",
        "values": [
          "Court black",
          "Pickle lime"
        ]
      }
    ],
    "variants": [
      {
        "id": "dl-pdl-001-16mm-court-black",
        "label": "16mm / Court black",
        "optionValues": {
          "Thickness": "16mm",
          "Color": "Court black"
        },
        "price": 299.95,
        "inventoryStatus": "low-stock",
        "variantImage": "/images/imported/dl-pdl-001.jpg"
      },
      {
        "id": "dl-pdl-001-14mm-pickle-lime",
        "label": "14mm / Pickle lime",
        "optionValues": {
          "Thickness": "14mm",
          "Color": "Pickle lime"
        },
        "price": 299.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-pdl-001.jpg"
      },
      {
        "id": "dl-pdl-001-16mm-pickle-lime",
        "label": "16mm / Pickle lime",
        "optionValues": {
          "Thickness": "16mm",
          "Color": "Pickle lime"
        },
        "price": 299.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-pdl-001.jpg"
      }
    ],
    "specs": {
      "Brand": "LEANGEL VONIX",
      "Face": "Textured carbon-style surface",
      "Core": "Polymer honeycomb profile",
      "Best for": "Fast hands, resets, and all-court rallies"
    },
    "usapStatus": "See event rules",
    "featured": true,
    "bestSeller": true,
    "newArrival": true
  },
  {
    "id": "dl-pdl-002",
    "slug": "tempo-foam-edge-paddle",
    "brand": "LEANGEL VONIX",
    "name": "Tempo Foam Edge Paddle",
    "category": "Paddles",
    "tagline": "Carbon-tech feel with a stable sweet spot for fast exchanges.",
    "description": "Built for controlled resets, quick counters, and confident baseline drives. Choose thickness, color, or feel options where available, then match the paddle to your preferred pace.",
    "price": 299.95,
    "image": "/images/imported/dl-pdl-002.jpg",
    "gallery": [
      "/images/imported/dl-pdl-002.jpg"
    ],
    "color": "Court black",
    "skillLevel": "Club regular",
    "playStyle": "Power",
    "options": [
      {
        "name": "Thickness",
        "values": [
          "16mm",
          "14mm"
        ]
      },
      {
        "name": "Color",
        "values": [
          "Court black",
          "Pickle lime"
        ]
      }
    ],
    "variants": [
      {
        "id": "dl-pdl-002-16mm-court-black",
        "label": "16mm / Court black",
        "optionValues": {
          "Thickness": "16mm",
          "Color": "Court black"
        },
        "price": 299.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-pdl-002.jpg"
      },
      {
        "id": "dl-pdl-002-14mm-pickle-lime",
        "label": "14mm / Pickle lime",
        "optionValues": {
          "Thickness": "14mm",
          "Color": "Pickle lime"
        },
        "price": 299.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-pdl-002.jpg"
      }
    ],
    "specs": {
      "Brand": "LEANGEL VONIX",
      "Face": "Textured carbon-style surface",
      "Core": "Polymer honeycomb profile",
      "Best for": "Fast hands, resets, and all-court rallies"
    },
    "usapStatus": "See event rules"
  },
  {
    "id": "dl-pdl-003",
    "slug": "kitchen-reset-16-paddle",
    "brand": "LEANGEL VONIX",
    "name": "Kitchen Reset 16 Paddle",
    "category": "Paddles",
    "tagline": "Carbon-tech feel with a stable sweet spot for fast exchanges.",
    "description": "Built for controlled resets, quick counters, and confident baseline drives. Choose thickness, color, or feel options where available, then match the paddle to your preferred pace.",
    "price": 299.95,
    "image": "/images/imported/dl-pdl-003.jpg",
    "gallery": [
      "/images/imported/dl-pdl-003.jpg"
    ],
    "color": "Court black",
    "skillLevel": "New player",
    "playStyle": "Power",
    "options": [
      {
        "name": "Thickness",
        "values": [
          "16mm",
          "14mm"
        ]
      },
      {
        "name": "Color",
        "values": [
          "Court black",
          "Pickle lime"
        ]
      }
    ],
    "variants": [
      {
        "id": "dl-pdl-003-16mm-court-black",
        "label": "16mm / Court black",
        "optionValues": {
          "Thickness": "16mm",
          "Color": "Court black"
        },
        "price": 299.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-pdl-003.jpg"
      },
      {
        "id": "dl-pdl-003-16mm-pickle-lime",
        "label": "16mm / Pickle lime",
        "optionValues": {
          "Thickness": "16mm",
          "Color": "Pickle lime"
        },
        "price": 299.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-pdl-003.jpg"
      },
      {
        "id": "dl-pdl-003-14mm-court-black",
        "label": "14mm / Court black",
        "optionValues": {
          "Thickness": "14mm",
          "Color": "Court black"
        },
        "price": 299.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-pdl-003.jpg"
      }
    ],
    "specs": {
      "Brand": "LEANGEL VONIX",
      "Face": "Textured carbon-style surface",
      "Core": "Polymer honeycomb profile",
      "Best for": "Fast hands, resets, and all-court rallies"
    },
    "usapStatus": "See event rules"
  },
  {
    "id": "dl-pdl-004",
    "slug": "baseline-drive-carbon-paddle",
    "brand": "LEANGEL VONIX",
    "name": "Baseline Drive Carbon Paddle",
    "category": "Paddles",
    "tagline": "Carbon-tech feel with a stable sweet spot for fast exchanges.",
    "description": "Built for controlled resets, quick counters, and confident baseline drives. Choose thickness, color, or feel options where available, then match the paddle to your preferred pace.",
    "price": 299.95,
    "image": "/images/imported/dl-pdl-004.jpg",
    "gallery": [
      "/images/imported/dl-pdl-004.jpg"
    ],
    "color": "Court black",
    "skillLevel": "Competitive",
    "playStyle": "Power",
    "options": [
      {
        "name": "Thickness",
        "values": [
          "16mm",
          "14mm"
        ]
      },
      {
        "name": "Color",
        "values": [
          "Court black"
        ]
      }
    ],
    "variants": [
      {
        "id": "dl-pdl-004-16mm-court-black",
        "label": "16mm / Court black",
        "optionValues": {
          "Thickness": "16mm",
          "Color": "Court black"
        },
        "price": 299.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-pdl-004.jpg"
      },
      {
        "id": "dl-pdl-004-14mm-court-black",
        "label": "14mm / Court black",
        "optionValues": {
          "Thickness": "14mm",
          "Color": "Court black"
        },
        "price": 299.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-pdl-004.jpg"
      }
    ],
    "specs": {
      "Brand": "LEANGEL VONIX",
      "Face": "Textured carbon-style surface",
      "Core": "Polymer honeycomb profile",
      "Best for": "Fast hands, resets, and all-court rallies"
    },
    "usapStatus": "See event rules"
  },
  {
    "id": "dl-pdl-005",
    "slug": "third-shot-tempo-paddle",
    "brand": "LEANGEL VONIX",
    "name": "Third Shot Tempo Paddle",
    "category": "Paddles",
    "tagline": "Carbon-tech feel with a stable sweet spot for fast exchanges.",
    "description": "Built for controlled resets, quick counters, and confident baseline drives. Choose thickness, color, or feel options where available, then match the paddle to your preferred pace.",
    "price": 299.95,
    "image": "/images/imported/dl-pdl-005.jpg",
    "gallery": [
      "/images/imported/dl-pdl-005.jpg"
    ],
    "color": "Court black",
    "skillLevel": "Club regular",
    "playStyle": "Power",
    "options": [
      {
        "name": "Thickness",
        "values": [
          "16mm",
          "14mm"
        ]
      },
      {
        "name": "Color",
        "values": [
          "Court black"
        ]
      }
    ],
    "variants": [
      {
        "id": "dl-pdl-005-16mm-court-black",
        "label": "16mm / Court black",
        "optionValues": {
          "Thickness": "16mm",
          "Color": "Court black"
        },
        "price": 299.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-pdl-005.jpg"
      },
      {
        "id": "dl-pdl-005-14mm-court-black",
        "label": "14mm / Court black",
        "optionValues": {
          "Thickness": "14mm",
          "Color": "Court black"
        },
        "price": 299.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-pdl-005.jpg"
      }
    ],
    "specs": {
      "Brand": "LEANGEL VONIX",
      "Face": "Textured carbon-style surface",
      "Core": "Polymer honeycomb profile",
      "Best for": "Fast hands, resets, and all-court rallies"
    },
    "usapStatus": "See event rules"
  },
  {
    "id": "dl-pdl-006",
    "slug": "net-rush-elongated-paddle",
    "brand": "LEANGEL VONIX",
    "name": "Net Rush Elongated Paddle",
    "category": "Paddles",
    "tagline": "Carbon-tech feel with a stable sweet spot for fast exchanges.",
    "description": "Built for controlled resets, quick counters, and confident baseline drives. Choose thickness, color, or feel options where available, then match the paddle to your preferred pace.",
    "price": 299.95,
    "image": "/images/imported/dl-pdl-006.jpg",
    "gallery": [
      "/images/imported/dl-pdl-006.jpg"
    ],
    "color": "Court black",
    "skillLevel": "New player",
    "playStyle": "Power",
    "options": [
      {
        "name": "Thickness",
        "values": [
          "16mm"
        ]
      },
      {
        "name": "Color",
        "values": [
          "Court black"
        ]
      }
    ],
    "variants": [
      {
        "id": "dl-pdl-006-16mm-court-black",
        "label": "16mm / Court black",
        "optionValues": {
          "Thickness": "16mm",
          "Color": "Court black"
        },
        "price": 299.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-pdl-006.jpg"
      }
    ],
    "specs": {
      "Brand": "LEANGEL VONIX",
      "Face": "Textured carbon-style surface",
      "Core": "Polymer honeycomb profile",
      "Best for": "Fast hands, resets, and all-court rallies"
    },
    "usapStatus": "See event rules"
  },
  {
    "id": "dl-pdl-007",
    "slug": "quiet-hands-control-paddle",
    "brand": "LEANGEL VONIX",
    "name": "Quiet Hands Control Paddle",
    "category": "Paddles",
    "tagline": "Carbon-tech feel with a stable sweet spot for fast exchanges.",
    "description": "Built for controlled resets, quick counters, and confident baseline drives. Choose thickness, color, or feel options where available, then match the paddle to your preferred pace.",
    "price": 249.95,
    "image": "/images/imported/dl-pdl-007.jpg",
    "gallery": [
      "/images/imported/dl-pdl-007.jpg"
    ],
    "color": "Pickle lime",
    "skillLevel": "Competitive",
    "playStyle": "Power",
    "options": [],
    "variants": [
      {
        "id": "dl-pdl-007-standard",
        "label": "Standard",
        "optionValues": {},
        "price": 249.95,
        "inventoryStatus": "low-stock",
        "variantImage": "/images/imported/dl-pdl-007.jpg"
      }
    ],
    "specs": {
      "Brand": "LEANGEL VONIX",
      "Face": "Textured carbon-style surface",
      "Core": "Polymer honeycomb profile",
      "Best for": "Fast hands, resets, and all-court rallies"
    },
    "usapStatus": "See event rules"
  },
  {
    "id": "dl-pdl-008",
    "slug": "doubles-lab-hybrid-paddle",
    "brand": "LEANGEL VONIX",
    "name": "Doubles Lab Hybrid Paddle",
    "category": "Paddles",
    "tagline": "Carbon-tech feel with a stable sweet spot for fast exchanges.",
    "description": "Built for controlled resets, quick counters, and confident baseline drives. Choose thickness, color, or feel options where available, then match the paddle to your preferred pace.",
    "price": 249.95,
    "image": "/images/imported/dl-pdl-008.jpg",
    "gallery": [
      "/images/imported/dl-pdl-008.jpg"
    ],
    "color": "Pickle lime",
    "skillLevel": "Club regular",
    "playStyle": "Power",
    "options": [],
    "variants": [
      {
        "id": "dl-pdl-008-standard",
        "label": "Standard",
        "optionValues": {},
        "price": 249.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-pdl-008.jpg"
      }
    ],
    "specs": {
      "Brand": "LEANGEL VONIX",
      "Face": "Textured carbon-style surface",
      "Core": "Polymer honeycomb profile",
      "Best for": "Fast hands, resets, and all-court rallies"
    },
    "usapStatus": "See event rules",
    "bestSeller": true
  },
  {
    "id": "dl-pdl-009",
    "slug": "spin-window-carbon-paddle",
    "brand": "LEANGEL VONIX",
    "name": "Spin Window Carbon Paddle",
    "category": "Paddles",
    "tagline": "Carbon-tech feel with a stable sweet spot for fast exchanges.",
    "description": "Built for controlled resets, quick counters, and confident baseline drives. Choose thickness, color, or feel options where available, then match the paddle to your preferred pace.",
    "price": 249.95,
    "image": "/images/imported/dl-pdl-009.jpg",
    "gallery": [
      "/images/imported/dl-pdl-009.jpg"
    ],
    "color": "Pickle lime",
    "skillLevel": "New player",
    "playStyle": "Power",
    "options": [],
    "variants": [
      {
        "id": "dl-pdl-009-standard",
        "label": "Standard",
        "optionValues": {},
        "price": 249.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-pdl-009.jpg"
      }
    ],
    "specs": {
      "Brand": "LEANGEL VONIX",
      "Face": "Textured carbon-style surface",
      "Core": "Polymer honeycomb profile",
      "Best for": "Fast hands, resets, and all-court rallies"
    },
    "usapStatus": "See event rules"
  },
  {
    "id": "dl-pdl-010",
    "slug": "court-voltage-power-paddle",
    "brand": "LEANGEL VONIX",
    "name": "Court Voltage Power Paddle",
    "category": "Paddles",
    "tagline": "Carbon-tech feel with a stable sweet spot for fast exchanges.",
    "description": "Built for controlled resets, quick counters, and confident baseline drives. Choose thickness, color, or feel options where available, then match the paddle to your preferred pace.",
    "price": 249.95,
    "image": "/images/imported/dl-pdl-010.jpg",
    "gallery": [
      "/images/imported/dl-pdl-010.jpg"
    ],
    "color": "Pickle lime",
    "skillLevel": "Competitive",
    "playStyle": "Power",
    "options": [],
    "variants": [
      {
        "id": "dl-pdl-010-standard",
        "label": "Standard",
        "optionValues": {},
        "price": 249.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-pdl-010.jpg"
      }
    ],
    "specs": {
      "Brand": "LEANGEL VONIX",
      "Face": "Textured carbon-style surface",
      "Core": "Polymer honeycomb profile",
      "Best for": "Fast hands, resets, and all-court rallies"
    },
    "usapStatus": "See event rules",
    "newArrival": true
  },
  {
    "id": "dl-pdl-011",
    "slug": "sunday-ladder-paddle",
    "brand": "LEANGEL VONIX",
    "name": "Sunday Ladder Paddle",
    "category": "Paddles",
    "tagline": "Carbon-tech feel with a stable sweet spot for fast exchanges.",
    "description": "Built for controlled resets, quick counters, and confident baseline drives. Choose thickness, color, or feel options where available, then match the paddle to your preferred pace.",
    "price": 249.95,
    "image": "/images/imported/dl-pdl-011.jpg",
    "gallery": [
      "/images/imported/dl-pdl-011.jpg"
    ],
    "color": "Pickle lime",
    "skillLevel": "Club regular",
    "playStyle": "Power",
    "options": [],
    "variants": [
      {
        "id": "dl-pdl-011-standard",
        "label": "Standard",
        "optionValues": {},
        "price": 249.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-pdl-011.jpg"
      }
    ],
    "specs": {
      "Brand": "LEANGEL VONIX",
      "Face": "Textured carbon-style surface",
      "Core": "Polymer honeycomb profile",
      "Best for": "Fast hands, resets, and all-court rallies"
    },
    "usapStatus": "See event rules"
  },
  {
    "id": "dl-pdl-012",
    "slug": "carbon-flex-team-paddle",
    "brand": "LEANGEL VONIX",
    "name": "Carbon Flex Team Paddle",
    "category": "Paddles",
    "tagline": "Carbon-tech feel with a stable sweet spot for fast exchanges.",
    "description": "Built for controlled resets, quick counters, and confident baseline drives. Choose thickness, color, or feel options where available, then match the paddle to your preferred pace.",
    "price": 249.95,
    "image": "/images/imported/dl-pdl-012.jpg",
    "gallery": [
      "/images/imported/dl-pdl-012.jpg"
    ],
    "color": "Pickle lime",
    "skillLevel": "New player",
    "playStyle": "Power",
    "options": [],
    "variants": [
      {
        "id": "dl-pdl-012-standard",
        "label": "Standard",
        "optionValues": {},
        "price": 249.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-pdl-012.jpg"
      }
    ],
    "specs": {
      "Brand": "LEANGEL VONIX",
      "Face": "Textured carbon-style surface",
      "Core": "Polymer honeycomb profile",
      "Best for": "Fast hands, resets, and all-court rallies"
    },
    "usapStatus": "See event rules",
    "featured": true
  },
  {
    "id": "dl-ball-001",
    "slug": "signal-40-outdoor-balls",
    "brand": "LEANGEL VONIX",
    "name": "Signal 40 Outdoor Balls",
    "category": "Balls",
    "tagline": "High-visibility practice inventory for steady open-play rotation.",
    "description": "Designed for visible flight, repeat drills, and weekly court rotation. Pack options scale for casual games, practice groups, and tournament prep.",
    "price": 9.95,
    "image": "/images/imported/dl-ball-001.jpg",
    "gallery": [
      "/images/imported/dl-ball-001.jpg"
    ],
    "color": "Pickle lime",
    "skillLevel": "New player",
    "playStyle": "Training",
    "options": [
      {
        "name": "Pack count",
        "values": [
          "3 Pack"
        ]
      }
    ],
    "variants": [
      {
        "id": "dl-ball-001-3-pack",
        "label": "3 Pack",
        "optionValues": {
          "Pack count": "3 Pack"
        },
        "price": 9.95,
        "inventoryStatus": "low-stock",
        "variantImage": "/images/imported/dl-ball-001.jpg"
      }
    ],
    "specs": {
      "Brand": "LEANGEL VONIX",
      "Type": "Outdoor pickleball pack",
      "Best for": "Practice rotation and club sessions",
      "Visibility": "High-contrast court color"
    },
    "usapStatus": "Training use",
    "featured": true,
    "bestSeller": true,
    "newArrival": true
  },
  {
    "id": "dl-ball-002",
    "slug": "club-night-lime-balls",
    "brand": "LEANGEL VONIX",
    "name": "Club Night Lime Balls",
    "category": "Balls",
    "tagline": "High-visibility practice inventory for steady open-play rotation.",
    "description": "Designed for visible flight, repeat drills, and weekly court rotation. Pack options scale for casual games, practice groups, and tournament prep.",
    "price": 29.95,
    "image": "/images/imported/dl-ball-002.jpg",
    "gallery": [
      "/images/imported/dl-ball-002.jpg"
    ],
    "color": "Pickle lime",
    "skillLevel": "Club regular",
    "playStyle": "Training",
    "options": [
      {
        "name": "Pack count",
        "values": [
          "12 Pack"
        ]
      }
    ],
    "variants": [
      {
        "id": "dl-ball-002-12-pack",
        "label": "12 Pack",
        "optionValues": {
          "Pack count": "12 Pack"
        },
        "price": 29.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-ball-002.jpg"
      }
    ],
    "specs": {
      "Brand": "LEANGEL VONIX",
      "Type": "Outdoor pickleball pack",
      "Best for": "Practice rotation and club sessions",
      "Visibility": "High-contrast court color"
    },
    "usapStatus": "Training use"
  },
  {
    "id": "dl-ball-003",
    "slug": "rally-orange-outdoor-balls",
    "brand": "LEANGEL VONIX",
    "name": "Rally Orange Outdoor Balls",
    "category": "Balls",
    "tagline": "High-visibility practice inventory for steady open-play rotation.",
    "description": "Designed for visible flight, repeat drills, and weekly court rotation. Pack options scale for casual games, practice groups, and tournament prep.",
    "price": 99.95,
    "image": "/images/imported/dl-ball-003.jpg",
    "gallery": [
      "/images/imported/dl-ball-003.jpg"
    ],
    "color": "Pickle lime",
    "skillLevel": "Club regular",
    "playStyle": "Training",
    "options": [
      {
        "name": "Pack count",
        "values": [
          "40 Pack"
        ]
      }
    ],
    "variants": [
      {
        "id": "dl-ball-003-40-pack",
        "label": "40 Pack",
        "optionValues": {
          "Pack count": "40 Pack"
        },
        "price": 99.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-ball-003.jpg"
      }
    ],
    "specs": {
      "Brand": "LEANGEL VONIX",
      "Type": "Outdoor pickleball pack",
      "Best for": "Practice rotation and club sessions",
      "Visibility": "High-contrast court color"
    },
    "usapStatus": "Training use"
  },
  {
    "id": "dl-ball-004",
    "slug": "drill-bucket-refill-balls",
    "brand": "LEANGEL VONIX",
    "name": "Drill Bucket Refill Balls",
    "category": "Balls",
    "tagline": "High-visibility practice inventory for steady open-play rotation.",
    "description": "Designed for visible flight, repeat drills, and weekly court rotation. Pack options scale for casual games, practice groups, and tournament prep.",
    "price": 199.95,
    "image": "/images/imported/dl-ball-004.jpg",
    "gallery": [
      "/images/imported/dl-ball-004.jpg"
    ],
    "color": "Pickle lime",
    "skillLevel": "Club regular",
    "playStyle": "Training",
    "options": [
      {
        "name": "Pack count",
        "values": [
          "100 Pack"
        ]
      }
    ],
    "variants": [
      {
        "id": "dl-ball-004-100-pack",
        "label": "100 Pack",
        "optionValues": {
          "Pack count": "100 Pack"
        },
        "price": 199.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-ball-004.jpg"
      }
    ],
    "specs": {
      "Brand": "LEANGEL VONIX",
      "Type": "Outdoor pickleball pack",
      "Best for": "Practice rotation and club sessions",
      "Visibility": "High-contrast court color"
    },
    "usapStatus": "Training use"
  },
  {
    "id": "dl-ball-005",
    "slug": "cold-morning-practice-balls",
    "brand": "LEANGEL VONIX",
    "name": "Cold Morning Practice Balls",
    "category": "Balls",
    "tagline": "High-visibility practice inventory for steady open-play rotation.",
    "description": "Designed for visible flight, repeat drills, and weekly court rotation. Pack options scale for casual games, practice groups, and tournament prep.",
    "price": 49.95,
    "image": "/images/imported/dl-ball-005.jpg",
    "gallery": [
      "/images/imported/dl-ball-005.jpg"
    ],
    "color": "Pickle lime",
    "skillLevel": "New player",
    "playStyle": "Training",
    "options": [
      {
        "name": "Pack count",
        "values": [
          "20 pack"
        ]
      }
    ],
    "variants": [
      {
        "id": "dl-ball-005-20-pack",
        "label": "20 pack",
        "optionValues": {
          "Pack count": "20 pack"
        },
        "price": 49.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-ball-005.jpg"
      }
    ],
    "specs": {
      "Brand": "LEANGEL VONIX",
      "Type": "Outdoor pickleball pack",
      "Best for": "Practice rotation and club sessions",
      "Visibility": "High-contrast court color"
    },
    "usapStatus": "Training use"
  },
  {
    "id": "dl-ball-006",
    "slug": "open-play-rotation-balls",
    "brand": "LEANGEL VONIX",
    "name": "Open Play Rotation Balls",
    "category": "Balls",
    "tagline": "High-visibility practice inventory for steady open-play rotation.",
    "description": "Designed for visible flight, repeat drills, and weekly court rotation. Pack options scale for casual games, practice groups, and tournament prep.",
    "price": 11.95,
    "image": "/images/imported/dl-ball-006.jpg",
    "gallery": [
      "/images/imported/dl-ball-006.jpg"
    ],
    "color": "Pickle lime",
    "skillLevel": "Club regular",
    "playStyle": "Training",
    "options": [
      {
        "name": "Pack count",
        "values": [
          "4 pack"
        ]
      }
    ],
    "variants": [
      {
        "id": "dl-ball-006-4-pack",
        "label": "4 pack",
        "optionValues": {
          "Pack count": "4 pack"
        },
        "price": 11.95,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-ball-006.jpg"
      }
    ],
    "specs": {
      "Brand": "LEANGEL VONIX",
      "Type": "Outdoor pickleball pack",
      "Best for": "Practice rotation and club sessions",
      "Visibility": "High-contrast court color"
    },
    "usapStatus": "Training use"
  },
  {
    "id": "dl-ball-007",
    "slug": "back-fence-ball-pack",
    "brand": "LEANGEL VONIX",
    "name": "Back Fence Ball Pack",
    "category": "Balls",
    "tagline": "High-visibility practice inventory for steady open-play rotation.",
    "description": "Designed for visible flight, repeat drills, and weekly court rotation. Pack options scale for casual games, practice groups, and tournament prep.",
    "price": 199.95,
    "image": "/images/imported/dl-ball-007.jpg",
    "gallery": [
      "/images/imported/dl-ball-007.jpg"
    ],
    "color": "Pickle lime",
    "skillLevel": "Club regular",
    "playStyle": "Training",
    "options": [
      {
        "name": "Pack count",
        "values": [
          "100 pack"
        ]
      }
    ],
    "variants": [
      {
        "id": "dl-ball-007-100-pack",
        "label": "100 pack",
        "optionValues": {
          "Pack count": "100 pack"
        },
        "price": 199.95,
        "inventoryStatus": "low-stock",
        "variantImage": "/images/imported/dl-ball-007.jpg"
      }
    ],
    "specs": {
      "Brand": "LEANGEL VONIX",
      "Type": "Outdoor pickleball pack",
      "Best for": "Practice rotation and club sessions",
      "Visibility": "High-contrast court color"
    },
    "usapStatus": "Training use"
  },
  {
    "id": "dl-ball-008",
    "slug": "tournament-prep-practice-balls",
    "brand": "LEANGEL VONIX",
    "name": "Tournament Prep Practice Balls",
    "category": "Balls",
    "tagline": "High-visibility practice inventory for steady open-play rotation.",
    "description": "Designed for visible flight, repeat drills, and weekly court rotation. Pack options scale for casual games, practice groups, and tournament prep.",
    "price": 10,
    "compareAt": 15,
    "image": "/images/imported/dl-ball-008.png",
    "gallery": [
      "/images/imported/dl-ball-008.png"
    ],
    "color": "Pickle lime",
    "skillLevel": "Club regular",
    "playStyle": "Training",
    "options": [
      {
        "name": "Pack count",
        "values": [
          "4 Pack"
        ]
      }
    ],
    "variants": [
      {
        "id": "dl-ball-008-4-pack",
        "label": "4 Pack",
        "optionValues": {
          "Pack count": "4 Pack"
        },
        "price": 10,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-ball-008.png"
      }
    ],
    "specs": {
      "Brand": "LEANGEL VONIX",
      "Type": "Outdoor pickleball pack",
      "Best for": "Practice rotation and club sessions",
      "Visibility": "High-contrast court color"
    },
    "usapStatus": "Training use",
    "bestSeller": true
  },
  {
    "id": "dl-bag-001",
    "slug": "baseline-sling-bag",
    "brand": "LEANGEL VONIX",
    "name": "Baseline Sling Bag",
    "category": "Bags",
    "tagline": "Organized court carry for paddles, layers, balls, and small essentials.",
    "description": "Structured storage keeps paddles, apparel, hydration, and accessories separated so court days stay organized from warmup to post-match.",
    "price": 109.95,
    "image": "/images/imported/dl-bag-001.jpg",
    "gallery": [
      "/images/imported/dl-bag-001.jpg"
    ],
    "color": "Court black",
    "skillLevel": "New player",
    "playStyle": "Travel",
    "options": [
      {
        "name": "Color",
        "values": [
          "Court black",
          "Pickle lime",
          "Signal red",
          "Deep navy"
        ]
      }
    ],
    "variants": [
      {
        "id": "dl-bag-001-court-black",
        "label": "Court black",
        "optionValues": {
          "Color": "Court black"
        },
        "price": 109.95,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-bag-001.jpg"
      },
      {
        "id": "dl-bag-001-pickle-lime",
        "label": "Pickle lime",
        "optionValues": {
          "Color": "Pickle lime"
        },
        "price": 109.95,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-bag-001.jpg"
      },
      {
        "id": "dl-bag-001-signal-red",
        "label": "Signal red",
        "optionValues": {
          "Color": "Signal red"
        },
        "price": 109.95,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-bag-001.jpg"
      },
      {
        "id": "dl-bag-001-deep-navy",
        "label": "Deep navy",
        "optionValues": {
          "Color": "Deep navy"
        },
        "price": 109.95,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-bag-001.jpg"
      }
    ],
    "specs": {
      "Brand": "LEANGEL VONIX",
      "Storage": "Paddles, balls, layers, and small essentials",
      "Best for": "League nights and travel days",
      "Care": "Spot clean and air dry"
    },
    "usapStatus": "Training use",
    "featured": true,
    "bestSeller": true,
    "newArrival": true
  },
  {
    "id": "dl-bag-002",
    "slug": "weekend-court-bag",
    "brand": "LEANGEL VONIX",
    "name": "Weekend Court Bag",
    "category": "Bags",
    "tagline": "Organized court carry for paddles, layers, balls, and small essentials.",
    "description": "Structured storage keeps paddles, apparel, hydration, and accessories separated so court days stay organized from warmup to post-match.",
    "price": 139.95,
    "image": "/images/imported/dl-bag-002.jpg",
    "gallery": [
      "/images/imported/dl-bag-002.jpg"
    ],
    "color": "Court black",
    "skillLevel": "Club regular",
    "playStyle": "Travel",
    "options": [
      {
        "name": "Color",
        "values": [
          "Court black",
          "Pickle lime",
          "Signal red",
          "Deep navy"
        ]
      }
    ],
    "variants": [
      {
        "id": "dl-bag-002-court-black",
        "label": "Court black",
        "optionValues": {
          "Color": "Court black"
        },
        "price": 139.95,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-bag-002.jpg"
      },
      {
        "id": "dl-bag-002-pickle-lime",
        "label": "Pickle lime",
        "optionValues": {
          "Color": "Pickle lime"
        },
        "price": 139.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-bag-002.jpg"
      },
      {
        "id": "dl-bag-002-signal-red",
        "label": "Signal red",
        "optionValues": {
          "Color": "Signal red"
        },
        "price": 139.95,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-bag-002.jpg"
      },
      {
        "id": "dl-bag-002-deep-navy",
        "label": "Deep navy",
        "optionValues": {
          "Color": "Deep navy"
        },
        "price": 139.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-bag-002.jpg"
      }
    ],
    "specs": {
      "Brand": "LEANGEL VONIX",
      "Storage": "Paddles, balls, layers, and small essentials",
      "Best for": "League nights and travel days",
      "Care": "Spot clean and air dry"
    },
    "usapStatus": "Training use"
  },
  {
    "id": "dl-bag-003",
    "slug": "doubles-session-duffel",
    "brand": "LEANGEL VONIX",
    "name": "Doubles Session Duffel",
    "category": "Bags",
    "tagline": "Organized court carry for paddles, layers, balls, and small essentials.",
    "description": "Structured storage keeps paddles, apparel, hydration, and accessories separated so court days stay organized from warmup to post-match.",
    "price": 139.95,
    "image": "/images/imported/dl-bag-003.jpg",
    "gallery": [
      "/images/imported/dl-bag-003.jpg"
    ],
    "color": "Court black",
    "skillLevel": "Club regular",
    "playStyle": "Travel",
    "options": [
      {
        "name": "Color",
        "values": [
          "Court black",
          "Pickle lime",
          "Signal red",
          "Deep navy"
        ]
      }
    ],
    "variants": [
      {
        "id": "dl-bag-003-court-black",
        "label": "Court black",
        "optionValues": {
          "Color": "Court black"
        },
        "price": 139.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-bag-003.jpg"
      },
      {
        "id": "dl-bag-003-pickle-lime",
        "label": "Pickle lime",
        "optionValues": {
          "Color": "Pickle lime"
        },
        "price": 139.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-bag-003.jpg"
      },
      {
        "id": "dl-bag-003-signal-red",
        "label": "Signal red",
        "optionValues": {
          "Color": "Signal red"
        },
        "price": 139.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-bag-003.jpg"
      },
      {
        "id": "dl-bag-003-deep-navy",
        "label": "Deep navy",
        "optionValues": {
          "Color": "Deep navy"
        },
        "price": 139.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-bag-003.jpg"
      }
    ],
    "specs": {
      "Brand": "LEANGEL VONIX",
      "Storage": "Paddles, balls, layers, and small essentials",
      "Best for": "League nights and travel days",
      "Care": "Spot clean and air dry"
    },
    "usapStatus": "Training use"
  },
  {
    "id": "dl-bag-004",
    "slug": "carbon-panel-backpack",
    "brand": "LEANGEL VONIX",
    "name": "Carbon Panel Backpack",
    "category": "Bags",
    "tagline": "Organized court carry for paddles, layers, balls, and small essentials.",
    "description": "Structured storage keeps paddles, apparel, hydration, and accessories separated so court days stay organized from warmup to post-match.",
    "price": 109.95,
    "image": "/images/imported/dl-bag-004.png",
    "gallery": [
      "/images/imported/dl-bag-004.png"
    ],
    "color": "Court black",
    "skillLevel": "Club regular",
    "playStyle": "Travel",
    "options": [
      {
        "name": "Color",
        "values": [
          "Court black",
          "Pickle lime",
          "Signal red",
          "Deep navy"
        ]
      }
    ],
    "variants": [
      {
        "id": "dl-bag-004-court-black",
        "label": "Court black",
        "optionValues": {
          "Color": "Court black"
        },
        "price": 109.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-bag-004.png"
      },
      {
        "id": "dl-bag-004-pickle-lime",
        "label": "Pickle lime",
        "optionValues": {
          "Color": "Pickle lime"
        },
        "price": 109.95,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-bag-004.png"
      },
      {
        "id": "dl-bag-004-signal-red",
        "label": "Signal red",
        "optionValues": {
          "Color": "Signal red"
        },
        "price": 109.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-bag-004.png"
      },
      {
        "id": "dl-bag-004-deep-navy",
        "label": "Deep navy",
        "optionValues": {
          "Color": "Deep navy"
        },
        "price": 109.95,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-bag-004.png"
      }
    ],
    "specs": {
      "Brand": "LEANGEL VONIX",
      "Storage": "Paddles, balls, layers, and small essentials",
      "Best for": "League nights and travel days",
      "Care": "Spot clean and air dry"
    },
    "usapStatus": "Training use"
  },
  {
    "id": "dl-bag-005",
    "slug": "warmup-sling-pack",
    "brand": "LEANGEL VONIX",
    "name": "Warmup Sling Pack",
    "category": "Bags",
    "tagline": "Organized court carry for paddles, layers, balls, and small essentials.",
    "description": "Structured storage keeps paddles, apparel, hydration, and accessories separated so court days stay organized from warmup to post-match.",
    "price": 44.95,
    "image": "/images/imported/dl-bag-005.jpg",
    "gallery": [
      "/images/imported/dl-bag-005.jpg"
    ],
    "color": "Court black",
    "skillLevel": "New player",
    "playStyle": "Travel",
    "options": [
      {
        "name": "Color",
        "values": [
          "Court black",
          "Pickle lime",
          "Signal red"
        ]
      }
    ],
    "variants": [
      {
        "id": "dl-bag-005-court-black",
        "label": "Court black",
        "optionValues": {
          "Color": "Court black"
        },
        "price": 44.95,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-bag-005.jpg"
      },
      {
        "id": "dl-bag-005-pickle-lime",
        "label": "Pickle lime",
        "optionValues": {
          "Color": "Pickle lime"
        },
        "price": 44.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-bag-005.jpg"
      },
      {
        "id": "dl-bag-005-signal-red",
        "label": "Signal red",
        "optionValues": {
          "Color": "Signal red"
        },
        "price": 44.95,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-bag-005.jpg"
      }
    ],
    "specs": {
      "Brand": "LEANGEL VONIX",
      "Storage": "Paddles, balls, layers, and small essentials",
      "Best for": "League nights and travel days",
      "Care": "Spot clean and air dry"
    },
    "usapStatus": "Training use"
  },
  {
    "id": "dl-bag-006",
    "slug": "recovery-court-tote",
    "brand": "LEANGEL VONIX",
    "name": "Recovery Court Tote",
    "category": "Bags",
    "tagline": "Organized court carry for paddles, layers, balls, and small essentials.",
    "description": "Structured storage keeps paddles, apparel, hydration, and accessories separated so court days stay organized from warmup to post-match.",
    "price": 99.95,
    "image": "/images/imported/dl-bag-006.jpg",
    "gallery": [
      "/images/imported/dl-bag-006.jpg"
    ],
    "color": "Court black",
    "skillLevel": "Club regular",
    "playStyle": "Travel",
    "options": [
      {
        "name": "Color",
        "values": [
          "Court black",
          "Pickle lime"
        ]
      }
    ],
    "variants": [
      {
        "id": "dl-bag-006-court-black",
        "label": "Court black",
        "optionValues": {
          "Color": "Court black"
        },
        "price": 99.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-bag-006.jpg"
      },
      {
        "id": "dl-bag-006-pickle-lime",
        "label": "Pickle lime",
        "optionValues": {
          "Color": "Pickle lime"
        },
        "price": 99.95,
        "inventoryStatus": "low-stock",
        "variantImage": "/images/imported/dl-bag-006.jpg"
      }
    ],
    "specs": {
      "Brand": "LEANGEL VONIX",
      "Storage": "Paddles, balls, layers, and small essentials",
      "Best for": "League nights and travel days",
      "Care": "Spot clean and air dry"
    },
    "usapStatus": "Training use"
  },
  {
    "id": "dl-bag-007",
    "slug": "club-locker-backpack",
    "brand": "LEANGEL VONIX",
    "name": "Club Locker Backpack",
    "category": "Bags",
    "tagline": "Organized court carry for paddles, layers, balls, and small essentials.",
    "description": "Structured storage keeps paddles, apparel, hydration, and accessories separated so court days stay organized from warmup to post-match.",
    "price": 139.95,
    "image": "/images/imported/dl-bag-007.jpg",
    "gallery": [
      "/images/imported/dl-bag-007.jpg"
    ],
    "color": "Court black",
    "skillLevel": "Club regular",
    "playStyle": "Travel",
    "options": [
      {
        "name": "Color",
        "values": [
          "Court black",
          "Pickle lime"
        ]
      }
    ],
    "variants": [
      {
        "id": "dl-bag-007-court-black",
        "label": "Court black",
        "optionValues": {
          "Color": "Court black"
        },
        "price": 139.95,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-bag-007.jpg"
      },
      {
        "id": "dl-bag-007-pickle-lime",
        "label": "Pickle lime",
        "optionValues": {
          "Color": "Pickle lime"
        },
        "price": 139.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-bag-007.jpg"
      }
    ],
    "specs": {
      "Brand": "LEANGEL VONIX",
      "Storage": "Paddles, balls, layers, and small essentials",
      "Best for": "League nights and travel days",
      "Care": "Spot clean and air dry"
    },
    "usapStatus": "Training use"
  },
  {
    "id": "dl-bag-008",
    "slug": "sideline-cooler-carry",
    "brand": "LEANGEL VONIX",
    "name": "Sideline Cooler Carry",
    "category": "Bags",
    "tagline": "Organized court carry for paddles, layers, balls, and small essentials.",
    "description": "Structured storage keeps paddles, apparel, hydration, and accessories separated so court days stay organized from warmup to post-match.",
    "price": 59.95,
    "image": "/images/imported/dl-bag-008.jpg",
    "gallery": [
      "/images/imported/dl-bag-008.jpg"
    ],
    "color": "Pickle lime",
    "skillLevel": "Club regular",
    "playStyle": "Travel",
    "options": [],
    "variants": [
      {
        "id": "dl-bag-008-standard",
        "label": "Standard",
        "optionValues": {},
        "price": 59.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-bag-008.jpg"
      }
    ],
    "specs": {
      "Brand": "LEANGEL VONIX",
      "Storage": "Paddles, balls, layers, and small essentials",
      "Best for": "League nights and travel days",
      "Care": "Spot clean and air dry"
    },
    "usapStatus": "Training use",
    "bestSeller": true
  },
  {
    "id": "dl-ess-001",
    "slug": "tack-overgrip-set",
    "brand": "LEANGEL VONIX",
    "name": "Tack Overgrip Set",
    "category": "Court Essentials",
    "tagline": "Small gear that keeps handles fresh, protected, and ready.",
    "description": "Keep the small details dialed: grip feel, paddle protection, sweat control, and sideline readiness without adding unnecessary bulk.",
    "price": 12.95,
    "image": "/images/imported/dl-ess-001.png",
    "gallery": [
      "/images/imported/dl-ess-001.png"
    ],
    "color": "Court black",
    "skillLevel": "New player",
    "playStyle": "Training",
    "options": [
      {
        "name": "Color",
        "values": [
          "Court black",
          "Pickle lime"
        ]
      }
    ],
    "variants": [
      {
        "id": "dl-ess-001-court-black",
        "label": "Court black",
        "optionValues": {
          "Color": "Court black"
        },
        "price": 12.95,
        "inventoryStatus": "low-stock",
        "variantImage": "/images/imported/dl-ess-001.png"
      },
      {
        "id": "dl-ess-001-pickle-lime",
        "label": "Pickle lime",
        "optionValues": {
          "Color": "Pickle lime"
        },
        "price": 12.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-ess-001.png"
      }
    ],
    "specs": {
      "Brand": "LEANGEL VONIX",
      "Use": "Grip, protection, hydration, or sideline utility",
      "Best for": "Weekly maintenance and match-day readiness",
      "Care": "Wipe clean after play"
    },
    "usapStatus": "Training use",
    "featured": true,
    "bestSeller": true,
    "newArrival": true
  },
  {
    "id": "dl-ess-002",
    "slug": "edge-guard-tape-kit",
    "brand": "LEANGEL VONIX",
    "name": "Edge Guard Tape Kit",
    "category": "Court Essentials",
    "tagline": "Small gear that keeps handles fresh, protected, and ready.",
    "description": "Keep the small details dialed: grip feel, paddle protection, sweat control, and sideline readiness without adding unnecessary bulk.",
    "price": 12.95,
    "image": "/images/imported/dl-ess-002.jpg",
    "gallery": [
      "/images/imported/dl-ess-002.jpg"
    ],
    "color": "Court black",
    "skillLevel": "Club regular",
    "playStyle": "Training",
    "options": [
      {
        "name": "Color",
        "values": [
          "Court black"
        ]
      }
    ],
    "variants": [
      {
        "id": "dl-ess-002-court-black",
        "label": "Court black",
        "optionValues": {
          "Color": "Court black"
        },
        "price": 12.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-ess-002.jpg"
      }
    ],
    "specs": {
      "Brand": "LEANGEL VONIX",
      "Use": "Grip, protection, hydration, or sideline utility",
      "Best for": "Weekly maintenance and match-day readiness",
      "Care": "Wipe clean after play"
    },
    "usapStatus": "Training use"
  },
  {
    "id": "dl-ess-003",
    "slug": "clear-edge-shield-roll",
    "brand": "LEANGEL VONIX",
    "name": "Clear Edge Shield Roll",
    "category": "Court Essentials",
    "tagline": "Small gear that keeps handles fresh, protected, and ready.",
    "description": "Keep the small details dialed: grip feel, paddle protection, sweat control, and sideline readiness without adding unnecessary bulk.",
    "price": 12.95,
    "image": "/images/imported/dl-ess-003.jpg",
    "gallery": [
      "/images/imported/dl-ess-003.jpg"
    ],
    "color": "Court black",
    "skillLevel": "Club regular",
    "playStyle": "Training",
    "options": [
      {
        "name": "Width (mm)",
        "values": [
          "28",
          "30"
        ]
      },
      {
        "name": "Length (cm)",
        "values": [
          "80"
        ]
      },
      {
        "name": "Color",
        "values": [
          "Court black",
          "Pickle lime",
          "Signal red",
          "Deep navy"
        ]
      }
    ],
    "variants": [
      {
        "id": "dl-ess-003-28-80-court-black",
        "label": "28 / 80 / Court black",
        "optionValues": {
          "Width (mm)": "28",
          "Length (cm)": "80",
          "Color": "Court black"
        },
        "price": 12.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-ess-003.jpg"
      },
      {
        "id": "dl-ess-003-30-80-court-black",
        "label": "30 / 80 / Court black",
        "optionValues": {
          "Width (mm)": "30",
          "Length (cm)": "80",
          "Color": "Court black"
        },
        "price": 12.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-ess-003.jpg"
      },
      {
        "id": "dl-ess-003-28-80-pickle-lime",
        "label": "28 / 80 / Pickle lime",
        "optionValues": {
          "Width (mm)": "28",
          "Length (cm)": "80",
          "Color": "Pickle lime"
        },
        "price": 12.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-ess-003.jpg"
      },
      {
        "id": "dl-ess-003-30-80-pickle-lime",
        "label": "30 / 80 / Pickle lime",
        "optionValues": {
          "Width (mm)": "30",
          "Length (cm)": "80",
          "Color": "Pickle lime"
        },
        "price": 12.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-ess-003.jpg"
      },
      {
        "id": "dl-ess-003-28-80-signal-red",
        "label": "28 / 80 / Signal red",
        "optionValues": {
          "Width (mm)": "28",
          "Length (cm)": "80",
          "Color": "Signal red"
        },
        "price": 12.95,
        "inventoryStatus": "low-stock",
        "variantImage": "/images/imported/dl-ess-003.jpg"
      },
      {
        "id": "dl-ess-003-30-80-signal-red",
        "label": "30 / 80 / Signal red",
        "optionValues": {
          "Width (mm)": "30",
          "Length (cm)": "80",
          "Color": "Signal red"
        },
        "price": 12.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-ess-003.jpg"
      },
      {
        "id": "dl-ess-003-28-80-deep-navy",
        "label": "28 / 80 / Deep navy",
        "optionValues": {
          "Width (mm)": "28",
          "Length (cm)": "80",
          "Color": "Deep navy"
        },
        "price": 12.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-ess-003.jpg"
      },
      {
        "id": "dl-ess-003-30-80-deep-navy",
        "label": "30 / 80 / Deep navy",
        "optionValues": {
          "Width (mm)": "30",
          "Length (cm)": "80",
          "Color": "Deep navy"
        },
        "price": 12.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-ess-003.jpg"
      }
    ],
    "specs": {
      "Brand": "LEANGEL VONIX",
      "Use": "Grip, protection, hydration, or sideline utility",
      "Best for": "Weekly maintenance and match-day readiness",
      "Care": "Wipe clean after play"
    },
    "usapStatus": "Training use"
  },
  {
    "id": "dl-ess-004",
    "slug": "paddle-cover-sleeve",
    "brand": "LEANGEL VONIX",
    "name": "Paddle Cover Sleeve",
    "category": "Court Essentials",
    "tagline": "Small gear that keeps handles fresh, protected, and ready.",
    "description": "Keep the small details dialed: grip feel, paddle protection, sweat control, and sideline readiness without adding unnecessary bulk.",
    "price": 9.95,
    "image": "/images/imported/dl-ess-004.jpg",
    "gallery": [
      "/images/imported/dl-ess-004.jpg"
    ],
    "color": "Pickle lime",
    "skillLevel": "Club regular",
    "playStyle": "Training",
    "options": [
      {
        "name": "Width (mm)",
        "values": [
          "28",
          "30"
        ]
      },
      {
        "name": "Length (cm)",
        "values": [
          "850"
        ]
      }
    ],
    "variants": [
      {
        "id": "dl-ess-004-28-850",
        "label": "28 / 850",
        "optionValues": {
          "Width (mm)": "28",
          "Length (cm)": "850"
        },
        "price": 9.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-ess-004.jpg"
      },
      {
        "id": "dl-ess-004-30-850",
        "label": "30 / 850",
        "optionValues": {
          "Width (mm)": "30",
          "Length (cm)": "850"
        },
        "price": 9.95,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-ess-004.jpg"
      }
    ],
    "specs": {
      "Brand": "LEANGEL VONIX",
      "Use": "Grip, protection, hydration, or sideline utility",
      "Best for": "Weekly maintenance and match-day readiness",
      "Care": "Wipe clean after play"
    },
    "usapStatus": "Training use"
  },
  {
    "id": "dl-ess-005",
    "slug": "ridge-replacement-grip",
    "brand": "LEANGEL VONIX",
    "name": "Ridge Replacement Grip",
    "category": "Court Essentials",
    "tagline": "Small gear that keeps handles fresh, protected, and ready.",
    "description": "Keep the small details dialed: grip feel, paddle protection, sweat control, and sideline readiness without adding unnecessary bulk.",
    "price": 15.95,
    "image": "/images/imported/dl-ess-005.jpg",
    "gallery": [
      "/images/imported/dl-ess-005.jpg"
    ],
    "color": "Pickle lime",
    "skillLevel": "New player",
    "playStyle": "Training",
    "options": [],
    "variants": [
      {
        "id": "dl-ess-005-standard",
        "label": "Standard",
        "optionValues": {},
        "price": 15.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-ess-005.jpg"
      }
    ],
    "specs": {
      "Brand": "LEANGEL VONIX",
      "Use": "Grip, protection, hydration, or sideline utility",
      "Best for": "Weekly maintenance and match-day readiness",
      "Care": "Wipe clean after play"
    },
    "usapStatus": "Training use"
  },
  {
    "id": "dl-ess-006",
    "slug": "feel-control-grip",
    "brand": "LEANGEL VONIX",
    "name": "Feel Control Grip",
    "category": "Court Essentials",
    "tagline": "Small gear that keeps handles fresh, protected, and ready.",
    "description": "Keep the small details dialed: grip feel, paddle protection, sweat control, and sideline readiness without adding unnecessary bulk.",
    "price": 15.95,
    "image": "/images/imported/dl-ess-006.jpg",
    "gallery": [
      "/images/imported/dl-ess-006.jpg"
    ],
    "color": "Court black",
    "skillLevel": "Club regular",
    "playStyle": "Training",
    "options": [
      {
        "name": "Color",
        "values": [
          "Court black",
          "Pickle lime",
          "Signal red"
        ]
      }
    ],
    "variants": [
      {
        "id": "dl-ess-006-court-black",
        "label": "Court black",
        "optionValues": {
          "Color": "Court black"
        },
        "price": 15.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-ess-006.jpg"
      },
      {
        "id": "dl-ess-006-pickle-lime",
        "label": "Pickle lime",
        "optionValues": {
          "Color": "Pickle lime"
        },
        "price": 15.95,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-ess-006.jpg"
      },
      {
        "id": "dl-ess-006-signal-red",
        "label": "Signal red",
        "optionValues": {
          "Color": "Signal red"
        },
        "price": 15.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-ess-006.jpg"
      }
    ],
    "specs": {
      "Brand": "LEANGEL VONIX",
      "Use": "Grip, protection, hydration, or sideline utility",
      "Best for": "Weekly maintenance and match-day readiness",
      "Care": "Wipe clean after play"
    },
    "usapStatus": "Training use"
  },
  {
    "id": "dl-ess-007",
    "slug": "premium-overgrip-pack",
    "brand": "LEANGEL VONIX",
    "name": "Premium Overgrip Pack",
    "category": "Court Essentials",
    "tagline": "Small gear that keeps handles fresh, protected, and ready.",
    "description": "Keep the small details dialed: grip feel, paddle protection, sweat control, and sideline readiness without adding unnecessary bulk.",
    "price": 11.95,
    "image": "/images/imported/dl-ess-007.jpg",
    "gallery": [
      "/images/imported/dl-ess-007.jpg"
    ],
    "color": "Pickle lime",
    "skillLevel": "Club regular",
    "playStyle": "Training",
    "options": [],
    "variants": [
      {
        "id": "dl-ess-007-standard",
        "label": "Standard",
        "optionValues": {},
        "price": 11.95,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-ess-007.jpg"
      }
    ],
    "specs": {
      "Brand": "LEANGEL VONIX",
      "Use": "Grip, protection, hydration, or sideline utility",
      "Best for": "Weekly maintenance and match-day readiness",
      "Care": "Wipe clean after play"
    },
    "usapStatus": "Training use"
  },
  {
    "id": "dl-ess-008",
    "slug": "neoprene-paddle-cover",
    "brand": "LEANGEL VONIX",
    "name": "Neoprene Paddle Cover",
    "category": "Court Essentials",
    "tagline": "Small gear that keeps handles fresh, protected, and ready.",
    "description": "Keep the small details dialed: grip feel, paddle protection, sweat control, and sideline readiness without adding unnecessary bulk.",
    "price": 19.95,
    "image": "/images/imported/dl-ess-008.jpg",
    "gallery": [
      "/images/imported/dl-ess-008.jpg"
    ],
    "color": "Pickle lime",
    "skillLevel": "Club regular",
    "playStyle": "Training",
    "options": [
      {
        "name": "Paddle Model",
        "values": [
          "Control paddle",
          "Power paddle",
          "Hybrid paddle",
          "Team paddle"
        ]
      }
    ],
    "variants": [
      {
        "id": "dl-ess-008-control-paddle",
        "label": "Control paddle",
        "optionValues": {
          "Paddle Model": "Control paddle"
        },
        "price": 19.95,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-ess-008.jpg"
      },
      {
        "id": "dl-ess-008-power-paddle",
        "label": "Power paddle",
        "optionValues": {
          "Paddle Model": "Power paddle"
        },
        "price": 19.95,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-ess-008.jpg"
      },
      {
        "id": "dl-ess-008-hybrid-paddle",
        "label": "Hybrid paddle",
        "optionValues": {
          "Paddle Model": "Hybrid paddle"
        },
        "price": 19.95,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-ess-008.jpg"
      },
      {
        "id": "dl-ess-008-team-paddle",
        "label": "Team paddle",
        "optionValues": {
          "Paddle Model": "Team paddle"
        },
        "price": 19.95,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-ess-008.jpg"
      },
      {
        "id": "dl-ess-008-control-paddle",
        "label": "Control paddle",
        "optionValues": {
          "Paddle Model": "Control paddle"
        },
        "price": 19.95,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-ess-008.jpg"
      },
      {
        "id": "dl-ess-008-power-paddle",
        "label": "Power paddle",
        "optionValues": {
          "Paddle Model": "Power paddle"
        },
        "price": 19.95,
        "inventoryStatus": "low-stock",
        "variantImage": "/images/imported/dl-ess-008.jpg"
      }
    ],
    "specs": {
      "Brand": "LEANGEL VONIX",
      "Use": "Grip, protection, hydration, or sideline utility",
      "Best for": "Weekly maintenance and match-day readiness",
      "Care": "Wipe clean after play"
    },
    "usapStatus": "Training use",
    "bestSeller": true
  },
  {
    "id": "dl-ess-009",
    "slug": "universal-paddle-jacket",
    "brand": "LEANGEL VONIX",
    "name": "Universal Paddle Jacket",
    "category": "Court Essentials",
    "tagline": "Small gear that keeps handles fresh, protected, and ready.",
    "description": "Keep the small details dialed: grip feel, paddle protection, sweat control, and sideline readiness without adding unnecessary bulk.",
    "price": 6.95,
    "image": "/images/imported/dl-ess-009.png",
    "gallery": [
      "/images/imported/dl-ess-009.png"
    ],
    "color": "Pickle lime",
    "skillLevel": "New player",
    "playStyle": "Recovery",
    "options": [],
    "variants": [
      {
        "id": "dl-ess-009-standard",
        "label": "Standard",
        "optionValues": {},
        "price": 6.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-ess-009.png"
      }
    ],
    "specs": {
      "Brand": "LEANGEL VONIX",
      "Use": "Grip, protection, hydration, or sideline utility",
      "Best for": "Weekly maintenance and match-day readiness",
      "Care": "Wipe clean after play"
    },
    "usapStatus": "Training use"
  },
  {
    "id": "dl-ess-010",
    "slug": "dry-wristband-pair",
    "brand": "LEANGEL VONIX",
    "name": "Dry Wristband Pair",
    "category": "Court Essentials",
    "tagline": "Small gear that keeps handles fresh, protected, and ready.",
    "description": "Keep the small details dialed: grip feel, paddle protection, sweat control, and sideline readiness without adding unnecessary bulk.",
    "price": 14.95,
    "image": "/images/imported/dl-ess-010.jpg",
    "gallery": [
      "/images/imported/dl-ess-010.jpg"
    ],
    "color": "Court black",
    "skillLevel": "Club regular",
    "playStyle": "Recovery",
    "options": [
      {
        "name": "Size",
        "values": [
          "OSFA"
        ]
      },
      {
        "name": "Color",
        "values": [
          "Court black",
          "Pickle lime"
        ]
      }
    ],
    "variants": [
      {
        "id": "dl-ess-010-osfa-court-black",
        "label": "OSFA / Court black",
        "optionValues": {
          "Size": "OSFA",
          "Color": "Court black"
        },
        "price": 14.95,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-ess-010.jpg"
      },
      {
        "id": "dl-ess-010-osfa-pickle-lime",
        "label": "OSFA / Pickle lime",
        "optionValues": {
          "Size": "OSFA",
          "Color": "Pickle lime"
        },
        "price": 14.95,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-ess-010.jpg"
      }
    ],
    "specs": {
      "Brand": "LEANGEL VONIX",
      "Use": "Grip, protection, hydration, or sideline utility",
      "Best for": "Weekly maintenance and match-day readiness",
      "Care": "Wipe clean after play"
    },
    "usapStatus": "Training use",
    "newArrival": true
  },
  {
    "id": "dl-ess-011",
    "slug": "small-court-towel",
    "brand": "LEANGEL VONIX",
    "name": "Small Court Towel",
    "category": "Court Essentials",
    "tagline": "Small gear that keeps handles fresh, protected, and ready.",
    "description": "Keep the small details dialed: grip feel, paddle protection, sweat control, and sideline readiness without adding unnecessary bulk.",
    "price": 19.95,
    "image": "/images/imported/dl-ess-011.jpg",
    "gallery": [
      "/images/imported/dl-ess-011.jpg"
    ],
    "color": "Court black",
    "skillLevel": "Club regular",
    "playStyle": "Recovery",
    "options": [
      {
        "name": "Size",
        "values": [
          "OSFA"
        ]
      },
      {
        "name": "Color",
        "values": [
          "Court black",
          "Pickle lime"
        ]
      }
    ],
    "variants": [
      {
        "id": "dl-ess-011-osfa-court-black",
        "label": "OSFA / Court black",
        "optionValues": {
          "Size": "OSFA",
          "Color": "Court black"
        },
        "price": 19.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-ess-011.jpg"
      },
      {
        "id": "dl-ess-011-osfa-pickle-lime",
        "label": "OSFA / Pickle lime",
        "optionValues": {
          "Size": "OSFA",
          "Color": "Pickle lime"
        },
        "price": 19.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-ess-011.jpg"
      }
    ],
    "specs": {
      "Brand": "LEANGEL VONIX",
      "Use": "Grip, protection, hydration, or sideline utility",
      "Best for": "Weekly maintenance and match-day readiness",
      "Care": "Wipe clean after play"
    },
    "usapStatus": "Training use"
  },
  {
    "id": "dl-ess-012",
    "slug": "large-court-towel",
    "brand": "LEANGEL VONIX",
    "name": "Large Court Towel",
    "category": "Court Essentials",
    "tagline": "Small gear that keeps handles fresh, protected, and ready.",
    "description": "Keep the small details dialed: grip feel, paddle protection, sweat control, and sideline readiness without adding unnecessary bulk.",
    "price": 29.95,
    "compareAt": 89.95,
    "image": "/images/imported/dl-ess-012.jpg",
    "gallery": [
      "/images/imported/dl-ess-012.jpg"
    ],
    "color": "Court black",
    "skillLevel": "Club regular",
    "playStyle": "Recovery",
    "options": [
      {
        "name": "Size",
        "values": [
          "22oz",
          "40oz",
          "128oz",
          "Tumbler Set"
        ]
      },
      {
        "name": "Color",
        "values": [
          "Court black",
          "Pickle lime",
          "Signal red",
          "Deep navy"
        ]
      }
    ],
    "variants": [
      {
        "id": "dl-ess-012-22oz-court-black",
        "label": "22oz / Court black",
        "optionValues": {
          "Size": "22oz",
          "Color": "Court black"
        },
        "price": 29.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-ess-012.jpg"
      },
      {
        "id": "dl-ess-012-40oz-court-black",
        "label": "40oz / Court black",
        "optionValues": {
          "Size": "40oz",
          "Color": "Court black"
        },
        "price": 39.95,
        "inventoryStatus": "low-stock",
        "variantImage": "/images/imported/dl-ess-012.jpg"
      },
      {
        "id": "dl-ess-012-22oz-pickle-lime",
        "label": "22oz / Pickle lime",
        "optionValues": {
          "Size": "22oz",
          "Color": "Pickle lime"
        },
        "price": 29.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-ess-012.jpg"
      },
      {
        "id": "dl-ess-012-40oz-pickle-lime",
        "label": "40oz / Pickle lime",
        "optionValues": {
          "Size": "40oz",
          "Color": "Pickle lime"
        },
        "price": 39.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-ess-012.jpg"
      },
      {
        "id": "dl-ess-012-22oz-signal-red",
        "label": "22oz / Signal red",
        "optionValues": {
          "Size": "22oz",
          "Color": "Signal red"
        },
        "price": 29.95,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-ess-012.jpg"
      },
      {
        "id": "dl-ess-012-128oz-signal-red",
        "label": "128oz / Signal red",
        "optionValues": {
          "Size": "128oz",
          "Color": "Signal red"
        },
        "price": 89.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-ess-012.jpg"
      },
      {
        "id": "dl-ess-012-tumbler-set-deep-navy",
        "label": "Tumbler Set / Deep navy",
        "optionValues": {
          "Size": "Tumbler Set",
          "Color": "Deep navy"
        },
        "price": 29.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-ess-012.jpg"
      }
    ],
    "specs": {
      "Brand": "LEANGEL VONIX",
      "Use": "Grip, protection, hydration, or sideline utility",
      "Best for": "Weekly maintenance and match-day readiness",
      "Care": "Wipe clean after play"
    },
    "usapStatus": "Training use",
    "featured": true
  },
  {
    "id": "dl-kit-001",
    "slug": "compact-dink-net",
    "brand": "LEANGEL VONIX",
    "name": "Compact Dink Net",
    "category": "Training Kits",
    "tagline": "Practice equipment for cleaner reps, setup, and club sessions.",
    "description": "Build a repeatable practice setup for dinks, resets, partner reps, and club-night organization. Larger kits support more players and more court time.",
    "price": 59.95,
    "image": "/images/imported/dl-kit-001.jpg",
    "gallery": [
      "/images/imported/dl-kit-001.jpg"
    ],
    "color": "Pickle lime",
    "skillLevel": "Club regular",
    "playStyle": "Training",
    "options": [],
    "variants": [
      {
        "id": "dl-kit-001-standard",
        "label": "Standard",
        "optionValues": {},
        "price": 59.95,
        "inventoryStatus": "low-stock",
        "variantImage": "/images/imported/dl-kit-001.jpg"
      }
    ],
    "specs": {
      "Brand": "LEANGEL VONIX",
      "Use": "Drills, warmups, court setup, and club sessions",
      "Best for": "Repeat reps and group practice",
      "Setup": "Portable training format"
    },
    "usapStatus": "Training use",
    "featured": true,
    "bestSeller": true,
    "newArrival": true,
    "kit": true
  },
  {
    "id": "dl-kit-002",
    "slug": "symmetry-practice-net",
    "brand": "LEANGEL VONIX",
    "name": "Symmetry Practice Net",
    "category": "Training Kits",
    "tagline": "Practice equipment for cleaner reps, setup, and club sessions.",
    "description": "Build a repeatable practice setup for dinks, resets, partner reps, and club-night organization. Larger kits support more players and more court time.",
    "price": 349.95,
    "image": "/images/imported/dl-kit-002.jpg",
    "gallery": [
      "/images/imported/dl-kit-002.jpg"
    ],
    "color": "Pickle lime",
    "skillLevel": "Competitive",
    "playStyle": "Training",
    "options": [],
    "variants": [
      {
        "id": "dl-kit-002-standard",
        "label": "Standard",
        "optionValues": {},
        "price": 349.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-kit-002.jpg"
      }
    ],
    "specs": {
      "Brand": "LEANGEL VONIX",
      "Use": "Drills, warmups, court setup, and club sessions",
      "Best for": "Repeat reps and group practice",
      "Setup": "Portable training format"
    },
    "usapStatus": "Training use",
    "kit": true
  },
  {
    "id": "dl-kit-003",
    "slug": "elemental-court-net",
    "brand": "LEANGEL VONIX",
    "name": "Elemental Court Net",
    "category": "Training Kits",
    "tagline": "Practice equipment for cleaner reps, setup, and club sessions.",
    "description": "Build a repeatable practice setup for dinks, resets, partner reps, and club-night organization. Larger kits support more players and more court time.",
    "price": 159.95,
    "image": "/images/imported/dl-kit-003.jpg",
    "gallery": [
      "/images/imported/dl-kit-003.jpg"
    ],
    "color": "Pickle lime",
    "skillLevel": "Club regular",
    "playStyle": "Training",
    "options": [],
    "variants": [
      {
        "id": "dl-kit-003-standard",
        "label": "Standard",
        "optionValues": {},
        "price": 159.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-kit-003.jpg"
      }
    ],
    "specs": {
      "Brand": "LEANGEL VONIX",
      "Use": "Drills, warmups, court setup, and club sessions",
      "Best for": "Repeat reps and group practice",
      "Setup": "Portable training format"
    },
    "usapStatus": "Training use",
    "kit": true
  },
  {
    "id": "dl-kit-004",
    "slug": "club-court-net",
    "brand": "LEANGEL VONIX",
    "name": "Club Court Net",
    "category": "Training Kits",
    "tagline": "Practice equipment for cleaner reps, setup, and club sessions.",
    "description": "Build a repeatable practice setup for dinks, resets, partner reps, and club-night organization. Larger kits support more players and more court time.",
    "price": 2199.95,
    "image": "/images/imported/dl-kit-004.jpg",
    "gallery": [
      "/images/imported/dl-kit-004.jpg"
    ],
    "color": "Pickle lime",
    "skillLevel": "Competitive",
    "playStyle": "Training",
    "options": [],
    "variants": [
      {
        "id": "dl-kit-004-standard",
        "label": "Standard",
        "optionValues": {},
        "price": 2199.95,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-kit-004.jpg"
      }
    ],
    "specs": {
      "Brand": "LEANGEL VONIX",
      "Use": "Drills, warmups, court setup, and club sessions",
      "Best for": "Repeat reps and group practice",
      "Setup": "Portable training format"
    },
    "usapStatus": "Training use",
    "kit": true
  },
  {
    "id": "dl-kit-005",
    "slug": "pro-court-net",
    "brand": "LEANGEL VONIX",
    "name": "Pro Court Net",
    "category": "Training Kits",
    "tagline": "Practice equipment for cleaner reps, setup, and club sessions.",
    "description": "Build a repeatable practice setup for dinks, resets, partner reps, and club-night organization. Larger kits support more players and more court time.",
    "price": 2199.95,
    "image": "/images/imported/dl-kit-005.jpg",
    "gallery": [
      "/images/imported/dl-kit-005.jpg"
    ],
    "color": "Pickle lime",
    "skillLevel": "Club regular",
    "playStyle": "Training",
    "options": [],
    "variants": [
      {
        "id": "dl-kit-005-standard",
        "label": "Standard",
        "optionValues": {},
        "price": 2199.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-kit-005.jpg"
      }
    ],
    "specs": {
      "Brand": "LEANGEL VONIX",
      "Use": "Drills, warmups, court setup, and club sessions",
      "Best for": "Repeat reps and group practice",
      "Setup": "Portable training format"
    },
    "usapStatus": "Training use",
    "kit": true
  },
  {
    "id": "dl-kit-006",
    "slug": "ball-caddy-station",
    "brand": "LEANGEL VONIX",
    "name": "Ball Caddy Station",
    "category": "Training Kits",
    "tagline": "Practice equipment for cleaner reps, setup, and club sessions.",
    "description": "Build a repeatable practice setup for dinks, resets, partner reps, and club-night organization. Larger kits support more players and more court time.",
    "price": 128.95,
    "compareAt": 149.95,
    "image": "/images/imported/dl-kit-006.jpg",
    "gallery": [
      "/images/imported/dl-kit-006.jpg"
    ],
    "color": "Pickle lime",
    "skillLevel": "Competitive",
    "playStyle": "Training",
    "options": [],
    "variants": [
      {
        "id": "dl-kit-006-standard",
        "label": "Standard",
        "optionValues": {},
        "price": 128.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-kit-006.jpg"
      }
    ],
    "specs": {
      "Brand": "LEANGEL VONIX",
      "Use": "Drills, warmups, court setup, and club sessions",
      "Best for": "Repeat reps and group practice",
      "Setup": "Portable training format"
    },
    "usapStatus": "Training use",
    "kit": true
  },
  {
    "id": "dl-kit-007",
    "slug": "barrier-flex-pack",
    "brand": "LEANGEL VONIX",
    "name": "Barrier Flex Pack",
    "category": "Training Kits",
    "tagline": "Practice equipment for cleaner reps, setup, and club sessions.",
    "description": "Build a repeatable practice setup for dinks, resets, partner reps, and club-night organization. Larger kits support more players and more court time.",
    "price": 89.95,
    "compareAt": 129.95,
    "image": "/images/imported/dl-kit-007.jpg",
    "gallery": [
      "/images/imported/dl-kit-007.jpg"
    ],
    "color": "Pickle lime",
    "skillLevel": "Club regular",
    "playStyle": "Training",
    "options": [],
    "variants": [
      {
        "id": "dl-kit-007-standard",
        "label": "Standard",
        "optionValues": {},
        "price": 89.95,
        "inventoryStatus": "low-stock",
        "variantImage": "/images/imported/dl-kit-007.jpg"
      }
    ],
    "specs": {
      "Brand": "LEANGEL VONIX",
      "Use": "Drills, warmups, court setup, and club sessions",
      "Best for": "Repeat reps and group practice",
      "Setup": "Portable training format"
    },
    "usapStatus": "Training use",
    "featured": true,
    "bestSeller": true,
    "newArrival": true,
    "kit": true
  },
  {
    "id": "dl-kit-008",
    "slug": "champion-paddle-pack",
    "brand": "LEANGEL VONIX",
    "name": "Champion Paddle Pack",
    "category": "Training Kits",
    "tagline": "Practice equipment for cleaner reps, setup, and club sessions.",
    "description": "Build a repeatable practice setup for dinks, resets, partner reps, and club-night organization. Larger kits support more players and more court time.",
    "price": 79.95,
    "image": "/images/imported/dl-kit-008.jpg",
    "gallery": [
      "/images/imported/dl-kit-008.jpg"
    ],
    "color": "Pickle lime",
    "skillLevel": "Competitive",
    "playStyle": "Training",
    "options": [],
    "variants": [
      {
        "id": "dl-kit-008-standard",
        "label": "Standard",
        "optionValues": {},
        "price": 79.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-kit-008.jpg"
      }
    ],
    "specs": {
      "Brand": "LEANGEL VONIX",
      "Use": "Drills, warmups, court setup, and club sessions",
      "Best for": "Repeat reps and group practice",
      "Setup": "Portable training format"
    },
    "usapStatus": "Training use",
    "kit": true
  },
  {
    "id": "dl-app-001",
    "slug": "courtline-performance-tee",
    "brand": "LEANGEL VONIX",
    "name": "Courtline Performance Tee",
    "category": "Apparel",
    "tagline": "Court-ready layers built for movement, travel, and repeat sessions.",
    "description": "Athletic layers with clean court styling for warmups, match play, travel, and recovery windows between sessions.",
    "price": 39.95,
    "image": "/images/imported/dl-app-001.jpg",
    "gallery": [
      "/images/imported/dl-app-001.jpg"
    ],
    "color": "Court black",
    "skillLevel": "New player",
    "playStyle": "Lifestyle",
    "options": [
      {
        "name": "Apparel size",
        "values": [
          "XXL",
          "XS",
          "S",
          "M",
          "L",
          "XL"
        ]
      },
      {
        "name": "Color",
        "values": [
          "Court black",
          "Pickle lime",
          "Signal red",
          "Deep navy"
        ]
      }
    ],
    "variants": [
      {
        "id": "dl-app-001-xxl-court-black",
        "label": "XXL / Court black",
        "optionValues": {
          "Apparel size": "XXL",
          "Color": "Court black"
        },
        "price": 39.95,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-app-001.jpg"
      },
      {
        "id": "dl-app-001-xs-pickle-lime",
        "label": "XS / Pickle lime",
        "optionValues": {
          "Apparel size": "XS",
          "Color": "Pickle lime"
        },
        "price": 39.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-app-001.jpg"
      },
      {
        "id": "dl-app-001-s-pickle-lime",
        "label": "S / Pickle lime",
        "optionValues": {
          "Apparel size": "S",
          "Color": "Pickle lime"
        },
        "price": 39.95,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-app-001.jpg"
      },
      {
        "id": "dl-app-001-m-pickle-lime",
        "label": "M / Pickle lime",
        "optionValues": {
          "Apparel size": "M",
          "Color": "Pickle lime"
        },
        "price": 39.95,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-app-001.jpg"
      },
      {
        "id": "dl-app-001-l-pickle-lime",
        "label": "L / Pickle lime",
        "optionValues": {
          "Apparel size": "L",
          "Color": "Pickle lime"
        },
        "price": 39.95,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-app-001.jpg"
      },
      {
        "id": "dl-app-001-xl-pickle-lime",
        "label": "XL / Pickle lime",
        "optionValues": {
          "Apparel size": "XL",
          "Color": "Pickle lime"
        },
        "price": 39.95,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-app-001.jpg"
      },
      {
        "id": "dl-app-001-xxl-pickle-lime",
        "label": "XXL / Pickle lime",
        "optionValues": {
          "Apparel size": "XXL",
          "Color": "Pickle lime"
        },
        "price": 39.95,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-app-001.jpg"
      },
      {
        "id": "dl-app-001-xs-signal-red",
        "label": "XS / Signal red",
        "optionValues": {
          "Apparel size": "XS",
          "Color": "Signal red"
        },
        "price": 39.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-app-001.jpg"
      },
      {
        "id": "dl-app-001-s-signal-red",
        "label": "S / Signal red",
        "optionValues": {
          "Apparel size": "S",
          "Color": "Signal red"
        },
        "price": 39.95,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-app-001.jpg"
      },
      {
        "id": "dl-app-001-m-signal-red",
        "label": "M / Signal red",
        "optionValues": {
          "Apparel size": "M",
          "Color": "Signal red"
        },
        "price": 39.95,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-app-001.jpg"
      },
      {
        "id": "dl-app-001-l-signal-red",
        "label": "L / Signal red",
        "optionValues": {
          "Apparel size": "L",
          "Color": "Signal red"
        },
        "price": 39.95,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-app-001.jpg"
      },
      {
        "id": "dl-app-001-xl-signal-red",
        "label": "XL / Signal red",
        "optionValues": {
          "Apparel size": "XL",
          "Color": "Signal red"
        },
        "price": 39.95,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-app-001.jpg"
      }
    ],
    "specs": {
      "Brand": "LEANGEL VONIX",
      "Fit": "Athletic, not compression",
      "Use": "Court, travel, and recovery",
      "Care": "Machine wash cold, hang dry"
    },
    "usapStatus": "Training use",
    "featured": true,
    "bestSeller": true,
    "newArrival": true
  },
  {
    "id": "dl-app-002",
    "slug": "hybrid-short-sleeve-shirt",
    "brand": "LEANGEL VONIX",
    "name": "Hybrid Short Sleeve Shirt",
    "category": "Apparel",
    "tagline": "Court-ready layers built for movement, travel, and repeat sessions.",
    "description": "Athletic layers with clean court styling for warmups, match play, travel, and recovery windows between sessions.",
    "price": 39.95,
    "image": "/images/imported/dl-app-002.jpg",
    "gallery": [
      "/images/imported/dl-app-002.jpg"
    ],
    "color": "Court black",
    "skillLevel": "Club regular",
    "playStyle": "Lifestyle",
    "options": [
      {
        "name": "Apparel size",
        "values": [
          "XS",
          "S",
          "M",
          "L",
          "XL",
          "XXL"
        ]
      },
      {
        "name": "Color",
        "values": [
          "Court black",
          "Pickle lime"
        ]
      }
    ],
    "variants": [
      {
        "id": "dl-app-002-xs-court-black",
        "label": "XS / Court black",
        "optionValues": {
          "Apparel size": "XS",
          "Color": "Court black"
        },
        "price": 39.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-app-002.jpg"
      },
      {
        "id": "dl-app-002-s-court-black",
        "label": "S / Court black",
        "optionValues": {
          "Apparel size": "S",
          "Color": "Court black"
        },
        "price": 39.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-app-002.jpg"
      },
      {
        "id": "dl-app-002-m-court-black",
        "label": "M / Court black",
        "optionValues": {
          "Apparel size": "M",
          "Color": "Court black"
        },
        "price": 39.95,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-app-002.jpg"
      },
      {
        "id": "dl-app-002-l-court-black",
        "label": "L / Court black",
        "optionValues": {
          "Apparel size": "L",
          "Color": "Court black"
        },
        "price": 39.95,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-app-002.jpg"
      },
      {
        "id": "dl-app-002-xl-court-black",
        "label": "XL / Court black",
        "optionValues": {
          "Apparel size": "XL",
          "Color": "Court black"
        },
        "price": 39.95,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-app-002.jpg"
      },
      {
        "id": "dl-app-002-xxl-court-black",
        "label": "XXL / Court black",
        "optionValues": {
          "Apparel size": "XXL",
          "Color": "Court black"
        },
        "price": 39.95,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-app-002.jpg"
      },
      {
        "id": "dl-app-002-xs-pickle-lime",
        "label": "XS / Pickle lime",
        "optionValues": {
          "Apparel size": "XS",
          "Color": "Pickle lime"
        },
        "price": 39.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-app-002.jpg"
      },
      {
        "id": "dl-app-002-s-pickle-lime",
        "label": "S / Pickle lime",
        "optionValues": {
          "Apparel size": "S",
          "Color": "Pickle lime"
        },
        "price": 39.95,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-app-002.jpg"
      },
      {
        "id": "dl-app-002-m-pickle-lime",
        "label": "M / Pickle lime",
        "optionValues": {
          "Apparel size": "M",
          "Color": "Pickle lime"
        },
        "price": 39.95,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-app-002.jpg"
      },
      {
        "id": "dl-app-002-l-pickle-lime",
        "label": "L / Pickle lime",
        "optionValues": {
          "Apparel size": "L",
          "Color": "Pickle lime"
        },
        "price": 39.95,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-app-002.jpg"
      },
      {
        "id": "dl-app-002-xl-pickle-lime",
        "label": "XL / Pickle lime",
        "optionValues": {
          "Apparel size": "XL",
          "Color": "Pickle lime"
        },
        "price": 39.95,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-app-002.jpg"
      },
      {
        "id": "dl-app-002-xxl-pickle-lime",
        "label": "XXL / Pickle lime",
        "optionValues": {
          "Apparel size": "XXL",
          "Color": "Pickle lime"
        },
        "price": 39.95,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-app-002.jpg"
      }
    ],
    "specs": {
      "Brand": "LEANGEL VONIX",
      "Fit": "Athletic, not compression",
      "Use": "Court, travel, and recovery",
      "Care": "Machine wash cold, hang dry"
    },
    "usapStatus": "Training use"
  },
  {
    "id": "dl-app-003",
    "slug": "five-inch-woven-short",
    "brand": "LEANGEL VONIX",
    "name": "Five Inch Woven Short",
    "category": "Apparel",
    "tagline": "Court-ready layers built for movement, travel, and repeat sessions.",
    "description": "Athletic layers with clean court styling for warmups, match play, travel, and recovery windows between sessions.",
    "price": 26.97,
    "compareAt": 44.95,
    "image": "/images/imported/dl-app-003.jpg",
    "gallery": [
      "/images/imported/dl-app-003.jpg"
    ],
    "color": "Court black",
    "skillLevel": "Club regular",
    "playStyle": "Lifestyle",
    "options": [
      {
        "name": "Apparel size",
        "values": [
          "XS",
          "S",
          "M",
          "L",
          "XL",
          "XXL"
        ]
      },
      {
        "name": "Color",
        "values": [
          "Court black",
          "Pickle lime",
          "Signal red",
          "Deep navy"
        ]
      }
    ],
    "variants": [
      {
        "id": "dl-app-003-xs-court-black",
        "label": "XS / Court black",
        "optionValues": {
          "Apparel size": "XS",
          "Color": "Court black"
        },
        "price": 26.97,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-app-003.jpg"
      },
      {
        "id": "dl-app-003-s-court-black",
        "label": "S / Court black",
        "optionValues": {
          "Apparel size": "S",
          "Color": "Court black"
        },
        "price": 26.97,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-app-003.jpg"
      },
      {
        "id": "dl-app-003-m-court-black",
        "label": "M / Court black",
        "optionValues": {
          "Apparel size": "M",
          "Color": "Court black"
        },
        "price": 26.97,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-app-003.jpg"
      },
      {
        "id": "dl-app-003-l-court-black",
        "label": "L / Court black",
        "optionValues": {
          "Apparel size": "L",
          "Color": "Court black"
        },
        "price": 26.97,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-app-003.jpg"
      },
      {
        "id": "dl-app-003-xl-court-black",
        "label": "XL / Court black",
        "optionValues": {
          "Apparel size": "XL",
          "Color": "Court black"
        },
        "price": 26.97,
        "inventoryStatus": "low-stock",
        "variantImage": "/images/imported/dl-app-003.jpg"
      },
      {
        "id": "dl-app-003-xxl-court-black",
        "label": "XXL / Court black",
        "optionValues": {
          "Apparel size": "XXL",
          "Color": "Court black"
        },
        "price": 26.97,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-app-003.jpg"
      },
      {
        "id": "dl-app-003-xs-pickle-lime",
        "label": "XS / Pickle lime",
        "optionValues": {
          "Apparel size": "XS",
          "Color": "Pickle lime"
        },
        "price": 26.97,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-app-003.jpg"
      },
      {
        "id": "dl-app-003-s-pickle-lime",
        "label": "S / Pickle lime",
        "optionValues": {
          "Apparel size": "S",
          "Color": "Pickle lime"
        },
        "price": 26.97,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-app-003.jpg"
      },
      {
        "id": "dl-app-003-m-pickle-lime",
        "label": "M / Pickle lime",
        "optionValues": {
          "Apparel size": "M",
          "Color": "Pickle lime"
        },
        "price": 26.97,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-app-003.jpg"
      },
      {
        "id": "dl-app-003-l-pickle-lime",
        "label": "L / Pickle lime",
        "optionValues": {
          "Apparel size": "L",
          "Color": "Pickle lime"
        },
        "price": 26.97,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-app-003.jpg"
      },
      {
        "id": "dl-app-003-xl-pickle-lime",
        "label": "XL / Pickle lime",
        "optionValues": {
          "Apparel size": "XL",
          "Color": "Pickle lime"
        },
        "price": 26.97,
        "inventoryStatus": "low-stock",
        "variantImage": "/images/imported/dl-app-003.jpg"
      },
      {
        "id": "dl-app-003-xxl-pickle-lime",
        "label": "XXL / Pickle lime",
        "optionValues": {
          "Apparel size": "XXL",
          "Color": "Pickle lime"
        },
        "price": 26.97,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-app-003.jpg"
      }
    ],
    "specs": {
      "Brand": "LEANGEL VONIX",
      "Fit": "Athletic, not compression",
      "Use": "Court, travel, and recovery",
      "Care": "Machine wash cold, hang dry"
    },
    "usapStatus": "Training use"
  },
  {
    "id": "dl-app-004",
    "slug": "club-court-polo",
    "brand": "LEANGEL VONIX",
    "name": "Club Court Polo",
    "category": "Apparel",
    "tagline": "Court-ready layers built for movement, travel, and repeat sessions.",
    "description": "Athletic layers with clean court styling for warmups, match play, travel, and recovery windows between sessions.",
    "price": 26.97,
    "compareAt": 44.95,
    "image": "/images/imported/dl-app-004.jpg",
    "gallery": [
      "/images/imported/dl-app-004.jpg"
    ],
    "color": "Court black",
    "skillLevel": "Club regular",
    "playStyle": "Lifestyle",
    "options": [
      {
        "name": "Apparel size",
        "values": [
          "XS",
          "S",
          "M",
          "L",
          "XL",
          "XXL"
        ]
      },
      {
        "name": "Color",
        "values": [
          "Court black",
          "Pickle lime",
          "Signal red"
        ]
      }
    ],
    "variants": [
      {
        "id": "dl-app-004-xs-court-black",
        "label": "XS / Court black",
        "optionValues": {
          "Apparel size": "XS",
          "Color": "Court black"
        },
        "price": 26.97,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-app-004.jpg"
      },
      {
        "id": "dl-app-004-s-court-black",
        "label": "S / Court black",
        "optionValues": {
          "Apparel size": "S",
          "Color": "Court black"
        },
        "price": 26.97,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-app-004.jpg"
      },
      {
        "id": "dl-app-004-m-court-black",
        "label": "M / Court black",
        "optionValues": {
          "Apparel size": "M",
          "Color": "Court black"
        },
        "price": 44.95,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-app-004.jpg"
      },
      {
        "id": "dl-app-004-l-court-black",
        "label": "L / Court black",
        "optionValues": {
          "Apparel size": "L",
          "Color": "Court black"
        },
        "price": 26.97,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-app-004.jpg"
      },
      {
        "id": "dl-app-004-xl-court-black",
        "label": "XL / Court black",
        "optionValues": {
          "Apparel size": "XL",
          "Color": "Court black"
        },
        "price": 26.97,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-app-004.jpg"
      },
      {
        "id": "dl-app-004-xxl-court-black",
        "label": "XXL / Court black",
        "optionValues": {
          "Apparel size": "XXL",
          "Color": "Court black"
        },
        "price": 26.97,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-app-004.jpg"
      },
      {
        "id": "dl-app-004-xs-pickle-lime",
        "label": "XS / Pickle lime",
        "optionValues": {
          "Apparel size": "XS",
          "Color": "Pickle lime"
        },
        "price": 26.97,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-app-004.jpg"
      },
      {
        "id": "dl-app-004-s-pickle-lime",
        "label": "S / Pickle lime",
        "optionValues": {
          "Apparel size": "S",
          "Color": "Pickle lime"
        },
        "price": 26.97,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-app-004.jpg"
      },
      {
        "id": "dl-app-004-m-pickle-lime",
        "label": "M / Pickle lime",
        "optionValues": {
          "Apparel size": "M",
          "Color": "Pickle lime"
        },
        "price": 44.95,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-app-004.jpg"
      },
      {
        "id": "dl-app-004-l-pickle-lime",
        "label": "L / Pickle lime",
        "optionValues": {
          "Apparel size": "L",
          "Color": "Pickle lime"
        },
        "price": 44.95,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-app-004.jpg"
      },
      {
        "id": "dl-app-004-xl-pickle-lime",
        "label": "XL / Pickle lime",
        "optionValues": {
          "Apparel size": "XL",
          "Color": "Pickle lime"
        },
        "price": 26.97,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-app-004.jpg"
      },
      {
        "id": "dl-app-004-xxl-pickle-lime",
        "label": "XXL / Pickle lime",
        "optionValues": {
          "Apparel size": "XXL",
          "Color": "Pickle lime"
        },
        "price": 26.97,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-app-004.jpg"
      }
    ],
    "specs": {
      "Brand": "LEANGEL VONIX",
      "Fit": "Athletic, not compression",
      "Use": "Court, travel, and recovery",
      "Care": "Machine wash cold, hang dry"
    },
    "usapStatus": "Training use"
  },
  {
    "id": "dl-app-005",
    "slug": "ribbed-warmup-jacket",
    "brand": "LEANGEL VONIX",
    "name": "Ribbed Warmup Jacket",
    "category": "Apparel",
    "tagline": "Court-ready layers built for movement, travel, and repeat sessions.",
    "description": "Athletic layers with clean court styling for warmups, match play, travel, and recovery windows between sessions.",
    "price": 19.95,
    "compareAt": 99.95,
    "image": "/images/imported/dl-app-005.jpg",
    "gallery": [
      "/images/imported/dl-app-005.jpg"
    ],
    "color": "Court black",
    "skillLevel": "New player",
    "playStyle": "Lifestyle",
    "options": [
      {
        "name": "Apparel size",
        "values": [
          "XS",
          "S",
          "M",
          "L",
          "XL",
          "XXL"
        ]
      },
      {
        "name": "Color",
        "values": [
          "Court black",
          "Pickle lime"
        ]
      }
    ],
    "variants": [
      {
        "id": "dl-app-005-xs-court-black",
        "label": "XS / Court black",
        "optionValues": {
          "Apparel size": "XS",
          "Color": "Court black"
        },
        "price": 19.95,
        "inventoryStatus": "low-stock",
        "variantImage": "/images/imported/dl-app-005.jpg"
      },
      {
        "id": "dl-app-005-s-court-black",
        "label": "S / Court black",
        "optionValues": {
          "Apparel size": "S",
          "Color": "Court black"
        },
        "price": 19.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-app-005.jpg"
      },
      {
        "id": "dl-app-005-m-court-black",
        "label": "M / Court black",
        "optionValues": {
          "Apparel size": "M",
          "Color": "Court black"
        },
        "price": 19.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-app-005.jpg"
      },
      {
        "id": "dl-app-005-l-court-black",
        "label": "L / Court black",
        "optionValues": {
          "Apparel size": "L",
          "Color": "Court black"
        },
        "price": 19.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-app-005.jpg"
      },
      {
        "id": "dl-app-005-xl-court-black",
        "label": "XL / Court black",
        "optionValues": {
          "Apparel size": "XL",
          "Color": "Court black"
        },
        "price": 19.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-app-005.jpg"
      },
      {
        "id": "dl-app-005-xxl-court-black",
        "label": "XXL / Court black",
        "optionValues": {
          "Apparel size": "XXL",
          "Color": "Court black"
        },
        "price": 19.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-app-005.jpg"
      },
      {
        "id": "dl-app-005-xs-pickle-lime",
        "label": "XS / Pickle lime",
        "optionValues": {
          "Apparel size": "XS",
          "Color": "Pickle lime"
        },
        "price": 19.95,
        "inventoryStatus": "low-stock",
        "variantImage": "/images/imported/dl-app-005.jpg"
      },
      {
        "id": "dl-app-005-s-pickle-lime",
        "label": "S / Pickle lime",
        "optionValues": {
          "Apparel size": "S",
          "Color": "Pickle lime"
        },
        "price": 19.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-app-005.jpg"
      },
      {
        "id": "dl-app-005-m-pickle-lime",
        "label": "M / Pickle lime",
        "optionValues": {
          "Apparel size": "M",
          "Color": "Pickle lime"
        },
        "price": 19.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-app-005.jpg"
      },
      {
        "id": "dl-app-005-l-pickle-lime",
        "label": "L / Pickle lime",
        "optionValues": {
          "Apparel size": "L",
          "Color": "Pickle lime"
        },
        "price": 19.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-app-005.jpg"
      },
      {
        "id": "dl-app-005-xl-pickle-lime",
        "label": "XL / Pickle lime",
        "optionValues": {
          "Apparel size": "XL",
          "Color": "Pickle lime"
        },
        "price": 19.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-app-005.jpg"
      },
      {
        "id": "dl-app-005-xxl-pickle-lime",
        "label": "XXL / Pickle lime",
        "optionValues": {
          "Apparel size": "XXL",
          "Color": "Pickle lime"
        },
        "price": 19.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-app-005.jpg"
      }
    ],
    "specs": {
      "Brand": "LEANGEL VONIX",
      "Fit": "Athletic, not compression",
      "Use": "Court, travel, and recovery",
      "Care": "Machine wash cold, hang dry"
    },
    "usapStatus": "Training use",
    "featured": true,
    "bestSeller": true,
    "newArrival": true
  },
  {
    "id": "dl-app-006",
    "slug": "ribbed-recovery-jogger",
    "brand": "LEANGEL VONIX",
    "name": "Ribbed Recovery Jogger",
    "category": "Apparel",
    "tagline": "Court-ready layers built for movement, travel, and repeat sessions.",
    "description": "Athletic layers with clean court styling for warmups, match play, travel, and recovery windows between sessions.",
    "price": 19.95,
    "compareAt": 89.95,
    "image": "/images/imported/dl-app-006.jpg",
    "gallery": [
      "/images/imported/dl-app-006.jpg"
    ],
    "color": "Court black",
    "skillLevel": "Club regular",
    "playStyle": "Recovery",
    "options": [
      {
        "name": "Apparel size",
        "values": [
          "XS",
          "S",
          "M",
          "L",
          "XL",
          "XXL"
        ]
      },
      {
        "name": "Color",
        "values": [
          "Court black",
          "Pickle lime"
        ]
      }
    ],
    "variants": [
      {
        "id": "dl-app-006-xs-court-black",
        "label": "XS / Court black",
        "optionValues": {
          "Apparel size": "XS",
          "Color": "Court black"
        },
        "price": 19.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-app-006.jpg"
      },
      {
        "id": "dl-app-006-s-court-black",
        "label": "S / Court black",
        "optionValues": {
          "Apparel size": "S",
          "Color": "Court black"
        },
        "price": 19.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-app-006.jpg"
      },
      {
        "id": "dl-app-006-m-court-black",
        "label": "M / Court black",
        "optionValues": {
          "Apparel size": "M",
          "Color": "Court black"
        },
        "price": 19.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-app-006.jpg"
      },
      {
        "id": "dl-app-006-l-court-black",
        "label": "L / Court black",
        "optionValues": {
          "Apparel size": "L",
          "Color": "Court black"
        },
        "price": 19.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-app-006.jpg"
      },
      {
        "id": "dl-app-006-xl-court-black",
        "label": "XL / Court black",
        "optionValues": {
          "Apparel size": "XL",
          "Color": "Court black"
        },
        "price": 19.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-app-006.jpg"
      },
      {
        "id": "dl-app-006-xxl-court-black",
        "label": "XXL / Court black",
        "optionValues": {
          "Apparel size": "XXL",
          "Color": "Court black"
        },
        "price": 19.95,
        "inventoryStatus": "low-stock",
        "variantImage": "/images/imported/dl-app-006.jpg"
      },
      {
        "id": "dl-app-006-xs-pickle-lime",
        "label": "XS / Pickle lime",
        "optionValues": {
          "Apparel size": "XS",
          "Color": "Pickle lime"
        },
        "price": 19.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-app-006.jpg"
      },
      {
        "id": "dl-app-006-s-pickle-lime",
        "label": "S / Pickle lime",
        "optionValues": {
          "Apparel size": "S",
          "Color": "Pickle lime"
        },
        "price": 19.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-app-006.jpg"
      },
      {
        "id": "dl-app-006-m-pickle-lime",
        "label": "M / Pickle lime",
        "optionValues": {
          "Apparel size": "M",
          "Color": "Pickle lime"
        },
        "price": 19.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-app-006.jpg"
      },
      {
        "id": "dl-app-006-l-pickle-lime",
        "label": "L / Pickle lime",
        "optionValues": {
          "Apparel size": "L",
          "Color": "Pickle lime"
        },
        "price": 19.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-app-006.jpg"
      },
      {
        "id": "dl-app-006-xl-pickle-lime",
        "label": "XL / Pickle lime",
        "optionValues": {
          "Apparel size": "XL",
          "Color": "Pickle lime"
        },
        "price": 19.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-app-006.jpg"
      },
      {
        "id": "dl-app-006-xxl-pickle-lime",
        "label": "XXL / Pickle lime",
        "optionValues": {
          "Apparel size": "XXL",
          "Color": "Pickle lime"
        },
        "price": 19.95,
        "inventoryStatus": "low-stock",
        "variantImage": "/images/imported/dl-app-006.jpg"
      }
    ],
    "specs": {
      "Brand": "LEANGEL VONIX",
      "Fit": "Athletic, not compression",
      "Use": "Court, travel, and recovery",
      "Care": "Machine wash cold, hang dry"
    },
    "usapStatus": "Training use"
  },
  {
    "id": "dl-app-007",
    "slug": "quarter-zip-pullover",
    "brand": "LEANGEL VONIX",
    "name": "Quarter Zip Pullover",
    "category": "Apparel",
    "tagline": "Court-ready layers built for movement, travel, and repeat sessions.",
    "description": "Athletic layers with clean court styling for warmups, match play, travel, and recovery windows between sessions.",
    "price": 14.95,
    "compareAt": 64.95,
    "image": "/images/imported/dl-app-007.jpg",
    "gallery": [
      "/images/imported/dl-app-007.jpg"
    ],
    "color": "Court black",
    "skillLevel": "Club regular",
    "playStyle": "Lifestyle",
    "options": [
      {
        "name": "Apparel size",
        "values": [
          "XS",
          "S",
          "M",
          "L",
          "XL",
          "XXL"
        ]
      },
      {
        "name": "Color",
        "values": [
          "Court black",
          "Pickle lime",
          "Signal red",
          "Deep navy"
        ]
      }
    ],
    "variants": [
      {
        "id": "dl-app-007-xs-court-black",
        "label": "XS / Court black",
        "optionValues": {
          "Apparel size": "XS",
          "Color": "Court black"
        },
        "price": 14.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-app-007.jpg"
      },
      {
        "id": "dl-app-007-s-court-black",
        "label": "S / Court black",
        "optionValues": {
          "Apparel size": "S",
          "Color": "Court black"
        },
        "price": 14.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-app-007.jpg"
      },
      {
        "id": "dl-app-007-m-court-black",
        "label": "M / Court black",
        "optionValues": {
          "Apparel size": "M",
          "Color": "Court black"
        },
        "price": 14.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-app-007.jpg"
      },
      {
        "id": "dl-app-007-l-court-black",
        "label": "L / Court black",
        "optionValues": {
          "Apparel size": "L",
          "Color": "Court black"
        },
        "price": 14.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-app-007.jpg"
      },
      {
        "id": "dl-app-007-xl-court-black",
        "label": "XL / Court black",
        "optionValues": {
          "Apparel size": "XL",
          "Color": "Court black"
        },
        "price": 14.95,
        "inventoryStatus": "low-stock",
        "variantImage": "/images/imported/dl-app-007.jpg"
      },
      {
        "id": "dl-app-007-xxl-court-black",
        "label": "XXL / Court black",
        "optionValues": {
          "Apparel size": "XXL",
          "Color": "Court black"
        },
        "price": 14.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-app-007.jpg"
      },
      {
        "id": "dl-app-007-xs-pickle-lime",
        "label": "XS / Pickle lime",
        "optionValues": {
          "Apparel size": "XS",
          "Color": "Pickle lime"
        },
        "price": 14.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-app-007.jpg"
      },
      {
        "id": "dl-app-007-s-pickle-lime",
        "label": "S / Pickle lime",
        "optionValues": {
          "Apparel size": "S",
          "Color": "Pickle lime"
        },
        "price": 14.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-app-007.jpg"
      },
      {
        "id": "dl-app-007-m-pickle-lime",
        "label": "M / Pickle lime",
        "optionValues": {
          "Apparel size": "M",
          "Color": "Pickle lime"
        },
        "price": 14.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-app-007.jpg"
      },
      {
        "id": "dl-app-007-l-pickle-lime",
        "label": "L / Pickle lime",
        "optionValues": {
          "Apparel size": "L",
          "Color": "Pickle lime"
        },
        "price": 14.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-app-007.jpg"
      },
      {
        "id": "dl-app-007-xl-pickle-lime",
        "label": "XL / Pickle lime",
        "optionValues": {
          "Apparel size": "XL",
          "Color": "Pickle lime"
        },
        "price": 14.95,
        "inventoryStatus": "low-stock",
        "variantImage": "/images/imported/dl-app-007.jpg"
      },
      {
        "id": "dl-app-007-xxl-pickle-lime",
        "label": "XXL / Pickle lime",
        "optionValues": {
          "Apparel size": "XXL",
          "Color": "Pickle lime"
        },
        "price": 14.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-app-007.jpg"
      }
    ],
    "specs": {
      "Brand": "LEANGEL VONIX",
      "Fit": "Athletic, not compression",
      "Use": "Court, travel, and recovery",
      "Care": "Machine wash cold, hang dry"
    },
    "usapStatus": "Training use"
  },
  {
    "id": "dl-app-008",
    "slug": "court-long-sleeve",
    "brand": "LEANGEL VONIX",
    "name": "Court Long Sleeve",
    "category": "Apparel",
    "tagline": "Court-ready layers built for movement, travel, and repeat sessions.",
    "description": "Athletic layers with clean court styling for warmups, match play, travel, and recovery windows between sessions.",
    "price": 9.95,
    "compareAt": 44.95,
    "image": "/images/imported/dl-app-008.jpg",
    "gallery": [
      "/images/imported/dl-app-008.jpg"
    ],
    "color": "Court black",
    "skillLevel": "Club regular",
    "playStyle": "Lifestyle",
    "options": [
      {
        "name": "Apparel size",
        "values": [
          "XS",
          "S",
          "M",
          "L",
          "XL",
          "XXL"
        ]
      },
      {
        "name": "Color",
        "values": [
          "Court black",
          "Pickle lime",
          "Signal red"
        ]
      }
    ],
    "variants": [
      {
        "id": "dl-app-008-xs-court-black",
        "label": "XS / Court black",
        "optionValues": {
          "Apparel size": "XS",
          "Color": "Court black"
        },
        "price": 9.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-app-008.jpg"
      },
      {
        "id": "dl-app-008-s-court-black",
        "label": "S / Court black",
        "optionValues": {
          "Apparel size": "S",
          "Color": "Court black"
        },
        "price": 9.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-app-008.jpg"
      },
      {
        "id": "dl-app-008-m-court-black",
        "label": "M / Court black",
        "optionValues": {
          "Apparel size": "M",
          "Color": "Court black"
        },
        "price": 9.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-app-008.jpg"
      },
      {
        "id": "dl-app-008-l-court-black",
        "label": "L / Court black",
        "optionValues": {
          "Apparel size": "L",
          "Color": "Court black"
        },
        "price": 9.95,
        "inventoryStatus": "low-stock",
        "variantImage": "/images/imported/dl-app-008.jpg"
      },
      {
        "id": "dl-app-008-xl-court-black",
        "label": "XL / Court black",
        "optionValues": {
          "Apparel size": "XL",
          "Color": "Court black"
        },
        "price": 9.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-app-008.jpg"
      },
      {
        "id": "dl-app-008-xxl-court-black",
        "label": "XXL / Court black",
        "optionValues": {
          "Apparel size": "XXL",
          "Color": "Court black"
        },
        "price": 9.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-app-008.jpg"
      },
      {
        "id": "dl-app-008-xs-pickle-lime",
        "label": "XS / Pickle lime",
        "optionValues": {
          "Apparel size": "XS",
          "Color": "Pickle lime"
        },
        "price": 9.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-app-008.jpg"
      },
      {
        "id": "dl-app-008-s-pickle-lime",
        "label": "S / Pickle lime",
        "optionValues": {
          "Apparel size": "S",
          "Color": "Pickle lime"
        },
        "price": 9.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-app-008.jpg"
      },
      {
        "id": "dl-app-008-m-pickle-lime",
        "label": "M / Pickle lime",
        "optionValues": {
          "Apparel size": "M",
          "Color": "Pickle lime"
        },
        "price": 9.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-app-008.jpg"
      },
      {
        "id": "dl-app-008-l-pickle-lime",
        "label": "L / Pickle lime",
        "optionValues": {
          "Apparel size": "L",
          "Color": "Pickle lime"
        },
        "price": 9.95,
        "inventoryStatus": "low-stock",
        "variantImage": "/images/imported/dl-app-008.jpg"
      },
      {
        "id": "dl-app-008-xl-pickle-lime",
        "label": "XL / Pickle lime",
        "optionValues": {
          "Apparel size": "XL",
          "Color": "Pickle lime"
        },
        "price": 9.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-app-008.jpg"
      },
      {
        "id": "dl-app-008-xxl-pickle-lime",
        "label": "XXL / Pickle lime",
        "optionValues": {
          "Apparel size": "XXL",
          "Color": "Pickle lime"
        },
        "price": 9.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-app-008.jpg"
      }
    ],
    "specs": {
      "Brand": "LEANGEL VONIX",
      "Fit": "Athletic, not compression",
      "Use": "Court, travel, and recovery",
      "Care": "Machine wash cold, hang dry"
    },
    "usapStatus": "Training use"
  },
  {
    "id": "dl-app-009",
    "slug": "fleece-graphic-crew",
    "brand": "LEANGEL VONIX",
    "name": "Fleece Graphic Crew",
    "category": "Apparel",
    "tagline": "Court-ready layers built for movement, travel, and repeat sessions.",
    "description": "Athletic layers with clean court styling for warmups, match play, travel, and recovery windows between sessions.",
    "price": 64.95,
    "image": "/images/imported/dl-app-009.jpg",
    "gallery": [
      "/images/imported/dl-app-009.jpg"
    ],
    "color": "Court black",
    "skillLevel": "New player",
    "playStyle": "Recovery",
    "options": [
      {
        "name": "Apparel size",
        "values": [
          "S",
          "M",
          "L",
          "XL",
          "XXL",
          "XS"
        ]
      },
      {
        "name": "Color",
        "values": [
          "Court black",
          "Pickle lime",
          "Signal red"
        ]
      }
    ],
    "variants": [
      {
        "id": "dl-app-009-s-court-black",
        "label": "S / Court black",
        "optionValues": {
          "Apparel size": "S",
          "Color": "Court black"
        },
        "price": 64.95,
        "inventoryStatus": "low-stock",
        "variantImage": "/images/imported/dl-app-009.jpg"
      },
      {
        "id": "dl-app-009-m-court-black",
        "label": "M / Court black",
        "optionValues": {
          "Apparel size": "M",
          "Color": "Court black"
        },
        "price": 64.95,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-app-009.jpg"
      },
      {
        "id": "dl-app-009-l-court-black",
        "label": "L / Court black",
        "optionValues": {
          "Apparel size": "L",
          "Color": "Court black"
        },
        "price": 64.95,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-app-009.jpg"
      },
      {
        "id": "dl-app-009-xl-court-black",
        "label": "XL / Court black",
        "optionValues": {
          "Apparel size": "XL",
          "Color": "Court black"
        },
        "price": 64.95,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-app-009.jpg"
      },
      {
        "id": "dl-app-009-xxl-court-black",
        "label": "XXL / Court black",
        "optionValues": {
          "Apparel size": "XXL",
          "Color": "Court black"
        },
        "price": 64.95,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-app-009.jpg"
      },
      {
        "id": "dl-app-009-xs-pickle-lime",
        "label": "XS / Pickle lime",
        "optionValues": {
          "Apparel size": "XS",
          "Color": "Pickle lime"
        },
        "price": 64.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-app-009.jpg"
      },
      {
        "id": "dl-app-009-s-pickle-lime",
        "label": "S / Pickle lime",
        "optionValues": {
          "Apparel size": "S",
          "Color": "Pickle lime"
        },
        "price": 64.95,
        "inventoryStatus": "low-stock",
        "variantImage": "/images/imported/dl-app-009.jpg"
      },
      {
        "id": "dl-app-009-m-pickle-lime",
        "label": "M / Pickle lime",
        "optionValues": {
          "Apparel size": "M",
          "Color": "Pickle lime"
        },
        "price": 64.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-app-009.jpg"
      },
      {
        "id": "dl-app-009-l-pickle-lime",
        "label": "L / Pickle lime",
        "optionValues": {
          "Apparel size": "L",
          "Color": "Pickle lime"
        },
        "price": 64.95,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-app-009.jpg"
      },
      {
        "id": "dl-app-009-xl-pickle-lime",
        "label": "XL / Pickle lime",
        "optionValues": {
          "Apparel size": "XL",
          "Color": "Pickle lime"
        },
        "price": 64.95,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-app-009.jpg"
      },
      {
        "id": "dl-app-009-xxl-pickle-lime",
        "label": "XXL / Pickle lime",
        "optionValues": {
          "Apparel size": "XXL",
          "Color": "Pickle lime"
        },
        "price": 64.95,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-app-009.jpg"
      },
      {
        "id": "dl-app-009-xs-signal-red",
        "label": "XS / Signal red",
        "optionValues": {
          "Apparel size": "XS",
          "Color": "Signal red"
        },
        "price": 64.95,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-app-009.jpg"
      }
    ],
    "specs": {
      "Brand": "LEANGEL VONIX",
      "Fit": "Athletic, not compression",
      "Use": "Court, travel, and recovery",
      "Care": "Machine wash cold, hang dry"
    },
    "usapStatus": "Training use",
    "featured": true,
    "bestSeller": true,
    "newArrival": true
  },
  {
    "id": "dl-app-010",
    "slug": "graphic-fleece-hoodie",
    "brand": "LEANGEL VONIX",
    "name": "Graphic Fleece Hoodie",
    "category": "Apparel",
    "tagline": "Court-ready layers built for movement, travel, and repeat sessions.",
    "description": "Athletic layers with clean court styling for warmups, match play, travel, and recovery windows between sessions.",
    "price": 69.95,
    "image": "/images/imported/dl-app-010.jpg",
    "gallery": [
      "/images/imported/dl-app-010.jpg"
    ],
    "color": "Court black",
    "skillLevel": "Club regular",
    "playStyle": "Recovery",
    "options": [
      {
        "name": "Apparel size",
        "values": [
          "XS",
          "S",
          "M",
          "L",
          "XL",
          "XXL"
        ]
      },
      {
        "name": "Color",
        "values": [
          "Court black",
          "Pickle lime"
        ]
      }
    ],
    "variants": [
      {
        "id": "dl-app-010-xs-court-black",
        "label": "XS / Court black",
        "optionValues": {
          "Apparel size": "XS",
          "Color": "Court black"
        },
        "price": 69.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-app-010.jpg"
      },
      {
        "id": "dl-app-010-s-court-black",
        "label": "S / Court black",
        "optionValues": {
          "Apparel size": "S",
          "Color": "Court black"
        },
        "price": 69.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-app-010.jpg"
      },
      {
        "id": "dl-app-010-m-court-black",
        "label": "M / Court black",
        "optionValues": {
          "Apparel size": "M",
          "Color": "Court black"
        },
        "price": 69.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-app-010.jpg"
      },
      {
        "id": "dl-app-010-l-court-black",
        "label": "L / Court black",
        "optionValues": {
          "Apparel size": "L",
          "Color": "Court black"
        },
        "price": 69.95,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-app-010.jpg"
      },
      {
        "id": "dl-app-010-xl-court-black",
        "label": "XL / Court black",
        "optionValues": {
          "Apparel size": "XL",
          "Color": "Court black"
        },
        "price": 69.95,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-app-010.jpg"
      },
      {
        "id": "dl-app-010-xxl-court-black",
        "label": "XXL / Court black",
        "optionValues": {
          "Apparel size": "XXL",
          "Color": "Court black"
        },
        "price": 69.95,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-app-010.jpg"
      },
      {
        "id": "dl-app-010-xs-pickle-lime",
        "label": "XS / Pickle lime",
        "optionValues": {
          "Apparel size": "XS",
          "Color": "Pickle lime"
        },
        "price": 69.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-app-010.jpg"
      },
      {
        "id": "dl-app-010-s-pickle-lime",
        "label": "S / Pickle lime",
        "optionValues": {
          "Apparel size": "S",
          "Color": "Pickle lime"
        },
        "price": 69.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-app-010.jpg"
      },
      {
        "id": "dl-app-010-m-pickle-lime",
        "label": "M / Pickle lime",
        "optionValues": {
          "Apparel size": "M",
          "Color": "Pickle lime"
        },
        "price": 69.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-app-010.jpg"
      },
      {
        "id": "dl-app-010-l-pickle-lime",
        "label": "L / Pickle lime",
        "optionValues": {
          "Apparel size": "L",
          "Color": "Pickle lime"
        },
        "price": 69.95,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-app-010.jpg"
      },
      {
        "id": "dl-app-010-xl-pickle-lime",
        "label": "XL / Pickle lime",
        "optionValues": {
          "Apparel size": "XL",
          "Color": "Pickle lime"
        },
        "price": 69.95,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-app-010.jpg"
      },
      {
        "id": "dl-app-010-xxl-pickle-lime",
        "label": "XXL / Pickle lime",
        "optionValues": {
          "Apparel size": "XXL",
          "Color": "Pickle lime"
        },
        "price": 69.95,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-app-010.jpg"
      }
    ],
    "specs": {
      "Brand": "LEANGEL VONIX",
      "Fit": "Athletic, not compression",
      "Use": "Court, travel, and recovery",
      "Care": "Machine wash cold, hang dry"
    },
    "usapStatus": "Training use"
  },
  {
    "id": "dl-app-011",
    "slug": "unisex-fleece-hoodie",
    "brand": "LEANGEL VONIX",
    "name": "Unisex Fleece Hoodie",
    "category": "Apparel",
    "tagline": "Court-ready layers built for movement, travel, and repeat sessions.",
    "description": "Athletic layers with clean court styling for warmups, match play, travel, and recovery windows between sessions.",
    "price": 64.95,
    "image": "/images/imported/dl-app-011.jpg",
    "gallery": [
      "/images/imported/dl-app-011.jpg"
    ],
    "color": "Court black",
    "skillLevel": "Club regular",
    "playStyle": "Recovery",
    "options": [
      {
        "name": "Apparel size",
        "values": [
          "XS",
          "S",
          "M",
          "L",
          "XL",
          "XXL"
        ]
      },
      {
        "name": "Color",
        "values": [
          "Court black",
          "Pickle lime",
          "Signal red"
        ]
      }
    ],
    "variants": [
      {
        "id": "dl-app-011-xs-court-black",
        "label": "XS / Court black",
        "optionValues": {
          "Apparel size": "XS",
          "Color": "Court black"
        },
        "price": 64.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-app-011.jpg"
      },
      {
        "id": "dl-app-011-s-court-black",
        "label": "S / Court black",
        "optionValues": {
          "Apparel size": "S",
          "Color": "Court black"
        },
        "price": 64.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-app-011.jpg"
      },
      {
        "id": "dl-app-011-m-court-black",
        "label": "M / Court black",
        "optionValues": {
          "Apparel size": "M",
          "Color": "Court black"
        },
        "price": 64.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-app-011.jpg"
      },
      {
        "id": "dl-app-011-l-court-black",
        "label": "L / Court black",
        "optionValues": {
          "Apparel size": "L",
          "Color": "Court black"
        },
        "price": 64.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-app-011.jpg"
      },
      {
        "id": "dl-app-011-xl-court-black",
        "label": "XL / Court black",
        "optionValues": {
          "Apparel size": "XL",
          "Color": "Court black"
        },
        "price": 64.95,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-app-011.jpg"
      },
      {
        "id": "dl-app-011-xxl-court-black",
        "label": "XXL / Court black",
        "optionValues": {
          "Apparel size": "XXL",
          "Color": "Court black"
        },
        "price": 64.95,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-app-011.jpg"
      },
      {
        "id": "dl-app-011-xs-pickle-lime",
        "label": "XS / Pickle lime",
        "optionValues": {
          "Apparel size": "XS",
          "Color": "Pickle lime"
        },
        "price": 64.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-app-011.jpg"
      },
      {
        "id": "dl-app-011-s-pickle-lime",
        "label": "S / Pickle lime",
        "optionValues": {
          "Apparel size": "S",
          "Color": "Pickle lime"
        },
        "price": 64.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-app-011.jpg"
      },
      {
        "id": "dl-app-011-m-pickle-lime",
        "label": "M / Pickle lime",
        "optionValues": {
          "Apparel size": "M",
          "Color": "Pickle lime"
        },
        "price": 64.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-app-011.jpg"
      },
      {
        "id": "dl-app-011-l-pickle-lime",
        "label": "L / Pickle lime",
        "optionValues": {
          "Apparel size": "L",
          "Color": "Pickle lime"
        },
        "price": 64.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-app-011.jpg"
      },
      {
        "id": "dl-app-011-xl-pickle-lime",
        "label": "XL / Pickle lime",
        "optionValues": {
          "Apparel size": "XL",
          "Color": "Pickle lime"
        },
        "price": 64.95,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-app-011.jpg"
      },
      {
        "id": "dl-app-011-xxl-pickle-lime",
        "label": "XXL / Pickle lime",
        "optionValues": {
          "Apparel size": "XXL",
          "Color": "Pickle lime"
        },
        "price": 64.95,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-app-011.jpg"
      }
    ],
    "specs": {
      "Brand": "LEANGEL VONIX",
      "Fit": "Athletic, not compression",
      "Use": "Court, travel, and recovery",
      "Care": "Machine wash cold, hang dry"
    },
    "usapStatus": "Training use"
  },
  {
    "id": "dl-app-012",
    "slug": "fleece-travel-pant",
    "brand": "LEANGEL VONIX",
    "name": "Fleece Travel Pant",
    "category": "Apparel",
    "tagline": "Court-ready layers built for movement, travel, and repeat sessions.",
    "description": "Athletic layers with clean court styling for warmups, match play, travel, and recovery windows between sessions.",
    "price": 64.95,
    "image": "/images/imported/dl-app-012.jpg",
    "gallery": [
      "/images/imported/dl-app-012.jpg"
    ],
    "color": "Court black",
    "skillLevel": "Club regular",
    "playStyle": "Recovery",
    "options": [
      {
        "name": "Apparel size",
        "values": [
          "XS",
          "S",
          "M",
          "L",
          "XL",
          "XXL"
        ]
      },
      {
        "name": "Color",
        "values": [
          "Court black",
          "Pickle lime",
          "Signal red",
          "Deep navy"
        ]
      }
    ],
    "variants": [
      {
        "id": "dl-app-012-xs-court-black",
        "label": "XS / Court black",
        "optionValues": {
          "Apparel size": "XS",
          "Color": "Court black"
        },
        "price": 64.95,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-app-012.jpg"
      },
      {
        "id": "dl-app-012-s-court-black",
        "label": "S / Court black",
        "optionValues": {
          "Apparel size": "S",
          "Color": "Court black"
        },
        "price": 64.95,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-app-012.jpg"
      },
      {
        "id": "dl-app-012-m-court-black",
        "label": "M / Court black",
        "optionValues": {
          "Apparel size": "M",
          "Color": "Court black"
        },
        "price": 64.95,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-app-012.jpg"
      },
      {
        "id": "dl-app-012-l-court-black",
        "label": "L / Court black",
        "optionValues": {
          "Apparel size": "L",
          "Color": "Court black"
        },
        "price": 64.95,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-app-012.jpg"
      },
      {
        "id": "dl-app-012-xl-court-black",
        "label": "XL / Court black",
        "optionValues": {
          "Apparel size": "XL",
          "Color": "Court black"
        },
        "price": 64.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-app-012.jpg"
      },
      {
        "id": "dl-app-012-xxl-court-black",
        "label": "XXL / Court black",
        "optionValues": {
          "Apparel size": "XXL",
          "Color": "Court black"
        },
        "price": 64.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-app-012.jpg"
      },
      {
        "id": "dl-app-012-xs-pickle-lime",
        "label": "XS / Pickle lime",
        "optionValues": {
          "Apparel size": "XS",
          "Color": "Pickle lime"
        },
        "price": 64.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-app-012.jpg"
      },
      {
        "id": "dl-app-012-s-pickle-lime",
        "label": "S / Pickle lime",
        "optionValues": {
          "Apparel size": "S",
          "Color": "Pickle lime"
        },
        "price": 64.95,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-app-012.jpg"
      },
      {
        "id": "dl-app-012-m-pickle-lime",
        "label": "M / Pickle lime",
        "optionValues": {
          "Apparel size": "M",
          "Color": "Pickle lime"
        },
        "price": 64.95,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-app-012.jpg"
      },
      {
        "id": "dl-app-012-l-pickle-lime",
        "label": "L / Pickle lime",
        "optionValues": {
          "Apparel size": "L",
          "Color": "Pickle lime"
        },
        "price": 64.95,
        "inventoryStatus": "preorder",
        "variantImage": "/images/imported/dl-app-012.jpg"
      },
      {
        "id": "dl-app-012-xl-pickle-lime",
        "label": "XL / Pickle lime",
        "optionValues": {
          "Apparel size": "XL",
          "Color": "Pickle lime"
        },
        "price": 64.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-app-012.jpg"
      },
      {
        "id": "dl-app-012-xxl-pickle-lime",
        "label": "XXL / Pickle lime",
        "optionValues": {
          "Apparel size": "XXL",
          "Color": "Pickle lime"
        },
        "price": 64.95,
        "inventoryStatus": "in-stock",
        "variantImage": "/images/imported/dl-app-012.jpg"
      }
    ],
    "specs": {
      "Brand": "LEANGEL VONIX",
      "Fit": "Athletic, not compression",
      "Use": "Court, travel, and recovery",
      "Care": "Machine wash cold, hang dry"
    },
    "usapStatus": "Training use"
  }
];

export const skillLevels: SkillLevel[] = ["New player", "Club regular", "Competitive"];

export const playStyles: PlayStyle[] = ["Control", "Power", "All-court", "Training", "Travel", "Recovery", "Lifestyle"];

export function getProducts() {
  return products;
}

export function getFeaturedProducts() {
  return products.filter((product) => product.featured);
}

export function getBestSellers() {
  return products.filter((product) => product.bestSeller).slice(0, 6);
}

export function getNewArrivals() {
  return products.filter((product) => product.newArrival).slice(0, 6);
}

export function getProductBySlug(slug: string) {
  return products.find((product) => product.slug === slug);
}

export function getProductsByCategory(category: ProductCategory) {
  return products.filter((product) => product.category === category);
}

export function getRelatedProducts(product: Product) {
  return products
    .filter((candidate) => candidate.id !== product.id)
    .filter(
      (candidate) =>
        candidate.category === product.category ||
        candidate.playStyle === product.playStyle ||
        candidate.skillLevel === product.skillLevel ||
        candidate.kit
    )
    .slice(0, 4);
}

export function formatPrice(value: number) {
  const hasCents = Math.round(value * 100) % 100 !== 0;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: hasCents ? 2 : 0,
    maximumFractionDigits: hasCents ? 2 : 0
  }).format(value);
}
