import santa from "@/assets/santa-romper-fixed.png.asset.json";
import hat from "@/assets/santa-hat-fixed.png.asset.json";
import gulli from "@/assets/gulli-sleepsuit-fixed.png.asset.json";
import body from "@/assets/gulli-body-fixed.png.asset.json";
import tights from "@/assets/gulli-tights-fixed.png.asset.json";
import cap from "@/assets/gulli-cap-fixed.png.asset.json";
import b1 from "@/assets/bodysuit-1-fixed.png.asset.json";
import b2 from "@/assets/bodysuit-2-fixed.png.asset.json";
import b3 from "@/assets/bodysuit-3-fixed.png.asset.json";
import b4 from "@/assets/bodysuit-4-fixed.png.asset.json";
import b5 from "@/assets/bodysuit-5-fixed.png.asset.json";
import cartersDoc from "@/assets/carters-techpack.png.asset.json";
import santaDoc from "@/assets/santa-techpack.pdf.asset.json";
import gulliDoc from "@/assets/gulli-techpack.pdf.asset.json";
export type Role = "Maker" | "Checker" | "Admin";
export type Status =
  "Draft" | "In Progress" | "Submitted" | "Under Review" | "Returned" | "Approved";
export type Shade = "White" | "Light" | "Medium" | "Dark" | "Extra Dark";
export interface Product {
  id: string;
  name: string;
  category: string;
  quantity: number;
  image: string;
  confidence: number;
  page: number;
  composition: string;
  construction: string;
  gsm: number;
  opening: string;
  print: string;
  finish: string;
  block: string;
  reviewed: boolean;
}
export interface Material {
  name: string;
  consumption: number;
  rate: number;
  wastage: number;
}
export interface Operation {
  name: string;
  time: number;
  rate: number;
}
export interface Trim {
  name: string;
  quantity: number;
  rate: number;
  wastage: number;
}
export interface Inquiry {
  id: string;
  customer: string;
  style: string;
  description: string;
  season: string;
  phase: string;
  pack: string;
  packQty: number;
  maker: string;
  status: Status;
  inquiryStatus: "Draft" | "Sent" | "Confirmed" | "Lost";
  date: string;
  due: string;
  reference?: string;
  department?: string;
  sampleSize?: string;
  gender?: string;
  image: string;
  documents: { name: string; url: string; type: string }[];
  products: Product[];
  analyzed: boolean;
  analysis?: import("./techpack-api").TechPackAnalysis;
  fsb?: string;
  shade: Shade;
  materials: Material[];
  operations: Operation[];
  trims: Trim[];
  printing: number;
  embroidery: number;
  outsourcing: number;
  overhead: number;
  profit: number;
  version: number;
  parent?: string;
}
export interface User {
  name: string;
  email: string;
  role: Role;
  active: boolean;
  customers: string[];
}
export interface Audit {
  id: string;
  user: string;
  action: string;
  record: string;
  time: string;
  previous: string;
  value: string;
}
export interface Rates {
  fabric: number;
  bleaching: number;
  Light: number;
  Medium: number;
  Dark: number;
  "Extra Dark": number;
  minute: number;
  overhead: number;
  profit: number;
}
export const initialRates: Rates = {
  fabric: 420,
  bleaching: 35,
  Light: 55,
  Medium: 70,
  Dark: 90,
  "Extra Dark": 110,
  minute: 3.8,
  overhead: 8,
  profit: 12,
};
export const initialUsers: User[] = [
  {
    name: "Priya Sharma",
    email: "maker@firststeps.com",
    role: "Maker",
    active: true,
    customers: ["CARTERS", "GEORGE", "H&M"],
  },
  {
    name: "Arun Kumar",
    email: "checker@firststeps.com",
    role: "Checker",
    active: true,
    customers: ["CARTERS", "GEORGE", "H&M"],
  },
  {
    name: "Vijay V.",
    email: "admin@firststeps.com",
    role: "Admin",
    active: true,
    customers: ["CARTERS", "GEORGE", "H&M"],
  },
  {
    name: "Meera Nair",
    email: "meera@firststeps.com",
    role: "Maker",
    active: true,
    customers: ["H&M"],
  },
];
export const blocks = [
  {
    id: "BLK-BDY-001",
    name: "Envelope neck bodysuit",
    category: "Bodysuit",
    construction: "1x1 Rib",
    opening: "Shoulder Opening",
    consumption: 0.095,
    time: 9.4,
  },
  {
    id: "BLK-SLP-001",
    name: "Full sleeve sleepsuit",
    category: "Sleepsuit",
    construction: "4x2 Rib",
    opening: "Front Opening",
    consumption: 0.185,
    time: 16.8,
  },
  {
    id: "BLK-RMP-001",
    name: "Back placket romper",
    category: "Romper",
    construction: "Interlock",
    opening: "Back Opening",
    consumption: 0.175,
    time: 15.6,
  },
  {
    id: "BLK-LGG-001",
    name: "Folded waistband legging",
    category: "Legging",
    construction: "4x2 Rib",
    opening: "Pull On",
    consumption: 0.085,
    time: 7.2,
  },
  {
    id: "BLK-HAT-001",
    name: "Turned brim baby hat",
    category: "Hat",
    construction: "Interlock",
    opening: "Pull On",
    consumption: 0.035,
    time: 4.2,
  },
  {
    id: "BLK-BDY-002",
    name: "Wrap front bodysuit",
    category: "Bodysuit",
    construction: "4x2 Rib",
    opening: "Front Opening",
    consumption: 0.115,
    time: 12.8,
  },
];
export const operationNames = [
  "Fabric inspection",
  "Fabric spreading",
  "Cutting",
  "Bundling",
  "Shoulder joining",
  "Side seam",
  "Sleeve joining",
  "Neck binding",
  "Placket preparation",
  "Placket attachment",
  "Crotch joining",
  "Cuff attachment",
  "Bottom finishing",
  "Popper marking",
  "Popper attachment",
  "Thread trimming",
  "Final inspection",
  "Pressing",
  "Packing",
];
export function blockBOM(blockId: string, rates: Rates) {
  const block = blocks.find((b) => b.id === blockId) ?? blocks[0];
  if (!block) return { materials: [], operations: [] };
  return {
    materials: [
      { name: "Body fabric", consumption: block.consumption, rate: rates.fabric, wastage: 5 },
      {
        name: "Sleeve fabric",
        consumption: block.consumption * 0.28,
        rate: rates.fabric,
        wastage: 5,
      },
      { name: "Neck binding / rib", consumption: 0.012, rate: rates.fabric + 30, wastage: 5 },
    ],
    operations: operationNames.map((name, i) => ({
      name,
      time: Number(((block.time * ((i % 3) + 1)) / 37).toFixed(2)),
      rate: rates.minute,
    })),
  };
}
export function treatment(shade: Shade, rates: Rates) {
  return shade === "White" ? rates.bleaching : rates[shade];
}
export function calculate(inquiry: Inquiry, rates: Rates) {
  const fabric = inquiry.materials.reduce(
    (s, m) =>
      s + m.consumption * (m.rate + treatment(inquiry.shade, rates)) * (1 + m.wastage / 100),
    0,
  );
  const cmt = inquiry.operations.reduce((s, o) => s + o.time * o.rate, 0);
  const trims = inquiry.trims.reduce((s, t) => s + t.quantity * t.rate * (1 + t.wastage / 100), 0);
  const subtotal =
    fabric + cmt + trims + inquiry.printing + inquiry.embroidery + inquiry.outsourcing;
  const overhead = (subtotal * inquiry.overhead) / 100;
  const profit = ((subtotal + overhead) * inquiry.profit) / 100;
  return {
    fabric,
    cmt,
    trims,
    printing: inquiry.printing,
    embroidery: inquiry.embroidery,
    outsourcing: inquiry.outsourcing,
    subtotal,
    overhead,
    profit,
    total: subtotal + overhead + profit,
  };
}
export function confidenceLevel(value: number) {
  return value >= 85 ? "High" : value >= 65 ? "Medium" : "Low";
}
export function canApprove(role: Role, maker: string, user: string) {
  return role === "Checker" && maker !== user;
}
export const money = (n: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(n);
function product(
  id: string,
  name: string,
  category: string,
  image: string,
  page: number,
  block: string,
  construction = "Interlock",
): Product {
  return {
    id,
    name,
    category,
    quantity: 1,
    image,
    page,
    block,
    construction,
    composition: "100% Cotton",
    gsm: 180,
    opening: category === "Hat" ? "Pull On" : "Back Opening",
    print: "Pigment Print",
    finish: "Bio Wash",
    confidence: 96,
    reviewed: true,
  };
}
const santaProducts = [
  product("P1", "Santa romper", "Romper", santa.url, 1, "BLK-RMP-001"),
  product("P2", "Pom-pom hat", "Hat", hat.url, 2, "BLK-HAT-001"),
];
const gulliProducts = [
  product("P1", "PJ / Sleepsuit", "Sleepsuit", gulli.url, 1, "BLK-SLP-001", "4x2 Rib"),
  product("P2", "Wrap bodysuit", "Bodysuit", body.url, 3, "BLK-BDY-002", "4x2 Rib"),
  product("P3", "Casper tights", "Legging", tights.url, 4, "BLK-LGG-001", "4x2 Rib"),
  product("P4", "Knot cap", "Hat", cap.url, 5, "BLK-HAT-001", "4x2 Rib"),
].map((p) => ({ ...p, composition: "Organic Cotton / Elastane", gsm: 220 }));
const bodysuits = [b1, b2, b3, b4, b5].map((im, i) => ({
  ...product(
    "BS-" + (i + 1),
    "BS-" + (i + 1) + " Bodysuit",
    "Bodysuit",
    im.url,
    1,
    "BLK-BDY-001",
    "1x1 Rib",
  ),
  composition: i === 1 ? "60% BCI Cotton / 40% Polyester" : "100% BCI Cotton",
  gsm: 190,
  opening: "Shoulder Opening",
}));
function seed(
  id: string,
  customer: string,
  style: string,
  description: string,
  season: string,
  pack: string,
  products: Product[],
  doc: string,
  status: Status,
): Inquiry {
  const bom = products.reduce<{ materials: Material[]; operations: Operation[] }>(
    (acc, p) => {
      const b = blockBOM(p.block, initialRates);
      return {
        materials: [
          ...acc.materials,
          ...b.materials.map((m) => ({ ...m, name: p.name + " · " + m.name })),
        ],
        operations: [
          ...acc.operations,
          ...b.operations.map((o) => ({ ...o, name: p.name + " · " + o.name })),
        ],
      };
    },
    { materials: [], operations: [] },
  );
  return {
    id,
    customer,
    style,
    description,
    season,
    phase: customer === "GEORGE" ? "XMAS" : "Development",
    pack,
    packQty: products.length,
    maker: "Priya Sharma",
    status,
    inquiryStatus: status === "Approved" ? "Confirmed" : "Draft",
    date: "2026-12-07",
    due: "2026-12-10",
    image: customer === "CARTERS" ? b5.url : (products[0]?.image ?? ""),
    documents: [
      {
        name: style + (customer === "CARTERS" ? ".png" : ".pdf"),
        url: doc,
        type: customer === "CARTERS" ? "image" : "pdf",
      },
    ],
    products,
    analyzed: true,
    shade: customer === "GEORGE" ? "Dark" : "Light",
    ...bom,
    trims: [
      { name: "DTM ring poppers", quantity: 10, rate: 1.25, wastage: 3 },
      { name: "Brand & care labels", quantity: products.length, rate: 2.5, wastage: 2 },
    ],
    printing: 12,
    embroidery: 8,
    outsourcing: 4,
    overhead: 8,
    profit: 12,
    version: 1,
  };
}
export const initialInquiries = [
  seed(
    "INQ-2026-0248",
    "CARTERS",
    "1X528810",
    "5-pack baby bodysuits",
    "SU27",
    "5pk Bodysuit",
    bodysuits,
    cartersDoc.url,
    "In Progress",
  ),
  seed(
    "INQ-2026-0247",
    "GEORGE",
    "FSUK-GEO-AW26-SANTAROMPER-134",
    "Santa romper & hat",
    "AW26",
    "2-Piece Set",
    santaProducts,
    santaDoc.url,
    "Submitted",
  ),
  seed(
    "INQ-2026-0246",
    "H&M",
    "GULLI_GIFTSET_4PCS",
    "Gulli 4-piece gift set",
    "4 / 2026",
    "Gift Set",
    gulliProducts,
    gulliDoc.url,
    "Approved",
  ),
  seed(
    "INQ-2026-0245",
    "GEORGE",
    "FSUK-GEO-AW26-SANTAROMPER-134-R2",
    "Santa romper · revised trims",
    "AW26",
    "2-Piece Set",
    santaProducts,
    santaDoc.url,
    "Returned",
  ),
  seed(
    "INQ-2026-0244",
    "CARTERS",
    "1X528810-IV",
    "5-pack bodysuits · ivory",
    "SU27",
    "5pk Bodysuit",
    bodysuits,
    cartersDoc.url,
    "Draft",
  ),
  seed(
    "INQ-2026-0243",
    "H&M",
    "GULLI_GIFTSET_4PCS-YD",
    "Gulli gift set · yarn dyed",
    "4 / 2026",
    "Gift Set",
    gulliProducts,
    gulliDoc.url,
    "Under Review",
  ),
];
export const initialAudit: Audit[] = [
  {
    id: "1",
    user: "Arun Kumar",
    action: "Costing approved",
    record: "INQ-2026-0246",
    time: "2026-12-07T09:45:00Z",
    previous: "Under Review",
    value: "Approved",
  },
  {
    id: "2",
    user: "Priya Sharma",
    action: "Submitted for review",
    record: "INQ-2026-0247",
    time: "2026-12-07T09:12:00Z",
    previous: "In Progress",
    value: "Submitted",
  },
  {
    id: "3",
    user: "Priya Sharma",
    action: "Tech pack analyzed",
    record: "INQ-2026-0248",
    time: "2026-12-07T08:40:00Z",
    previous: "Uploaded",
    value: "Ready for review",
  },
];
export const samples = {
  CARTERS: initialInquiries[0],
  GEORGE: initialInquiries[1],
  "H&M": initialInquiries[2],
};
