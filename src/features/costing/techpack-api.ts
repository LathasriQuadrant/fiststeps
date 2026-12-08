// Real Tech Pack Analysis API client (browser-safe; the backend holds the Claude key).
export const TECHPACK_API_BASE: string =
  (import.meta.env["VITE_TECHPACK_API_URL"] as string | undefined) ?? "http://127.0.0.1:8000";

export interface ApiImage {
  image_id?: string;
  url?: string | null;
  source_label?: string | null;
  page_number?: number | null;
  description?: string | null;
}
export interface ApiProduct {
  product_id: string;
  product_name?: string | null;
  product_subtype?: string | null;
  category?: string | null;
  component_label?: string | null;
  quantity_in_pack?: number | null;
  fabric?: Record<string, unknown> | null;
  construction?: Record<string, unknown> | null;
  embellishments?: Record<string, unknown> | null;
  trims?: unknown[] | null;
  product_images?: ApiImage[] | null;
  review_status?: string | null;
  missing_fields?: string[] | null;
}
export interface ApiPack {
  pack_id?: string;
  style_number?: string | null;
  customer?: string | null;
  season?: string | null;
  phase?: string | null;
  description?: string | null;
  pack_type?: string | null;
  pack_quantity?: number | null;
  product_count?: number | null;
  sold_as_set?: boolean | null;
  components?:
    { name?: string | null; category?: string | null; quantity?: number | null }[] | null;
  review_status?: string | null;
  missing_fields?: string[] | null;
}
export interface AnalysisResponse {
  document?: Record<string, unknown>;
  pack_configuration: ApiPack;
  product_identifications: ApiProduct[];
}
/** Maker-entered values keyed by field; overrides the API value. */
export interface TechPackAnalysis {
  response: AnalysisResponse;
  packEdits: Record<string, string>;
  productEdits: Record<string, Record<string, string>>;
}

export async function analyzeTechPack(files: File[], signal?: AbortSignal) {
  const body = new FormData();
  for (const f of files) body.append("files", f, f.name);
  let res: Response;
  try {
    res = await fetch(`${TECHPACK_API_BASE}/api/v1/tech-packs/analyze`, {
      method: "POST",
      body,
      signal: signal ?? null,
    });
  } catch {
    throw new Error(
      `Could not reach the analysis service at ${TECHPACK_API_BASE}. Check that it is running and allows requests from this app.`,
    );
  }
  if (!res.ok) {
    let detail = "";
    try {
      const j = (await res.json()) as { detail?: unknown };
      detail = typeof j.detail === "string" ? j.detail : JSON.stringify(j.detail ?? "");
    } catch {
      /* ignore */
    }
    throw new Error(`Analysis failed (${res.status})${detail ? `: ${detail}` : ""}`);
  }
  const data = (await res.json()) as AnalysisResponse;
  if (!data?.pack_configuration || !Array.isArray(data.product_identifications))
    throw new Error("The analysis service returned an unexpected response.");
  return data;
}

export function mediaUrl(url?: string | null) {
  if (!url) return "";
  if (url.startsWith("/__l5e/")) return url;
  return /^(https?:|data:|blob:)/.test(url)
    ? url
    : `${TECHPACK_API_BASE}${url.startsWith("/") ? "" : "/"}${url}`;
}

/** Turn any API value into editable text; null/missing → "". */
export function text(v: unknown): string {
  if (v === null || v === undefined) return "";
  if (Array.isArray(v)) return v.map(text).filter(Boolean).join(", ");
  if (typeof v === "object") {
    const o = v as Record<string, unknown>;
    return text(o["value"] ?? o["name"] ?? o["type"] ?? "");
  }
  return String(v);
}
function at(o: unknown, path: string): unknown {
  return path
    .split(".")
    .reduce<unknown>(
      (a, k) => (a && typeof a === "object" ? (a as Record<string, unknown>)[k] : undefined),
      o,
    );
}

export const packFields: { key: string; label: string; get: (p: ApiPack) => string }[] = [
  { key: "pack_type", label: "Pack type", get: (p) => text(p.pack_type) },
  { key: "pack_quantity", label: "Pack quantity", get: (p) => text(p.pack_quantity) },
  { key: "product_count", label: "Product count", get: (p) => text(p.product_count) },
  { key: "customer", label: "Customer", get: (p) => text(p.customer) },
  { key: "style_number", label: "Style number", get: (p) => text(p.style_number) },
  { key: "season", label: "Season", get: (p) => text(p.season) },
  { key: "phase", label: "Phase", get: (p) => text(p.phase) },
  {
    key: "sold_as_set",
    label: "Sold as set",
    get: (p) => (p.sold_as_set == null ? "" : p.sold_as_set ? "Yes" : "No"),
  },
  { key: "description", label: "Description", get: (p) => text(p.description) },
];

