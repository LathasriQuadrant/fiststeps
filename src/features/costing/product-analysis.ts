import type { Inquiry, Product } from "./model";
import { mediaUrl, productValues, type TechPackAnalysis } from "./techpack-api";

/** Existing demo records retain their known values; unknown attributes stay blank. */
export function inquiryAnalysis(inquiry: Inquiry): TechPackAnalysis {
  if (inquiry.analysis) return inquiry.analysis;
  return {
    response: {
      pack_configuration: {
        pack_type: inquiry.pack,
        pack_quantity: inquiry.packQty,
        customer: inquiry.customer,
        style_number: inquiry.style,
        season: inquiry.season,
        phase: inquiry.phase,
      },
      product_identifications: inquiry.products.map((p) => ({
        product_id: p.id,
        product_name: p.name,
        category: p.category,
        quantity_in_pack: p.quantity,
        fabric: {
          composition: p.composition,
          construction: p.construction,
          gsm: p.gsm,
          special_finishes: p.finish,
        },
        construction: { opening_construction: p.opening },
        embellishments: { placement_print: { technique: p.print } },
        product_images: p.image ? [{ url: p.image, page_number: p.page }] : [],
      })),
    },
    packEdits: {},
    productEdits: {},
  };
}

export function addBlankProduct(analysis: TechPackAnalysis, id: string): TechPackAnalysis {
  return {
    ...analysis,
    response: {
      ...analysis.response,
      product_identifications: [...analysis.response.product_identifications, { product_id: id }],
    },
  };
}

/** Save only the chosen product, leaving other drafts and pack fields unsaved. */
export function saveIndividualProduct(
  saved: TechPackAnalysis,
  draft: TechPackAnalysis,
  id: string,
): TechPackAnalysis {
  const product = draft.response.product_identifications.find((p) => p.product_id === id);
  if (!product) return saved;
  const exists = saved.response.product_identifications.some((p) => p.product_id === id);
  return {
    ...saved,
    response: {
      ...saved.response,
      product_identifications: exists
        ? saved.response.product_identifications.map((p) => (p.product_id === id ? product : p))
        : [...saved.response.product_identifications, product],
    },
    productEdits: { ...saved.productEdits, [id]: draft.productEdits[id] ?? {} },
  };
}

export function analysisProducts(analysis: TechPackAnalysis, previous: Product[]): Product[] {
  return analysis.response.product_identifications.map((p) => {
    const v = productValues(p, analysis.productEdits[p.product_id]);
    const prev = previous.find((x) => x.id === p.product_id);
    return {
      id: p.product_id,
      name: v["product_name"] ?? "",
      category: v["category"] ?? "",
      quantity: Number(v["quantity_in_pack"]) || 0,
      image: mediaUrl(p.product_images?.find((im) => im.url)?.url),
      confidence: prev?.confidence ?? 0,
      page: p.product_images?.[0]?.page_number ?? 0,
      composition: v["composition"] ?? "",
      construction: v["fabric_construction"] ?? "",
      gsm: Number(v["gsm"]) || 0,
      opening: v["opening"] ?? "",
      print: v["pp_technique"] || v["aop_technique"] || "",
      finish: v["finishes"] ?? "",
      block: prev?.block ?? "",
      reviewed: false,
    };
  });
}

/** Next sequential FSB costing number for the year, e.g. FSB-2026-0004. */
export function nextFsbNumber(existing: (string | undefined)[], year: number): string {
  const prefix = `FSB-${year}-`;
  const max = existing.reduce((m, f) => {
    if (!f?.startsWith(prefix)) return m;
    const n = Number(f.slice(prefix.length));
    return Number.isFinite(n) && n > m ? n : m;
  }, 0);
  return `${prefix}${String(max + 1).padStart(4, "0")}`;
}

/** Match an extracted customer name to one the user may cost for. */
export function matchCustomer(extracted: string | null | undefined, allowed: string[]): string {
  const v = (extracted ?? "").trim().toUpperCase();
  if (!v) return "";
  return allowed.find((c) => v.includes(c.toUpperCase()) || c.toUpperCase().includes(v)) ?? "";
}

/** Initial costing creation needs only customer and style, not extracted details. */
export function canCreateCosting(customer: string, style: string): boolean {
  return Boolean(customer.trim() && style.trim());
}
