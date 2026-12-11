import { describe, expect, it } from "vitest";
import {
  addBlankProduct,
  analysisProducts,
  saveIndividualProduct,
} from "@/features/costing/product-analysis";
import { mediaUrl, productValues, type TechPackAnalysis } from "@/features/costing/techpack-api";

const extracted: TechPackAnalysis = {
  response: {
    pack_configuration: { pack_quantity: 4 },
    product_identifications: [
      {
        product_id: "pj",
        product_name: "PJ",
        category: "Sleepsuit",
        quantity_in_pack: 1,
        fabric: { composition: "OC/ELA", construction: "4X2 RIB", gsm: null },
        product_images: [{ url: "https://example.com/pj.png", page_number: 6 }],
      },
      { product_id: "body", product_name: "Body" },
    ],
  },
  packEdits: {},
  productEdits: {},
};

describe("Product identification review", () => {
  it("populates known values from the API response", () => {
    const product = extracted.response.product_identifications[0];
    if (!product) throw new Error("Missing fixture");
    expect(productValues(product)).toMatchObject({
      product_name: "PJ",
      category: "Sleepsuit",
      quantity_in_pack: "1",
      fabric_construction: "4X2 RIB",
    });
  });
  it("leaves null and missing extracted attributes empty", () => {
    const product = extracted.response.product_identifications[0];
    if (!product) throw new Error("Missing fixture");
    expect(productValues(product)["gsm"]).toBe("");
    expect(productValues(product)["yd_width"]).toBe("");
    expect(productValues(product)["trims"]).toBe("");
  });
  it("adds a manual product without invented attributes or image", () => {
    const next = addBlankProduct(extracted, "missed");
    const product = next.response.product_identifications[2];
    if (!product) throw new Error("Missing manual product");
    expect(product).toEqual({ product_id: "missed" });
    expect(Object.values(productValues(product)).every((value) => value === "")).toBe(true);
    expect(analysisProducts(next, [])[2]?.quantity).toBe(0);
    expect(analysisProducts(next, [])[2]?.image).toBe("");
  });
  it("saves individual attributes without saving another product or pack draft", () => {
    const draft = {
      ...extracted,
      packEdits: { pack_quantity: "5" },
      productEdits: {
        pj: { gsm: "190", yd_width: "2mm" },
        body: { product_name: "Unsaved change" },
      },
    };
    const saved = saveIndividualProduct(extracted, draft, "pj");
    const pj = saved.response.product_identifications[0];
    if (!pj) throw new Error("Missing fixture");
    expect(productValues(pj, saved.productEdits["pj"])["gsm"]).toBe("190");
    expect(productValues(pj, saved.productEdits["pj"])["yd_width"]).toBe("2mm");
    expect(saved.productEdits["body"]).toBeUndefined();
    expect(saved.packEdits).toEqual({});
  });
  it("retains a saved manual product and its complete identification values", () => {
    const draft = addBlankProduct(extracted, "missed");
    draft.productEdits["missed"] = {
      product_name: "Cap",
      quantity_in_pack: "1",
      emb_stitch: "1200",
    };
    const saved = saveIndividualProduct(extracted, draft, "missed");
    const product = saved.response.product_identifications.find((p) => p.product_id === "missed");
    if (!product) throw new Error("Manual product not saved");
    expect(productValues(product, saved.productEdits["missed"])).toMatchObject({
      product_name: "Cap",
      quantity_in_pack: "1",
      emb_stitch: "1200",
    });
  });
  it("retains the extracted image and source page for downstream product records", () => {
    expect(analysisProducts(extracted, [])[0]).toMatchObject({
      image: "https://example.com/pj.png",
      page: 6,
    });
  });
  it("keeps existing demo asset images on the app origin", () => {
    expect(mediaUrl("/__l5e/assets-v1/pj.png")).toBe("/__l5e/assets-v1/pj.png");
  });
});

import { matchCustomer, nextFsbNumber } from "@/features/costing/product-analysis";
describe("New costing numbering", () => {
  it("starts the FSB sequence at 0001", () => {
    expect(nextFsbNumber([undefined], 2026)).toBe("FSB-2026-0001");
  });
  it("continues after the highest number for the year", () => {
    expect(nextFsbNumber(["FSB-2026-0007", "FSB-2025-0099", "FSB-2026-0002"], 2026)).toBe(
      "FSB-2026-0008",
    );
  });
  it("matches an extracted customer to an assigned one", () => {
    expect(matchCustomer("H&M Kids", ["CARTERS", "H&M"])).toBe("H&M");
    expect(matchCustomer("Unknown", ["CARTERS"])).toBe("");
  });
});

import { canCreateCosting } from "@/features/costing/product-analysis";
describe("Simplified costing creation", () => {
  it("requires only Customer Name and Style without a description", () => {
    expect(canCreateCosting("CARTERS", "Summer set")).toBe(true);
  });
  it("rejects a missing customer", () => {
    expect(canCreateCosting(" ", "Summer set")).toBe(false);
  });
  it("rejects a missing style", () => {
    expect(canCreateCosting("CARTERS", " ")).toBe(false);
  });
});
