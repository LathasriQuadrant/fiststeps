import { useState, useEffect, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Sparkles,
  FileText,
  Download,
  ZoomIn,
  ZoomOut,
  Plus,
  Trash2,
  Layers,
  Info,
  Save,
  Send,
  GitBranch,
  Clock,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Shell, Heading, Panel, Badge } from "./shell";
import { useDemo } from "./store";
import { AnalysisResults } from "./analysis-results";
import { ProductsEditor } from "./products-editor";
import {
  addBlankProduct,
  analysisProducts,
  inquiryAnalysis,
  saveIndividualProduct,
} from "./product-analysis";
import { analyzeTechPack, packFields, type TechPackAnalysis } from "./techpack-api";
import {
  blocks,
  blockBOM,
  calculate,
  money,
  confidenceLevel,
  canApprove,
  samples,
  type Inquiry,
  type Shade,
} from "./model";
import { exportCost } from "./export";
export const workflowTabs = [
  "Pack Configuration",
  "Product Identification",
  "Block matching",
  "BOM & operations",
  "Fabric",
  "CMT",
  "Trims & extras",
  "Complete costing",
  "History",
];
export function Workspace({ title, tab = 0 }: { title: string; tab?: number }) {
  const { inquiries, user } = useDemo();
  const [id, setId] = useState(
    inquiries.find((i) => user.customers.includes(i.customer))?.id ?? "",
  );
  const inquiry =
    inquiries.find((i) => i.id === id && user.customers.includes(i.customer)) ??
    inquiries.find((i) => user.customers.includes(i.customer));
  return (
    <Shell title={title}>
      <Heading title={title} description="Connected to your inquiry and product costing.">
        <select
          aria-label="Select inquiry"
          className="filter-select"
          value={id}
          onChange={(e) => setId(e.target.value)}
        >
          {inquiries
            .filter((i) => user.customers.includes(i.customer))
            .map((i) => (
              <option key={i.id} value={i.id}>
                {i.customer} · {i.style}
              </option>
            ))}
        </select>
      </Heading>
      {inquiry && <Workflow inquiry={inquiry} initialTab={tab} twoStep={tab < 2} />}
    </Shell>
  );
}
export function InquiryDetail({ id, initialTab = 0 }: { id: string; initialTab?: number }) {
  const { inquiries, user } = useDemo();
  const inquiry = inquiries.find((i) => i.id === id && user.customers.includes(i.customer));
  if (!inquiry)
    return (
      <Shell title="Inquiry">
        <Heading title="Inquiry unavailable" />
        <div className="note warning">This inquiry is not assigned to your account.</div>
        <Button asChild>
          <Link to="/inquiries">Back to inquiries</Link>
        </Button>
      </Shell>
    );
  return (
    <Shell title="Inquiry details">
      <Heading
        title={inquiry.description}
        description={`${inquiry.fsb ? inquiry.fsb + " · " : ""}${inquiry.id} · ${inquiry.customer} · ${inquiry.season} · ${inquiry.phase}`}
      >
        <Badge status={inquiry.status} />
        <Button asChild variant="outline" size="sm">
          <Link to="/inquiries">
            <ArrowLeft />
            All inquiries
          </Link>
        </Button>
      </Heading>
      <Workflow inquiry={inquiry} initialTab={initialTab} />
    </Shell>
  );
}
function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="field">
      {label}
      {children}
    </label>
  );
}
export function Workflow({
  inquiry,
  initialTab = 0,
  twoStep = true,
}: {
  inquiry: Inquiry;
  initialTab?: number;
  twoStep?: boolean;
}) {
  const { user, rates, update, add, log, audit } = useDemo();
  const visibleTabs = twoStep ? workflowTabs.slice(0, 2) : workflowTabs;
  const [tab, setTab] = useState(initialTab);
  const [docIndex, setDocIndex] = useState(0);
  const [zoom, setZoom] = useState(100);
  const [page, setPage] = useState(1);
  const [processing, setProcessing] = useState(false);
  const [analysisDraft, setAnalysisDraft] = useState(() => inquiryAnalysis(inquiry));
  const [identificationId, setIdentificationId] = useState(
    analysisDraft.response.product_identifications[0]?.product_id ?? "",
  );
  const [draft, setDraft] = useState<Inquiry>(structuredClone(inquiry));
  const [reason, setReason] = useState("");
  const [changeModal, setChangeModal] = useState(false);
  const [remarks, setRemarks] = useState("");
  const [submitModal, setSubmitModal] = useState(false);
  const [decision, setDecision] = useState<"Approved" | "Returned" | null>(null);
  const [cloneModal, setCloneModal] = useState(false);
  const [variantName, setVariantName] = useState("");
  const [blockSearch, setBlockSearch] = useState("");
  const [productId, setProductId] = useState(inquiry.products[0]?.id ?? "");
  const [compareBlock, setCompareBlock] = useState(false);
  const [currency, setCurrency] = useState("INR");
  useEffect(() => {
    setDraft(structuredClone(inquiry));
    setProductId(inquiry.products[0]?.id ?? "");
    setDocIndex(0);
  }, [inquiry]);
  useEffect(() => {
    const next = inquiryAnalysis(inquiry);
    setAnalysisDraft(next);
    setIdentificationId(next.response.product_identifications[0]?.product_id ?? "");
  }, [inquiry.id]);
  useEffect(() => setTab(initialTab), [initialTab]);
  const [apiError, setApiError] = useState("");
  const cost = calculate(inquiry, rates);
  const newCost = calculate(draft, rates);
  const canEdit =
    user.role === "Maker" && !["Submitted", "Under Review", "Approved"].includes(inquiry.status);
  const doc = inquiry.documents[docIndex];
  const selectedProduct = inquiry.products.find((p) => p.id === productId) ?? inquiry.products[0];
  const allReviewed =
    inquiry.products.length > 0 &&
    inquiry.products.every((p) => p.reviewed) &&
    inquiry.packQty === inquiry.products.reduce((s, p) => s + p.quantity, 0);
  const hasBlocks = inquiry.products.length > 0 && inquiry.products.every((p) => p.block);
  async function analyze() {
    if (!canEdit) {
      toast.error("Only an editable Maker inquiry can be analyzed.");
      return;
    }
    if (!inquiry.documents.length) {
      toast.error("Upload a tech pack first.");
      return;
    }
    setApiError("");
    setProcessing(true);
    try {
      const files = await Promise.all(
        inquiry.documents.map(async (d) => {
          const blob = await (await fetch(d.url)).blob();
          return new File([blob], d.name, { type: blob.type });
        }),
      );
      const response = await analyzeTechPack(files);
      const extracted = { response, packEdits: {}, productEdits: {} };
      setAnalysisDraft(extracted);
      setIdentificationId(response.product_identifications[0]?.product_id ?? "");
      update(inquiry.id, { analysis: extracted, analyzed: true }, "Tech pack analyzed");
      toast.success(`${response.product_identifications.length} products identified`);
    } catch (e) {
      setApiError(e instanceof Error ? e.message : "Analysis failed");
      toast.error("Tech pack analysis failed");
    } finally {
      setProcessing(false);
    }
  }
  function saveAnalysis(a: TechPackAnalysis, proceed: boolean) {
    if (!canEdit) return;
    const saved = { ...inquiryAnalysis(inquiry), packEdits: a.packEdits };
    const pv = (k: string) =>
      saved.packEdits[k] ??
      packFields.find((f) => f.key === k)?.get(saved.response.pack_configuration) ??
      "";
    update(
      inquiry.id,
      {
        analysis: saved,
        pack: pv("pack_type"),
        packQty: Number(pv("pack_quantity")) || 0,
        season: pv("season"),
        style: pv("style_number"),
      },
      "Pack configuration reviewed",
    );
    toast.success("Pack configuration saved");
    if (proceed) setTab(1);
  }
  function saveProducts(id?: string, proceed = false) {
    if (!canEdit) return;
    const saved = inquiryAnalysis(inquiry);
    const next = id
      ? saveIndividualProduct(saved, analysisDraft, id)
      : { ...analysisDraft, packEdits: saved.packEdits };
    const products = analysisProducts(next, inquiry.products);
    if (
      proceed &&
      (products.some((p) => p.quantity < 1) ||
        products.reduce((sum, p) => sum + p.quantity, 0) !== inquiry.packQty)
    ) {
      toast.error("Product quantities must match the pack quantity.");
      return;
    }
    update(
      inquiry.id,
      {
        analysis: next,
        products: proceed ? products.map((p) => ({ ...p, reviewed: true })) : products,
      },
      id ? "Product attributes corrected" : "Product details saved",
    );
    toast.success(id ? "Product information saved" : "Product details saved");
    if (proceed && !twoStep) setTab(2);
    if (proceed && twoStep) toast.success("Pack configuration and product identification complete");
  }
  function addProduct() {
    if (!canEdit) return;
    const id = crypto.randomUUID();
    setAnalysisDraft(addBlankProduct(analysisDraft, id));
    setIdentificationId(id);
    setTab(1);
  }
  function removeProduct(id: string) {
    if (
      !canEdit ||
      !window.confirm(
        "Remove this product from the pack? Pack quantity must be corrected separately.",
      )
    )
      return;
    const saved = inquiryAnalysis(inquiry);
    const withoutProduct = (a: TechPackAnalysis): TechPackAnalysis => {
      const productEdits = { ...a.productEdits };
      delete productEdits[id];
      return {
        ...a,
        productEdits,
        response: {
          ...a.response,
          product_identifications: a.response.product_identifications.filter(
            (p) => p.product_id !== id,
          ),
        },
      };
    };
    setAnalysisDraft(withoutProduct(analysisDraft));
    const next = withoutProduct(saved);
    update(
      inquiry.id,
      { analysis: next, products: analysisProducts(next, inquiry.products) },
      "Product removed",
    );
    toast.success("Product removed");
  }
  function selectBlock(id: string) {
    if (!selectedProduct) return;
    const products = inquiry.products.map((p) =>
      p.id === selectedProduct.id ? { ...p, block: id } : p,
    );
    const bom = products.reduce<{
      materials: Inquiry["materials"];
      operations: Inquiry["operations"];
    }>(
      (acc, p) => {
        const b = blockBOM(p.block, rates);
        return {
          materials: [
            ...acc.materials,
            ...b.materials.map((m) => ({
              ...m,
              name: p.name + " · " + m.name,
              consumption: m.consumption * p.quantity,
            })),
          ],
          operations: [
            ...acc.operations,
            ...b.operations.map((o) => ({
              ...o,
              name: p.name + " · " + o.name,
              time: o.time * p.quantity,
            })),
          ],
        };
      },
      { materials: [], operations: [] },
    );
    update(
      inquiry.id,
      { products, ...bom },
      "Block selected",
      `Selected ${id} for ${selectedProduct.name}`,
    );
    toast.success("Block selected · BOM and operations populated");
  }
  function saveChanges() {
    if (!reason.trim()) {
      toast.error("Enter a reason for the cost change.");
      return;
    }
    const patch = {
      shade: draft.shade,
      materials: draft.materials,
      operations: draft.operations,
      trims: draft.trims,
      printing: draft.printing,
      embroidery: draft.embroidery,
      outsourcing: draft.outsourcing,
      overhead: draft.overhead,
      profit: draft.profit,
    };
    update(inquiry.id, patch, "Cost inputs changed", reason);
    setChangeModal(false);
    setReason("");
    toast.success("Cost changes saved with traceability");
  }
  function clone() {
    if (!variantName.trim()) {
      toast.error("Enter a variant style number.");
      return;
    }
    const variant: Inquiry = {
      ...structuredClone(inquiry),
      id: `INQ-2026-${Date.now().toString().slice(-6)}`,
      style: variantName,
      description: inquiry.description + " · variant",
      status: "Draft",
      inquiryStatus: "Draft",
      parent: inquiry.id,
      version: inquiry.version + 1,
      maker: user.name,
    };
    add(variant);
    setCloneModal(false);
    toast.success("Style cloned. Open Style Variants to compare.");
  }
  async function doExport(format: "Excel" | "PDF") {
    await exportCost(inquiry, rates, format);
    log(`${format} cost sheet exported`, inquiry.id);
    toast.success(`${format} cost sheet downloaded`);
  }
  const saveAction = (
    <Button size="sm" disabled={!canEdit} onClick={() => setChangeModal(true)}>
      <Save />
      Save changes
    </Button>
  );
  return (
    <>
      <div className="note justify-between items-center">
        <span className="flex items-center gap-2">
          <FileText size={15} />
          <strong>{inquiry.style}</strong> · {inquiry.pack} · {inquiry.packQty} pieces
        </span>
        <span className="text-[10px]">Version {inquiry.version} · INR</span>
      </div>
      {!twoStep && (
        <div className="tabs-row">
          {visibleTabs.map((t, i) => (
            <Button
              key={t}
              variant="ghost"
              className="tab-item"
              data-active={tab === i}
              onClick={() => setTab(i)}
            >
              {t}
            </Button>
          ))}
        </div>
      )}
      {(twoStep || tab === 0) && (
        <div className={twoStep ? "mb-6" : "split-workspace"}>
          {!twoStep && (
            <Panel
              title="Source documents"
              action={
                <div className="actions">
                  <Button
                    variant="ghost"
                    size="icon"
                    title="Zoom out"
                    onClick={() => setZoom(Math.max(50, zoom - 10))}
                  >
                    <ZoomOut />
                  </Button>
                  <span className="text-[10px]">{zoom}%</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    title="Zoom in"
                    onClick={() => setZoom(Math.min(200, zoom + 10))}
                  >
                    <ZoomIn />
                  </Button>
                  {doc && (
                    <Button asChild variant="ghost" size="icon">
                      <a
                        href={doc.url}
                        download={doc.name}
                        target="_blank"
                        rel="noreferrer"
                        title="Download document"
                      >
                        <Download />
                      </a>
                    </Button>
                  )}
                </div>
              }
            >
              <div className="panel-body py-3">
                <select
                  aria-label="Source document"
                  className="filter-select w-full max-w-full"
                  value={docIndex}
                  onChange={(e) => {
                    setDocIndex(Number(e.target.value));
                    setPage(1);
                  }}
                >
                  {inquiry.documents.map((d, i) => (
                    <option key={d.name} value={i}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="preview-frame">
                {doc?.type === "image" ? (
                  <img
                    src={doc.url}
                    alt="Original customer tech pack"
                    style={{ width: `${zoom}%`, maxWidth: "none" }}
                  />
                ) : doc?.type === "pdf" ? (
                  <iframe
                    title="Tech pack PDF preview"
                    src={`${doc.url}#page=${page}&zoom=${zoom === 100 ? "page-width" : zoom}&navpanes=0`}
                  />
                ) : (
                  <div className="empty-state">
                    {doc
                      ? "This document requires manual review. Download the original file."
                      : "No tech pack uploaded."}
                  </div>
                )}
              </div>
              <div className="table-footer">
                <span>Source reference · page {page}</span>
                <div className="actions">
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Previous document page"
                    disabled={page === 1}
                    onClick={() => setPage(page - 1)}
                  >
                    <ChevronLeft />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Next document page"
                    disabled={doc?.type !== "pdf" || page >= (inquiry.customer === "H&M" ? 10 : 3)}
                    onClick={() => setPage(page + 1)}
                  >
                    <ChevronRight />
                  </Button>
                </div>
              </div>
              <div className="panel-body pt-0">
                <Button asChild variant="outline" size="sm">
                  <label className="cursor-pointer">
                    <Plus />
                    Add supporting file
                    <input
                      type="file"
                      className="hidden"
                      disabled={!canEdit}
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        if (
                          !/\.(pdf|png|jpe?g|webp|tiff?|bmp|docx?|xlsx?|csv|txt|zip)$/i.test(f.name)
                        ) {
                          toast.error("Unsupported file type");
                          return;
                        }
                        update(
                          inquiry.id,
                          {
                            documents: [
                              ...inquiry.documents,
                              {
                                name: f.name,
                                url: URL.createObjectURL(f),
                                type: f.type.startsWith("image")
                                  ? "image"
                                  : f.type === "application/pdf"
                                    ? "pdf"
                                    : "document",
                              },
                            ],
                          },
                          "Document uploaded",
                        );
                        toast.success("Supporting document added");
                      }}
                    />
                  </label>
                </Button>
              </div>
            </Panel>
          )}
          <Panel
            title={twoStep ? "Pack Configuration" : "AI-assisted analysis"}
            subtitle="Tech Pack Analysis service"
            action={<Badge status={inquiry.analyzed ? "Ready for review" : "Draft"} />}
          >
            <div className="panel-body">
              <div className="note">
                <Sparkles size={16} />
                Analysis suggestions require Maker confirmation.
              </div>
              {processing ? (
                <div className="flex items-center gap-2 text-xs text-primary" role="status">
                  <Loader2 size={16} className="animate-spin" />
                  Analysing tech pack… this can take a minute.
                </div>
              ) : (
                <Button onClick={analyze} disabled={!canEdit}>
                  <Sparkles />
                  {apiError
                    ? "Retry analysis"
                    : inquiry.analyzed
                      ? "Re-analyse tech pack"
                      : "Analyse tech pack"}
                </Button>
              )}
              {apiError && !processing && <div className="note warning mt-4">{apiError}</div>}
              {twoStep || inquiry.analysis ? (
                <AnalysisResults
                  analysis={analysisDraft}
                  canEdit={canEdit}
                  onChange={setAnalysisDraft}
                  onSave={saveAnalysis}
                  onProducts={() => setTab(1)}
                  onAdd={addProduct}
                  embedded={twoStep}
                />
              ) : (
                <>
                  <h3 className="text-sm font-semibold mt-7 mb-4">Pack configuration</h3>
                  <div className="form-grid grid-cols-2">
                    <Field label="Pack type">
                      <select
                        disabled={!canEdit}
                        value={draft.pack}
                        onChange={(e) => setDraft({ ...draft, pack: e.target.value })}
                      >
                        {[
                          "Single Garment Pack",
                          "2pk Bodysuit",
                          "3pk Bodysuit",
                          "5pk Bodysuit",
                          "5pk Sleepsuit",
                          "2-Piece Set",
                          "3-Piece Set",
                          "Gift Set",
                          "Multipack",
                          "Layette Set",
                          "Nightwear Set",
                          "Other",
                        ].map((v) => (
                          <option key={v}>{v}</option>
                        ))}
                      </select>
                    </Field>
                    <Field label="Pack quantity">
                      <input
                        type="number"
                        min="1"
                        disabled={!canEdit}
                        value={draft.packQty}
                        onChange={(e) => setDraft({ ...draft, packQty: Number(e.target.value) })}
                      />
                    </Field>
                    <Field label="Customer">
                      <input value={inquiry.customer} readOnly />
                    </Field>
                    <Field label="Season">
                      <input
                        value={draft.season}
                        disabled={!canEdit}
                        onChange={(e) => setDraft({ ...draft, season: e.target.value })}
                      />
                    </Field>
                    <Field label="Style number">
                      <input
                        value={draft.style}
                        disabled={!canEdit}
                        onChange={(e) => setDraft({ ...draft, style: e.target.value })}
                      />
                    </Field>
                    <Field label="Source evidence">
                      <input value="Design sheet · page 1" readOnly />
                    </Field>
                  </div>
                  {inquiry.analyzed && (
                    <div className="summary-line">
                      <span>{inquiry.products.length} products identified</span>
                      <Badge status={inquiry.products.length ? "High" : "Needs Review"} />
                    </div>
                  )}
                  {inquiry.customer === "CARTERS" && (
                    <div className="note warning mt-5">
                      <Info size={15} />
                      BS-2 composition differs: 60% BCI Cotton / 40% Polyester. Confirm against the
                      source.
                    </div>
                  )}
                  <div className="actions mt-6">
                    <Button
                      disabled={!canEdit}
                      onClick={() => {
                        if (draft.packQty < 1 || !draft.style.trim()) {
                          toast.error("Style and pack quantity are required");
                          return;
                        }
                        update(
                          inquiry.id,
                          {
                            pack: draft.pack,
                            packQty: draft.packQty,
                            season: draft.season,
                            style: draft.style,
                          },
                          "Pack configuration reviewed",
                        );
                        setTab(1);
                      }}
                    >
                      <Check />
                      Review products
                      <ArrowRight />
                    </Button>
                    <Button variant="outline" disabled={!canEdit} onClick={addProduct}>
                      <Plus />
                      Add product
                    </Button>
                  </div>
                </>
              )}
            </div>
          </Panel>
        </div>
      )}
      {(twoStep || tab === 1) && (
        <ProductsEditor
          analysis={analysisDraft}
          selected={identificationId}
          canEdit={canEdit}
          onSelect={setIdentificationId}
          onChange={setAnalysisDraft}
          onAdd={addProduct}
          onSave={saveProducts}
          onContinue={() => saveProducts(undefined, true)}
          finalStep={twoStep}
          onRemove={removeProduct}
        />
      )}
      {tab === 2 && (
        <>
          <Heading
            title="Block identification"
            description="Review matching attributes and select a block for each garment."
          >
            <select
              aria-label="Select product for block matching"
              className="filter-select"
              value={productId}
              onChange={(e) => setProductId(e.target.value)}
            >
              {inquiry.products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            <Button variant="outline" size="sm" onClick={() => setCompareBlock(true)}>
              <Layers />
              Compare blocks
            </Button>
          </Heading>
          {!allReviewed && (
            <div className="note warning">Confirm product review before selecting a block.</div>
          )}
          {selectedProduct && (
            <div className="note">
              <Info size={15} />
              {selectedProduct.category} · {selectedProduct.construction} ·{" "}
              {selectedProduct.opening} · {selectedProduct.gsm} GSM
            </div>
          )}
          <label className="search-field mb-5 max-w-sm">
            <input
              aria-label="Search blocks"
              placeholder="Search block number, category or construction"
              value={blockSearch}
              onChange={(e) => setBlockSearch(e.target.value)}
            />
          </label>
          <div className="block-grid">
            {blocks
              .filter((b) =>
                `${b.id} ${b.name} ${b.category}`.toLowerCase().includes(blockSearch.toLowerCase()),
              )
              .sort(
                (a, b) =>
                  Number(b.category === selectedProduct?.category) -
                  Number(a.category === selectedProduct?.category),
              )
              .map((b) => {
                const score =
                  b.category === selectedProduct?.category
                    ? b.construction === selectedProduct.construction
                      ? 96
                      : 88
                    : 58;
                return (
                  <article
                    className={`block-card ${selectedProduct?.block === b.id ? "selected" : ""}`}
                    key={b.id}
                  >
                    <div className="product-meta">
                      <span className="text-primary text-xs font-semibold">{b.id}</span>
                      <Badge status={confidenceLevel(score)} />
                    </div>
                    <h3>{b.name}</h3>
                    <p>
                      {b.category} · {b.construction}
                      <br />
                      {b.opening}
                      <br />
                      Standard consumption: {b.consumption} kg
                      <br />
                      {score}% simulated attribute match
                    </p>
                    <div className="actions">
                      <Button
                        size="sm"
                        variant={selectedProduct?.block === b.id ? "secondary" : "outline"}
                        disabled={!canEdit || !allReviewed}
                        onClick={() => selectBlock(b.id)}
                      >
                        {selectedProduct?.block === b.id ? <Check /> : <Plus />}
                        {selectedProduct?.block === b.id ? "Selected" : "Select block"}
                      </Button>
                    </div>
                  </article>
                );
              })}
          </div>
          <div className="note warning mt-5">
            Scores are illustrative. The SOW’s 85% accuracy target is not a measured result of this
            prototype.
          </div>
          <Button className="mt-3" disabled={!hasBlocks} onClick={() => setTab(3)}>
            Review BOM & operations
            <ArrowRight />
          </Button>
        </>
      )}
      {tab === 3 && (
        <>
          <Heading
            title="BOM & operations"
            description="Consumption and operation templates populated from selected blocks."
          >
            {saveAction}
            <Button variant="outline" size="sm" onClick={() => setTab(4)}>
              Fabric costing
              <ArrowRight />
            </Button>
          </Heading>
          <Panel
            title="Bill of materials"
            subtitle={`${
              inquiry.products
                .map((p) => p.block)
                .filter(Boolean)
                .join(" · ") || "Select a block to populate BOM"
            }`}
          >
            <MaterialTable draft={draft} setDraft={setDraft} editable={canEdit} />
            <div className="panel-body">
              <Button
                size="sm"
                variant="outline"
                disabled={!canEdit}
                onClick={() =>
                  setDraft({
                    ...draft,
                    materials: [
                      ...draft.materials,
                      {
                        name: "Additional fabric component",
                        consumption: 0.01,
                        rate: rates.fabric,
                        wastage: 5,
                      },
                    ],
                  })
                }
              >
                <Plus />
                Add component
              </Button>
            </div>
          </Panel>
          <div className="mt-5">
            <Panel
              title="Operations template"
              subtitle={`${draft.operations.length} operations · ${draft.operations.reduce((s, o) => s + o.time, 0).toFixed(2)} standard minutes`}
            >
              <OperationsTable draft={draft} setDraft={setDraft} editable={canEdit} />
            </Panel>
          </div>
        </>
      )}
      {tab === 4 && (
        <>
          <Heading
            title="Fabric costing"
            description="Consumption × (fabric rate + shade treatment) × wastage."
          >
            {saveAction}
          </Heading>
          <div className="summary-grid">
            <Panel
              title="Fabric components"
              action={
                <select
                  aria-label="Fabric shade"
                  className="filter-select"
                  disabled={!canEdit}
                  value={draft.shade}
                  onChange={(e) => setDraft({ ...draft, shade: e.target.value as Shade })}
                >
                  {(["White", "Light", "Medium", "Dark", "Extra Dark"] as Shade[]).map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              }
            >
              <MaterialTable draft={draft} setDraft={setDraft} editable={canEdit} />
            </Panel>
            <Panel title="Fabric calculation">
              <div className="panel-body">
                <div className="eyebrow">Updated fabric cost / pack</div>
                <div className="cost-figure">{money(newCost.fabric)}</div>
                <div className="summary-line">
                  <span>Shade</span>
                  <strong>{draft.shade}</strong>
                </div>
                <div className="summary-line">
                  <span>Treatment</span>
                  <strong>{draft.shade === "White" ? "Bleaching" : "Dyeing"}</strong>
                </div>
                <div className="summary-line">
                  <span>Treatment rate / kg</span>
                  <strong>
                    {money(draft.shade === "White" ? rates.bleaching : rates[draft.shade])}
                  </strong>
                </div>
                <div className="summary-line">
                  <span>Original fabric cost</span>
                  <strong>{money(cost.fabric)}</strong>
                </div>
                <div className="summary-line">
                  <span>Difference</span>
                  <strong>{money(newCost.fabric - cost.fabric)}</strong>
                </div>
                <p className="text-[10px] text-muted-foreground mt-4">
                  Rates are configurable demo master data.
                </p>
              </div>
            </Panel>
          </div>
        </>
      )}
      {tab === 5 && (
        <>
          <Heading
            title="CMT costing"
            description="Operation cost = standard time × cost per minute."
          >
            {saveAction}
          </Heading>
          <div className="kpi-grid">
            <div className="kpi">
              <div className="kpi-top">Total standard time</div>
              <div className="kpi-value">
                {draft.operations.reduce((s, o) => s + o.time, 0).toFixed(2)}
                <span className="text-xs ml-2">min</span>
              </div>
            </div>
            <div className="kpi">
              <div className="kpi-top">Total CMT / pack</div>
              <div className="cost-figure mt-3">{money(newCost.cmt)}</div>
            </div>
            <div className="kpi">
              <div className="kpi-top">Original CMT</div>
              <div className="cost-figure mt-3">{money(cost.cmt)}</div>
            </div>
            <div className="kpi">
              <div className="kpi-top">Cost difference</div>
              <div className="cost-figure mt-3">{money(newCost.cmt - cost.cmt)}</div>
            </div>
          </div>
          <Panel
            title="Standard operations"
            subtitle="Review permitted times and rates before saving."
          >
            <OperationsTable draft={draft} setDraft={setDraft} editable={canEdit} />
          </Panel>
        </>
      )}
      {tab === 6 && (
        <>
          <Heading
            title="Trims & additional costs"
            description="Trims, printing, embroidery and outsourcing inputs."
          >
            {saveAction}
          </Heading>
          <Panel title="Trims & accessories">
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Description</th>
                    <th>Quantity</th>
                    <th>Rate (INR)</th>
                    <th>Wastage %</th>
                    <th>Total</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {draft.trims.map((t, index) => (
                    <tr key={index}>
                      <td>
                        <input
                          className="table-input w-48"
                          aria-label={`Trim description ${index}`}
                          disabled={!canEdit}
                          value={t.name}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              trims: draft.trims.map((v, i) =>
                                i === index ? { ...v, name: e.target.value } : v,
                              ),
                            })
                          }
                        />
                      </td>
                      {(["quantity", "rate", "wastage"] as const).map((key) => (
                        <td key={key}>
                          <input
                            aria-label={`${t.name} ${key}`}
                            type="number"
                            min="0"
                            className="table-input"
                            disabled={!canEdit}
                            value={t[key]}
                            onChange={(e) =>
                              setDraft({
                                ...draft,
                                trims: draft.trims.map((v, i) =>
                                  i === index
                                    ? { ...v, [key]: Math.max(0, Number(e.target.value)) }
                                    : v,
                                ),
                              })
                            }
                          />
                        </td>
                      ))}
                      <td>{money(t.quantity * t.rate * (1 + t.wastage / 100))}</td>
                      <td>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Remove trim ${index}`}
                          disabled={!canEdit}
                          onClick={() =>
                            setDraft({ ...draft, trims: draft.trims.filter((_, i) => i !== index) })
                          }
                        >
                          <Trash2 />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="panel-body">
              <Button
                variant="outline"
                size="sm"
                disabled={!canEdit}
                onClick={() =>
                  setDraft({
                    ...draft,
                    trims: [...draft.trims, { name: "New trim", quantity: 1, rate: 1, wastage: 0 }],
                  })
                }
              >
                <Plus />
                Add trim
              </Button>
            </div>
          </Panel>
          <div className="panel mt-5">
            <div className="panel-body form-grid">
              {(["printing", "embroidery", "outsourcing"] as const).map((key) => (
                <Field
                  key={key}
                  label={`${key.charAt(0).toUpperCase() + key.slice(1)} cost / pack (INR)`}
                >
                  <input
                    aria-label={`${key} cost`}
                    type="number"
                    min="0"
                    disabled={!canEdit}
                    value={draft[key]}
                    onChange={(e) =>
                      setDraft({ ...draft, [key]: Math.max(0, Number(e.target.value)) })
                    }
                  />
                </Field>
              ))}
            </div>
          </div>
          <div className="note warning mt-5">
            Detailed extraction fields beyond the approved SOW are proposed/configurable. Testing
            costs require business confirmation.
          </div>
        </>
      )}
      {tab === 7 && (
        <>
          <Heading
            title="Complete garment costing"
            description="Consolidated costs for the complete pack."
          >
            <Button
              variant="outline"
              size="sm"
              disabled={user.role !== "Maker"}
              onClick={() => {
                setVariantName(inquiry.style + "-V" + (inquiry.version + 1));
                setCloneModal(true);
              }}
            >
              <GitBranch />
              Clone style
            </Button>
            <Button variant="outline" size="sm" onClick={() => doExport("Excel")}>
              <Download />
              Excel
            </Button>
            <Button variant="outline" size="sm" onClick={() => doExport("PDF")}>
              <Download />
              PDF
            </Button>
          </Heading>
          <div className="summary-grid">
            <Panel
              title="Cost breakdown"
              subtitle={`Per ${inquiry.packQty}-piece pack · all values in INR`}
              action={<Badge status={inquiry.status} />}
            >
              <div className="panel-body">
                {(
                  [
                    "fabric",
                    "cmt",
                    "trims",
                    "printing",
                    "embroidery",
                    "outsourcing",
                    "overhead",
                    "profit",
                  ] as const
                ).map((key) => (
                  <div className="summary-line" key={key}>
                    <span>
                      {key === "cmt" ? "CMT" : key.charAt(0).toUpperCase() + key.slice(1)}
                    </span>
                    <strong>{money(newCost[key])}</strong>
                  </div>
                ))}
              </div>
              <div className="cost-total">
                <span>Final pack cost</span>
                <span>{money(newCost.total)}</span>
              </div>
              <div className="panel-body">
                <div className="form-grid grid-cols-2">
                  <Field label="Overhead %">
                    <input
                      aria-label="Overhead percentage"
                      type="number"
                      min="0"
                      disabled={!canEdit}
                      value={draft.overhead}
                      onChange={(e) =>
                        setDraft({ ...draft, overhead: Math.max(0, Number(e.target.value)) })
                      }
                    />
                  </Field>
                  <Field label="Profit markup %">
                    <input
                      aria-label="Profit percentage"
                      type="number"
                      min="0"
                      disabled={!canEdit}
                      value={draft.profit}
                      onChange={(e) =>
                        setDraft({ ...draft, profit: Math.max(0, Number(e.target.value)) })
                      }
                    />
                  </Field>
                </div>
                <div className="actions mt-4">
                  {saveAction}
                  <Button asChild variant="link" size="sm">
                    <Link to="/comparison">
                      Compare historical costs
                      <ArrowRight />
                    </Link>
                  </Button>
                </div>
              </div>
            </Panel>
            <div>
              <Panel title="Review & submission">
                <div className="panel-body">
                  <div className="summary-line">
                    <span>Product information</span>
                    <Badge status={allReviewed ? "Reviewed" : "Needs Review"} />
                  </div>
                  <div className="summary-line">
                    <span>Block & BOM</span>
                    <Badge
                      status={hasBlocks && inquiry.materials.length ? "Ready" : "Needs Review"}
                    />
                  </div>
                  <div className="summary-line">
                    <span>Prepared by</span>
                    <strong>{inquiry.maker}</strong>
                  </div>
                  <div className="summary-line">
                    <span>Version</span>
                    <strong>{inquiry.version}</strong>
                  </div>
                  {user.role === "Maker" && (
                    <Button
                      className="w-full mt-5"
                      disabled={!canEdit || !allReviewed || !hasBlocks || !inquiry.materials.length}
                      onClick={() => {
                        setRemarks("");
                        setSubmitModal(true);
                      }}
                    >
                      <Send />
                      Submit for checker review
                    </Button>
                  )}
                  {canApprove(user.role, inquiry.maker, user.name) &&
                    ["Submitted", "Under Review"].includes(inquiry.status) && (
                      <div className="actions mt-5">
                        <Button
                          onClick={() => {
                            setRemarks("");
                            setDecision("Approved");
                          }}
                        >
                          <ShieldCheck />
                          Approve
                        </Button>
                        <Button
                          variant="outline"
                          onClick={() => {
                            setRemarks("");
                            setDecision("Returned");
                          }}
                        >
                          Return to Maker
                        </Button>
                      </div>
                    )}
                </div>
              </Panel>
              <div className="note mt-5">
                <Info size={15} />
                Customer cost-sheet format is pending approval. Exports use a demonstration
                template.
              </div>
              <Field label="Display currency">
                <select value={currency} onChange={(e) => setCurrency(e.target.value)}>
                  <option>INR</option>
                  <option>USD · pending confirmation</option>
                  <option>GBP · pending confirmation</option>
                </select>
              </Field>
              {currency !== "INR" && (
                <div className="note warning mt-3">
                  Multi-currency conversion is pending business confirmation. Costs and exports
                  remain in INR.
                </div>
              )}
              <div className="mt-5">
                <Panel title="Cost traceability">
                  <div className="panel-body">
                    <p className="text-xs text-muted-foreground leading-7">
                      Block → BOM → Consumption → Fabric rate → Shade treatment → Operations → CMT →
                      Trims / extras → Overhead → Profit → Final pack cost
                    </p>
                  </div>
                </Panel>
              </div>
            </div>
          </div>
        </>
      )}
      {tab === 8 && (
        <>
          <Heading
            title="Inquiry history"
            description="Status, revisions, cost changes and review traceability."
          >
            <select
              aria-label="Inquiry commercial status"
              className="filter-select"
              disabled={!canEdit}
              value={inquiry.inquiryStatus}
              onChange={(e) =>
                update(
                  inquiry.id,
                  { inquiryStatus: e.target.value as Inquiry["inquiryStatus"] },
                  "Inquiry status changed",
                )
              }
            >
              <option>Draft</option>
              <option>Sent</option>
              <option>Confirmed</option>
              <option>Lost</option>
            </select>
            <Button
              size="sm"
              variant="outline"
              disabled={user.role !== "Maker"}
              onClick={() => {
                setVariantName(inquiry.style + "-R" + (inquiry.version + 1));
                setCloneModal(true);
              }}
            >
              Reopen as new revision
            </Button>
          </Heading>
          <Panel title="Audit timeline">
            <div className="panel-body">
              {audit
                .filter((a) => a.record === inquiry.id)
                .map((a) => (
                  <div className="activity-item" key={a.id}>
                    <span className="activity-icon">
                      <Clock size={14} />
                    </span>
                    <div className="min-w-0">
                      <p>{a.action}</p>
                      <small>
                        {a.user} · {new Date(a.time).toLocaleString("en-GB")}
                      </small>
                      <p className="text-[10px] text-muted-foreground mt-2 break-all whitespace-normal">
                        {a.previous.slice(0, 300)} → {a.value.slice(0, 500)}
                      </p>
                    </div>
                  </div>
                ))}
              {!audit.some((a) => a.record === inquiry.id) && (
                <div className="empty-state">No changes recorded for this inquiry yet.</div>
              )}
              {inquiry.parent && (
                <div className="note mt-4">
                  Revision of{" "}
                  <Link to="/inquiries/$id" params={{ id: inquiry.parent }}>
                    {inquiry.parent}
                  </Link>
                  . Original inquiry is preserved.
                </div>
              )}
            </div>
          </Panel>
        </>
      )}
      {!twoStep && (
        <div className="actions justify-between mt-6">
          <Button variant="outline" size="sm" disabled={tab === 0} onClick={() => setTab(tab - 1)}>
            <ArrowLeft />
            Previous
          </Button>
          <span className="text-[10px] text-muted-foreground">
            {tab + 1} of {visibleTabs.length}
          </span>
          <Button
            size="sm"
            disabled={tab >= visibleTabs.length - 1}
            onClick={() => setTab(tab + 1)}
          >
            Next
            <ArrowRight />
          </Button>
        </div>
      )}
      <Dialog open={changeModal} onOpenChange={setChangeModal}>
        <DialogContent>
          <DialogTitle>Record cost change</DialogTitle>
          <DialogDescription>Every permitted cost change requires a reason.</DialogDescription>
          <div className="summary-line">
            <span>Previous pack cost</span>
            <strong>{money(cost.total)}</strong>
          </div>
          <div className="summary-line">
            <span>Updated pack cost</span>
            <strong>{money(newCost.total)}</strong>
          </div>
          <Field label="Reason for change *">
            <textarea
              aria-label="Reason for cost change"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Explain the change to consumption, rate or treatment"
            />
          </Field>
          <Button onClick={saveChanges}>
            <Save />
            Save with reason
          </Button>
        </DialogContent>
      </Dialog>
      <Dialog
        open={submitModal || !!decision}
        onOpenChange={(v) => {
          if (!v) {
            setSubmitModal(false);
            setDecision(null);
          }
        }}
      >
        <DialogContent>
          <DialogTitle>
            {decision
              ? decision === "Approved"
                ? "Approve costing"
                : "Return costing to Maker"
              : "Submit for checker review"}
          </DialogTitle>
          <DialogDescription>
            {inquiry.style} · {money(cost.total)} / pack
          </DialogDescription>
          <Field label={decision === "Returned" ? "Return reason *" : "Review remarks"}>
            <textarea
              aria-label="Review remarks"
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
            />
          </Field>
          <Button
            onClick={() => {
              if (decision) {
                if (!canApprove(user.role, inquiry.maker, user.name)) {
                  toast.error("Only an independent Checker may approve.");
                  return;
                }
                if (decision === "Returned" && !remarks.trim()) {
                  toast.error("Enter a return reason");
                  return;
                }
                update(
                  inquiry.id,
                  { status: decision },
                  decision === "Approved" ? "Costing approved" : "Returned to Maker",
                  remarks,
                );
                toast.success(decision === "Approved" ? "Costing approved" : "Costing returned");
                setDecision(null);
              } else {
                if (user.role !== "Maker" || !allReviewed || !hasBlocks) return;
                update(
                  inquiry.id,
                  { status: "Submitted" },
                  "Submitted for checker review",
                  remarks,
                );
                toast.success("Costing submitted to Checker");
                setSubmitModal(false);
              }
            }}
          >
            {decision ?? "Confirm submission"}
          </Button>
        </DialogContent>
      </Dialog>
      <Dialog open={cloneModal} onOpenChange={setCloneModal}>
        <DialogContent>
          <DialogTitle>Clone style as a variant</DialogTitle>
          <DialogDescription>Original costing and history remain unchanged.</DialogDescription>
          <Field label="New style number">
            <input value={variantName} onChange={(e) => setVariantName(e.target.value)} />
          </Field>
          <Button onClick={clone}>
            <GitBranch />
            Create variant
          </Button>
        </DialogContent>
      </Dialog>
      <Dialog open={compareBlock} onOpenChange={setCompareBlock}>
        <DialogContent className="max-w-3xl">
          <DialogTitle>Block comparison</DialogTitle>
          <DialogDescription>Standard master values for garment construction.</DialogDescription>
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Block</th>
                  <th>Category</th>
                  <th>Construction</th>
                  <th>Consumption</th>
                  <th>Time</th>
                </tr>
              </thead>
              <tbody>
                {blocks.map((b) => (
                  <tr key={b.id}>
                    <td>{b.id}</td>
                    <td>{b.category}</td>
                    <td>{b.construction}</td>
                    <td>{b.consumption} kg</td>
                    <td>{b.time} min</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
function MaterialTable({
  draft,
  setDraft,
  editable,
}: {
  draft: Inquiry;
  setDraft: (i: Inquiry) => void;
  editable: boolean;
}) {
  return (
    <div className="table-scroll">
      <table>
        <thead>
          <tr>
            <th>Component</th>
            <th>Consumption (kg)</th>
            <th>Rate / kg (INR)</th>
            <th>Wastage %</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {draft.materials.map((m, index) => (
            <tr key={index}>
              <td>{m.name}</td>
              {(["consumption", "rate", "wastage"] as const).map((key) => (
                <td key={key}>
                  <input
                    type="number"
                    aria-label={`${m.name} ${key}`}
                    min="0"
                    step={key === "consumption" ? 0.001 : 0.1}
                    className="table-input"
                    disabled={!editable}
                    value={m[key]}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        materials: draft.materials.map((v, i) =>
                          i === index ? { ...v, [key]: Math.max(0, Number(e.target.value)) } : v,
                        ),
                      })
                    }
                  />
                </td>
              ))}
              <td>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Remove material ${index}`}
                  disabled={!editable}
                  onClick={() =>
                    setDraft({ ...draft, materials: draft.materials.filter((_, i) => i !== index) })
                  }
                >
                  <Trash2 size={13} />
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {!draft.materials.length && (
        <div className="empty-state">Select a block to populate fabric components.</div>
      )}
    </div>
  );
}
function OperationsTable({
  draft,
  setDraft,
  editable,
}: {
  draft: Inquiry;
  setDraft: (i: Inquiry) => void;
  editable: boolean;
}) {
  return (
    <div className="table-scroll max-h-[520px]">
      <table>
        <thead>
          <tr>
            <th>Operation</th>
            <th>Standard time (min)</th>
            <th>Cost / min (INR)</th>
            <th>Operation cost</th>
          </tr>
        </thead>
        <tbody>
          {draft.operations.map((o, index) => (
            <tr key={index}>
              <td>{o.name}</td>
              {(["time", "rate"] as const).map((key) => (
                <td key={key}>
                  <input
                    aria-label={`${o.name} ${key}`}
                    className="table-input"
                    type="number"
                    min="0"
                    step="0.01"
                    disabled={!editable}
                    value={o[key]}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        operations: draft.operations.map((v, i) =>
                          i === index ? { ...v, [key]: Math.max(0, Number(e.target.value)) } : v,
                        ),
                      })
                    }
                  />
                </td>
              ))}
              <td>{money(o.time * o.rate)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {!draft.operations.length && (
        <div className="empty-state">Select a block to populate standard operations.</div>
      )}
    </div>
  );
}
