import { describe, it, expect } from "vitest";
import {
  initialInquiries,
  initialRates,
  calculate,
  treatment,
  confidenceLevel,
  canApprove,
  blockBOM,
} from "@/features/costing/model";
describe("First Steps costing rules", () => {
  it("white fabric uses bleaching, not dyeing", () => {
    expect(treatment("White", initialRates)).toBe(35);
  });
  it("coloured fabric applies its configured dyeing shade", () => {
    expect(treatment("Dark", initialRates)).toBe(90);
  });
  it("operation cost equals time multiplied by cost per minute", () => {
    const i = initialInquiries[0];
    if (!i) throw new Error("Missing fixture");
    const c = calculate(
      { ...i, operations: [{ name: "Cutting", time: 2, rate: 3.8 }] },
      initialRates,
    );
    expect(c.cmt).toBe(7.6);
  });
  it("final cost consolidates inputs plus overhead and profit", () => {
    const i = initialInquiries[0];
    if (!i) throw new Error("Missing fixture");
    const c = calculate(
      {
        ...i,
        materials: [],
        operations: [],
        trims: [],
        printing: 100,
        embroidery: 0,
        outsourcing: 0,
        overhead: 8,
        profit: 12,
      },
      initialRates,
    );
    expect(c.overhead).toBe(8);
    expect(c.profit).toBeCloseTo(12.96);
    expect(c.total).toBeCloseTo(120.96);
  });
  it("makers cannot approve their own costing", () => {
    expect(canApprove("Maker", "Priya Sharma", "Priya Sharma")).toBe(false);
  });
  it("checkers cannot approve their own costing", () => {
    expect(canApprove("Checker", "Arun Kumar", "Arun Kumar")).toBe(false);
  });
  it("independent checker may approve", () => {
    expect(canApprove("Checker", "Priya Sharma", "Arun Kumar")).toBe(true);
  });
  it("admin role is not implicitly a checker", () => {
    expect(canApprove("Admin", "Priya Sharma", "Vijay V.")).toBe(false);
  });
  it("high confidence starts at 85 percent", () => {
    expect(confidenceLevel(85)).toBe("High");
    expect(confidenceLevel(84)).toBe("Medium");
  });
  it("medium confidence starts at 65 percent", () => {
    expect(confidenceLevel(65)).toBe("Medium");
    expect(confidenceLevel(64)).toBe("Low");
  });
  it("reference Carters pack contains five individual bodysuits", () => {
    const i = initialInquiries[0];
    expect(i?.style).toBe("1X528810");
    expect(i?.products.length).toBe(5);
    expect(i?.packQty).toBe(5);
  });
  it("Santa reference has separate romper and hat products", () => {
    const i = initialInquiries[1];
    expect(i?.products.map((p) => p.category)).toEqual(["Romper", "Hat"]);
  });
  it("selected block populates its standard consumption and 19 operations", () => {
    const bom = blockBOM("BLK-RMP-001", initialRates);
    expect(bom.materials[0]?.consumption).toBe(0.175);
    expect(bom.operations.length).toBe(19);
  });
});
