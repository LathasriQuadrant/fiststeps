import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import {
  Plus,
  ArrowRight,
  ArrowLeft,
  UploadCloud,
  FileText,
  X,
  Save,
  Sparkles,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useDemo } from "./store";
import { TechPackInfo } from "./techpack-info";
import { Shell, Heading, Panel } from "./shell";
import { samples, type Inquiry } from "./model";
import { analyzeTechPack, type TechPackAnalysis } from "./techpack-api";
import { analysisProducts, matchCustomer, nextFsbNumber, canCreateCosting } from "./product-analysis";
export function NewInquiry() {
  const { user, add, inquiries } = useDemo();
  const [fsb] = useState(() =>
    nextFsbNumber(
      inquiries.map((i) => i.fsb),
      new Date().getFullYear(),
    ),
  );
  const [analysis, setAnalysis] = useState<TechPackAnalysis | null>(null);
  const [processing, setProcessing] = useState(false);
  const [apiError, setApiError] = useState("");
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const reference = "";
  const department = "";
  const sampleSize = "";
  const gender = "";
  const [customer, setCustomer] = useState(user.customers[0] ?? "CARTERS");
  const [style, setStyle] = useState("");
  const [description, setDescription] = useState("");
  const [season, setSeason] = useState("");
  const [phase, setPhase] = useState("");
  const due = "";
  const [files, setFiles] = useState<{ name: string; url: string; type: string }[]>([]);
  const [sample, setSample] = useState(false);
  function useSample() {
    const s = samples[customer as keyof typeof samples];
    if (!s) return;
    setStyle(s.style);
    setDescription(s.description);
    setSeason(s.season);
    setPhase(s.phase);
    setFiles(s.documents);
    setSample(true);
    setAnalysis(null);
    toast.success("Reference tech pack added");
  }
  function acceptFiles(items: FileList | null) {
    if (!items) return;
    const allowed = /\.(pdf|png|jpe?g|webp|tiff?|bmp|docx?|xlsx?|csv|txt|zip)$/i;
    for (const f of Array.from(items)) {
      if (!allowed.test(f.name)) {
        toast.error(`Unsupported file: ${f.name}`);
        continue;
      }
      setFiles((a) => [
        ...a,
        {
          name: f.name,
          url: URL.createObjectURL(f),
          type: f.type.startsWith("image")
            ? "image"
            : f.type === "application/pdf"
              ? "pdf"
              : "document",
        },
      ]);
    }
    setSample(false);
    setAnalysis(null);
  }
  async function analyse() {
    if (!files.length) {
      toast.error("Upload a tech pack first.");
      return;
    }
    setApiError("");
    setProcessing(true);
    try {
      const list = await Promise.all(
        files.map(async (d) => {
          const blob = await (await fetch(d.url)).blob();
          return new File([blob], d.name, { type: blob.type });
        }),
      );
      const response = await analyzeTechPack(list);
      const pack = response.pack_configuration;
      const matched = matchCustomer(pack.customer, user.customers);
      if (matched && !customer) setCustomer(matched);
      if (pack.style_number && !style) setStyle(pack.style_number);
      if (pack.description && !description) setDescription(pack.description);
      if (pack.season) setSeason(pack.season);
      if (pack.phase) setPhase(pack.phase);
      setAnalysis({ response, packEdits: {}, productEdits: {} });
      toast.success(`${response.product_identifications.length} products identified`);
    } catch (e) {
      setApiError(e instanceof Error ? e.message : "Analysis failed");
      toast.error("Tech pack analysis failed");
    } finally {
      setProcessing(false);
    }
  }
  function save(draft: boolean) {
    if (!canCreateCosting(customer, style)) {
      toast.error("Customer Name and Style are required.");
      setStep(1);
      return;
    }
    const source = samples[customer as keyof typeof samples] ?? Object.values(samples)[0];
    if (!source) return;
    const pack = analysis?.response.pack_configuration;
    const inquiry: Inquiry = {
      ...structuredClone(source),
      id: crypto.randomUUID(),
      fsb,
      customer,
      style,
      description,
      season,
      phase,
      due,
      reference,
      department,
      sampleSize,
      gender,
      maker: user.name,
      status: draft ? "Draft" : "In Progress",
      inquiryStatus: "Draft",
      analyzed: !!analysis || sample,
      ...(analysis ? { analysis } : {}),
      pack: pack?.pack_type ?? (sample ? source.pack : ""),
      packQty: pack?.pack_quantity ?? (sample ? source.packQty : 0),
      documents: files,
      products: analysis
        ? analysisProducts(analysis, [])
        : sample
          ? source.products.map((p) => ({ ...p, reviewed: false }))
          : [],
      materials: [],
      operations: [],
      version: 1,
    };
    add(inquiry);
    navigate({
      to: "/inquiries/$id",
      params: { id: inquiry.id },
      search: analysis ? { tab: "products" } : {},
    });
  }
  return (
    <Shell title="New Costing">
      <Heading
        title="Create a new costing"
        description={`Enter the costing details, then upload and analyse the tech pack. Costing ID: ${fsb}`}
      />
      <div className="workflow-strip">
        <span className="workflow-step" data-active={step === 1}>
          <span className="step-number">1</span>Costing details
        </span>
        <ArrowRight size={13} />
        <span className="workflow-step" data-active={step === 2}>
          <span className="step-number">2</span>Tech pack upload
        </span>
      </div>
      {user.role !== "Maker" ? (
        <div className="note warning">
          Inquiry creation is assigned to Maker accounts. A Maker account is required to continue.
        </div>
      ) : (
        <>
          <Panel
            title={step === 1 ? "Costing details" : "Upload tech packs"}
            subtitle={
              step === 1
                ? "Enter the customer and style"
                : "Customer documents and supporting files"
            }
            action={step === 2 ? (
              <Button variant="outline" size="sm" onClick={useSample}>
                <Sparkles />
                Use reference sample
              </Button>
            ) : undefined}
          >
            <div className="panel-body">
              {step === 1 ? (
                <form
                  id="new-inquiry"
                  onSubmit={(e) => {
                    e.preventDefault();
                    setStep(2);
                  }}
                >
                  <div className="form-grid">
                    <label className="field">
                      Customer Name *
                      <select required value={customer} onChange={(e) => setCustomer(e.target.value)}>
                        {user.customers.map((c) => <option key={c}>{c}</option>)}
                      </select>
                    </label>
                    <label className="field">
                      Style *
                      <input required value={style} onChange={(e) => setStyle(e.target.value)} />
                    </label>
                    {/* Additional costing fields remain hidden until tech pack analysis. */}
                  </div>
                </form>
              ) : (
                <>
                  <TechPackInfo />
                  <div
                    className="upload-zone"
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      acceptFiles(e.dataTransfer.files);
                    }}
                  >
                    <UploadCloud size={35} />
                    <h3>Drop your tech packs here</h3>
                    <p>PDF, images, Word, Excel, CSV, TXT or ZIP</p>
                    <Button asChild variant="outline">
                      <label className="cursor-pointer">
                        <Plus size={15} />
                        Browse files
                        <input
                          className="hidden"
                          type="file"
                          multiple
                          onChange={(e) => acceptFiles(e.target.files)}
                        />
                      </label>
                    </Button>
                  </div>
                  {files.map((f, index) => (
                    <div className="file-row" key={f.name + index}>
                      <FileText size={19} className="text-primary" />
                      <span className="file-info">{f.name}</span>
                      <span className="badge approved">Uploaded</span>
                      <Button asChild variant="ghost" size="sm">
                        <a href={f.url} target="_blank" rel="noreferrer">
                          Preview
                        </a>
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Remove ${f.name}`}
                        onClick={() => setFiles((a) => a.filter((_, i) => i !== index))}
                      >
                        <X size={14} />
                      </Button>
                    </div>
                  ))}
                  {apiError ? (
                    <div className="note warning mt-5">
                      {apiError} You can retry, or continue and enter the details manually.
                    </div>
                  ) : null}
                </>
              )}
            </div>
          </Panel>
          <div className="actions justify-between mt-5">
            <Button
              variant="outline"
              onClick={() => (step === 2 ? setStep(1) : navigate({ to: "/inquiries" }))}
              disabled={processing}
            >
              <ArrowLeft />
              {step === 2 ? "Back" : "Cancel"}
            </Button>
            <div className="actions">
              <Button size="sm" variant="outline" disabled={processing} onClick={() => save(true)}>
                <Save />
                Save draft
              </Button>
              {step === 1 ? (
                <Button type="submit" form="new-inquiry">
                  Next: upload tech pack
                  <ArrowRight />
                </Button>
              ) : (
                <>
                  {(apiError || sample || analysis) && (
                    <Button onClick={() => save(false)} disabled={processing}>
                      Create costing
                      <ArrowRight />
                    </Button>
                  )}
                  {!sample && !analysis && (
                    <Button onClick={analyse} disabled={processing || !files.length}>
                      {processing ? <Loader2 className="animate-spin" /> : <Sparkles />}
                      {processing
                        ? "Analysing…"
                        : apiError
                          ? "Retry analysis"
                          : "Analyse tech pack"}
                    </Button>
                  )}
                </>
              )}
            </div>
          </div>
        </>
      )}
    </Shell>
  );
}
