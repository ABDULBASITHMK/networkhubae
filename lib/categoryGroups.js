// Groups the flat category list into browsable sections, purely for
// display (product.category itself stays a flat string - see the note in
// lib/db.js next to getBrands about why categories/brands aren't relational
// entities in this schema). Mirrors the top-level grouping the RainbowStone
// workbook itself used (its sheet names) before scripts/recategorize-
// rainbowstone-catalog.mjs split each sheet into finer sub-categories.
const GROUPS = [
  {
    "name": "Network Switches & Routing",
    "categories": [
      "Enterprise Switches",
      "Managed Switches",
      "PoE Switches",
      "Smart Switches",
      "Unmanaged Switches",
      "Network Switches",
      "Industrial Switches",
      "Routers & Gateways",
      "Industrial Routers",
      "Industrial Gateways",
      "Industrial Modems",
      "Firewalls / NGFW",
      "Optical Transceivers",
      "DAC Cables",
      "Media Converters",
      "Network Surge Protectors",
      "Cloud Management SaaS",
      "Networking"
    ]
  },
  {
    "name": "Wireless & Wi-Fi",
    "categories": [
      "Access Points",
      "Wireless Controllers",
      "Wireless Management Software",
      "Mesh Wi-Fi Systems",
      "Wireless Bridges & CPE",
      "Wireless Antennas",
      "Range Extenders",
      "Mobile Wi-Fi Hotspots",
      "Powerline Adapters",
      "PoE Injectors"
    ]
  },
  {
    "name": "Copper Structured Cabling",
    "categories": [
      "Copper Bulk Cable",
      "Networking Cables",
      "Patch Cords",
      "Keystone Jacks",
      "Keystone Outlets",
      "Patch Panels",
      "RJ45 Connectors"
    ]
  },
  {
    "name": "Fibre Optic Cabling",
    "categories": [
      "Fiber Optic Bulk",
      "Fiber Patch Cords",
      "Fiber Panels & ODF",
      "Fiber Accessories"
    ]
  },
  {
    "name": "Server Racks & Accessories",
    "categories": [
      "Wall Mount Racks",
      "Floor Server Racks",
      "Rack Accessories",
      "Rackmount Accessories"
    ]
  },
  {
    "name": "UPS & Power Distribution",
    "categories": [
      "Online UPS",
      "Line-Interactive UPS",
      "UPS",
      "Power Distribution (PDU)"
    ]
  },
  {
    "name": "NAS & Data Storage",
    "categories": [
      "NAS Enclosures",
      "NAS Expansion Enclosures",
      "NAS Hard Drives",
      "Solid State Drives (SSD)",
      "Memory Modules",
      "Remote Management Licenses"
    ]
  },
  {
    "name": "Computers & Peripherals",
    "categories": [
      "Laptops",
      "Desktop & AIO PCs",
      "Laptops & Computers",
      "Dell",
      "Displays & Monitors",
      "Interactive Displays",
      "Graphic Tablets & Displays",
      "Peripherals (Input)",
      "Network Adapters",
      "Expansion Cards & Adapters",
      "Workplace Hardware"
    ]
  },
  {
    "name": "CCTV & Video Surveillance",
    "categories": [
      "IP Cameras (Bullet)",
      "IP Cameras (Dome)",
      "IP Cameras (Other)",
      "Panoramic Cameras",
      "PTZ Cameras",
      "Thermal Cameras",
      "ANPR / LPR Cameras",
      "HDCVI Cameras",
      "Network Video Recorders",
      "NVR (Video Recorders)",
      "HDCVI Recorders",
      "Surveillance HDDs",
      "Surveillance Monitors",
      "VMS Video Management Licenses",
      "Surveillance & Security"
    ]
  },
  {
    "name": "IP Telephony & Collaboration",
    "categories": [
      "IP Desktop Phones",
      "Wireless IP Phones",
      "IP-PBX Appliances",
      "Analog Gateways",
      "VoIP Accessories",
      "Video Conferencing"
    ]
  },
  {
    "name": "Access Control & Intercom",
    "categories": [
      "Access Control & Time Attendance",
      "Video Intercoms",
      "Barrier Gates"
    ]
  },
  {
    "name": "Specialist Cables, Tools & Accessories",
    "categories": [
      "Fire Resistant Cable",
      "Audio & BMS Cable",
      "Coaxial Video Cable",
      "Tools & Testing Equipment",
      "Accessories"
    ]
  }
];

