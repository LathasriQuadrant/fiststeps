import { calculate, type Inquiry, type Rates } from "./model";
export async function exportCost(inquiry: Inquiry, rates: Rates, format: "Excel" | "PDF") {
  const cost = calculate(inquiry, rates);
  const summary = [
    ["FIRST STEPS | BABYWEAR", "DEMONSTRATION COST SHEET"],
    ["Customer", inquiry.customer],
    ["Style", inquiry.style],
    ["Season", inquiry.season],
    ["Phase", inquiry.phase],
    ["Currency", "INR"],
    ["Version", inquiry.version],
    ["Prepared by", inquiry.maker],
    ["Approval status", inquiry.status],
    ["Pack quantity", inquiry.packQty],
    ["Template", "Pending client approval"],
    [],
    ["Component", "Cost (INR)"],
    ...Object.entries(cost).map(([key, value]) => [key, Number(value.toFixed(2))]),
  ];
  const products = [
    ["Product", "Block", "Quantity", "Fabric", "Construction", "GSM"],
    ...inquiry.products.map((p) => [
      p.name,
      p.block,
      p.quantity,
      p.composition,
      p.construction,
      p.gsm,
    ]),
  ];
  const materials = [
    ["Fabric component", "Consumption (kg)", "Rate / kg (INR)", "Wastage %"],
    ...inquiry.materials.map((m) => [m.name, m.consumption, m.rate, m.wastage]),
  ];
  const operations = [
    ["Operation", "Standard time (min)", "Rate / min (INR)", "Cost (INR)"],
    ...inquiry.operations.map((o) => [
      o.name,
      o.time,
      o.rate,
      Number((o.time * o.rate).toFixed(2)),
    ]),
  ];
  const trims = [
    ["Trim", "Quantity", "Rate (INR)", "Wastage %", "Cost (INR)"],
    ...inquiry.trims.map((t) => [
      t.name,
      t.quantity,
      t.rate,
      t.wastage,
      Number((t.quantity * t.rate * (1 + t.wastage / 100)).toFixed(2)),
    ]),
  ];
  if (format === "Excel") {
    const XLSX = await import("xlsx");
    const book = XLSX.utils.book_new();
    for (const [name, rows] of [
      ["Cost Sheet", summary],
      ["Products", products],
      ["Fabric BOM", materials],
      ["Operations", operations],
      ["Trims", trims],
    ] as const) {
      const sheet = XLSX.utils.aoa_to_sheet(rows.map((r) => [...r]));
      sheet["!cols"] = [
        { wch: 48 },
        { wch: 48 },
        { wch: 22 },
        { wch: 28 },
        { wch: 22 },
        { wch: 12 },
      ];
      XLSX.utils.book_append_sheet(book, sheet, name);
    }
    XLSX.writeFile(book, `${inquiry.id}-v${inquiry.version}.xlsx`);
  } else {
    const { jsPDF } = await import("jspdf");
    const doc = new jsPDF();
    const ink = [39, 49, 65] as const,
      blue = [39, 100, 200] as const;
    let y = 0;
    function header(title: string) {
      doc.setTextColor(...ink);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(17);
      doc.text("FIRST STEPS | BABYWEAR", 16, 20);
      doc.setFontSize(11);
      doc.setTextColor(...blue);
      doc.text(title, 16, 30);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(...ink);
      doc.text("Demonstration template · INR · pending client approval", 16, 37);
      doc.setDrawColor(215, 220, 227);
      doc.line(16, 42, 194, 42);
      y = 51;
    }
    header("GARMENT COST SHEET");
    for (const row of summary.slice(1)) {
      if (y > 270) {
        doc.addPage();
        header("COST SHEET · CONTINUED");
      }
      if (!row.length) {
        y += 4;
        continue;
      }
      doc.setFontSize(9);
      doc.text(String(row[0]), 16, y);
      const wrapped = doc.splitTextToSize(String(row[1] ?? ""), 112);
      doc.text(wrapped, 78, y);
      y += Math.max(7, wrapped.length * 5);
    }
    for (const [title, rows] of [
      ["PRODUCTS & BLOCKS", products],
      ["FABRIC BOM", materials],
      ["CMT OPERATIONS", operations],
      ["TRIMS & ACCESSORIES", trims],
    ] as const) {
      doc.addPage();
      header(title);
      for (const row of rows) {
        if (y > 267) {
          doc.addPage();
          header(title + " · CONTINUED");
        }
        doc.setFontSize(8);
        const wrapped = doc.splitTextToSize(row.map(String).join("  |  "), 178);
        doc.text(wrapped, 16, y);
        y += Math.max(8, wrapped.length * 5 + 3);
      }
    }
    const pages = doc.getNumberOfPages();
    for (let p = 1; p <= pages; p++) {
      doc.setPage(p);
      doc.setFontSize(7);
      doc.setTextColor(...ink);
      doc.text(`${inquiry.id} · Version ${inquiry.version} · ${inquiry.status}`, 16, 285);
      doc.text(`${p} / ${pages}`, 182, 285);
    }
    doc.save(`${inquiry.id}-v${inquiry.version}.pdf`);
  }
}