export interface ProductField {
  key: string;
  label: string;
  get: (p: ApiProduct) => string;
  wide?: boolean | undefined;
}
const f = (key: string, label: string, path: string, wide?: boolean): ProductField => ({
  key,
  label,
  get: (p) => text(at(p, path)),
  wide,
});
// Attributes follow the Development Tech Pack Analysis Checklist exactly.
export const productSections: { title: string; fields: ProductField[] }[] = [
  {
    title: "Product identification",
    fields: [
      f("product_name", "Product name", "product_name"),
      f("category", "Product category", "category"),
      f("quantity_in_pack", "Quantity in pack", "quantity_in_pack"),
    ],
  },
  {
    title: "Fabric specification",
    fields: [
      f("composition", "Fabric composition", "fabric.composition"),
      f("fabric_construction", "Construction", "fabric.construction"),
      f("gsm", "GSM", "fabric.gsm"),
      f("classification", "Fabric classification", "fabric.classification"),
      f("solid_shade", "Solid shade assessment", "fabric.solid_shade_assessment"),
    ],
  },
  {
    title: "AOP analysis",
    fields: [
      f("aop_colours", "Number of print colours", "fabric.aop.number_of_print_colours"),
      f("aop_repeat", "Repeat size", "fabric.aop.repeat_size"),
      f("aop_coverage", "Print coverage (%)", "fabric.aop.print_coverage_percent"),
      f("aop_ground", "Ground colour", "fabric.aop.ground_colour"),
      f("aop_technique", "Printing technique", "fabric.aop.printing_technique"),
    ],
  },
  {
    title: "Yarn dyed analysis",
    fields: [
      f("yd_colours", "Number of yarn colours", "fabric.yarn_dyed.number_of_yarn_colours"),
      f("yd_width", "Stripe width", "fabric.yarn_dyed.stripe_width"),
      f("yd_repeat", "Stripe repeat size", "fabric.yarn_dyed.stripe_repeat_size"),
    ],
  },
  {
    title: "Special fabric finishes",
    fields: [f("finishes", "Special finishes", "fabric.special_finishes", true)],
  },
  {
    title: "Construction details",
    fields: [
      f("neck", "Neck construction", "construction.neck_construction", true),
      f("opening", "Opening construction", "construction.opening_construction", true),
      f("features", "Additional features", "construction.additional_features", true),
    ],
  },
  {
    title: "Embellishment",
    fields: [
      f("emb_types", "Embellishment identification", "embellishments.types", true),
      f("pp_technique", "Placement print technique", "embellishments.placement_print.technique"),
      {
        key: "pp_size",
        label: "Width × Height",
        get: (p) => {
          const pp = at(p, "embellishments.placement_print");
          const wh = text(at(pp, "width_height"));
          if (wh) return wh;
          const w = text(at(pp, "width"));
          const h = text(at(pp, "height"));
          return w || h ? `${w} × ${h}` : "";
        },
      },
      f(
        "pp_colours",
        "Placement print colours",
        "embellishments.placement_print.number_of_colours",
      ),
      f("pp_position", "Position", "embellishments.placement_print.position"),
      f("pp_coverage", "Coverage area", "embellishments.placement_print.coverage_area"),
      f("emb_type", "Embroidery type", "embellishments.embroidery.type"),
      f("emb_stitch", "Stitch count", "embellishments.embroidery.stitch_count"),
      f("emb_size", "Embroidery size", "embellishments.embroidery.size"),
      f("emb_colours", "Embroidery colours", "embellishments.embroidery.number_of_colours"),
    ],
  },
  {
    title: "Trims & accessories",
    fields: [f("trims", "Trims required", "trims", true)],
  },
];

export function productValues(p: ApiProduct, edits: Record<string, string> = {}) {
  const out: Record<string, string> = {};
  for (const s of productSections)
    for (const fl of s.fields) out[fl.key] = edits[fl.key] ?? fl.get(p);
  return out;
}