// Buckets a flat category list into the sections above, in group order.
// Anything not in a known bucket (e.g. a category added later via the admin
// panel) lands in a trailing "Other" group instead of silently vanishing.
export function groupCategories(categoryNames) {
  const remaining = new Set(categoryNames);
  const result = [];

  for (const group of GROUPS) {
    const present = group.categories.filter((c) => remaining.has(c));
    if (present.length === 0) continue;
    present.forEach((c) => remaining.delete(c));
    result.push({ name: group.name, categories: present });
  }

  if (remaining.size > 0) {
    result.push({ name: "More Products", categories: [...remaining].sort((a,b) => a.localeCompare(b)) });
  }

  // Keep individual product types available within each main range.

  return result;
}

// Some fine-grained categories are shown to shoppers as one combined entry
// point even though product.category keeps its precise value in the
// database - see the plan note on why this stays display-only (no data
// migration, related-products lookups keep using the exact category).
//
// A merged entry's key - used as the URL param value, the <select> option
// value, and the .category filter value - is just its members joined with
// "," (see withProductFilters() in lib/db.js for the read side). No
// existing category name contains a comma, so this can't collide.
const MERGES = [
  {
    label: "Copper & Fiber Cabling",
    categories: [
      "Copper Bulk Cable",
      "Fiber Patch Cords",
      "Fiber Accessories",
      "Fiber Optic Bulk",
      "Fiber Panels & ODF",
    ],
  },
];

function mergeKey(merge) {
  return merge.categories.join(",");
}

// Replaces every fully-present merge's member categories with one joined
// key, in place of the first member. A merge whose members aren't all in
// this particular list (e.g. it's split across two different groups, or
// the catalog is missing one) is left untouched rather than partially
// applied.
function spliceMerges(categories) {
  let result = categories;
  for (const merge of MERGES) {
    if (!merge.categories.every((c) => result.includes(c))) continue;
    const key = mergeKey(merge);
    const firstIndex = Math.min(...merge.categories.map((c) => result.indexOf(c)));
    const rest = result.filter((c) => !merge.categories.includes(c));
    result = [...rest.slice(0, firstIndex), key, ...rest.slice(firstIndex)];
  }
  return result;
}

// True display name for any category key - a raw category, or a merged
// group's joined key.
export function categoryLabel(key) {
  const merge = MERGES.find((m) => mergeKey(m) === key);
  return merge ? merge.label : key === "Dell" ? "Other Computing Products" : key;
}

// Sums a (possibly merged) key's count against a raw Map<name, count> from
// getCategoryCounts().
export function categoryCount(categoryCounts, key) {
  return key.split(",").reduce((sum, c) => sum + (categoryCounts.get(c) || 0), 0);
}

// Collapses raw per-category counts so merge members contribute one
// combined entry - used only for ranking the homepage's top-N hero cards,
// so a merge competes as a single line rather than several.
export function mergeCategoryCounts(categoryCounts) {
  const result = new Map(categoryCounts);
  for (const merge of MERGES) {
    if (!merge.categories.some((c) => result.has(c))) continue;
    const sum = merge.categories.reduce((s, c) => s + (result.get(c) || 0), 0);
    merge.categories.forEach((c) => result.delete(c));
    result.set(mergeKey(merge), sum);
  }
  return result;
}


// Homepage ranges use the same taxonomy as the menu and catalogue filters.
export function homeCategoryGroups(categoryCounts) {
  return groupCategories([...categoryCounts.keys()]).map(group => ({
    name: group.categories.join(","),
    label: group.name,
    count: group.categories.reduce((sum, key) => sum + (categoryCounts.get(key) || 0), 0),
  })).filter(group => group.count > 0);
}
