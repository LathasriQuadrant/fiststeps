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
import { Shell, Heading, Panel } from "./shell";
import { samples, type Inquiry } from "./model";
import { analyzeTechPack, type TechPackAnalysis } from "./techpack-api";
import { analysisProducts, matchCustomer, nextFsbNumber } from "./product-analysis";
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
  const [reference, setReference] = useState("");
  const [department, setDepartment] = useState("Baby Essentials");
  const [sampleSize, setSampleSize] = useState("0–3M");
  const [gender, setGender] = useState("Unisex");
  const [category, setCategory] = useState("Bodysuit");
  const [customer, setCustomer] = useState(user.customers[0] ?? "CARTERS");
  const [style, setStyle] = useState("");
  const [description, setDescription] = useState("");
  const [season, setSeason] = useState("SU27");
  const [phase, setPhase] = useState("Development");
  const [due, setDue] = useState("2026-12-15");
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
      if (matched) setCustomer(matched);
      if (pack.style_number) setStyle(pack.style_number);
      if (pack.description) setDescription(pack.description);
      if (pack.season) setSeason(pack.season);
      if (pack.phase) setPhase(pack.phase);
      setAnalysis({ response, packEdits: {}, productEdits: {} });
      toast.success(`${response.product_identifications.length} products identified`);
      setStep(2);
    } catch (e) {
      setApiError(e instanceof Error ? e.message : "Analysis failed");
      toast.error("Tech pack analysis failed");
    } finally {
      setProcessing(false);
    }
  }
  function save(draft: boolean) {
    if (!style || !description) {
      toast.error("Style number and description are required.");
      setStep(2);
      return;
    }
    const source = samples[customer as keyof typeof samples] ?? Object.values(samples)[0];
    if (!source) return;
    const pack = analysis?.response.pack_configuration;
    const inquiry: Inquiry = {
      ...structuredClone(source),
      id: `INQ-2026-${Date.now().toString().slice(-6)}`,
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
      pack: pack?.pack_type ?? source.pack,
      packQty: pack?.pack_quantity ?? source.packQty,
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
    navigate({ to: "/inquiries/$id", params: { id: inquiry.id } });
  }
  return (
    <Shell title="New Costing">
      <Heading
        title="Create a new costing"
        description={`Upload the tech pack first; costing details are read from it. Costing no. ${fsb}`}
      />
      <div className="workflow-strip">
        <span className="workflow-step" data-active={step === 1}>
          <span className="step-number">1</span>Tech pack upload
        </span>
        <ArrowRight size={13} />
        <span className="workflow-step" data-active={step === 2}>
          <span className="step-number">2</span>Costing details
        </span>
        <ArrowRight size={13} />
        <span className="workflow-step">
          <span className="step-number">3</span>Analysis & review
        </span>
      </div>
      {user.role !== "Maker" ? (
        <div className="note warning">
          Inquiry creation is assigned to Maker accounts. Switch to Maker to continue.
        </div>
      ) : (
        <>
          <Panel
            title={step === 2 ? "Costing details" : "Upload tech packs"}
            subtitle={
              step === 2
                ? analysis
                  ? "Filled from the tech pack analysis; correct anything that is wrong"
                  : "Enter the customer, season and product details"
                : "Customer documents and supporting files"
            }
            action={
              <Button variant="outline" size="sm" onClick={useSample}>
                <Sparkles />
                Use reference sample
              </Button>
            }
          >
            <div className="panel-body">
              {step === 2 ? (
                <form
                  id="new-inquiry"
                  onSubmit={(e) => {
                    e.preventDefault();
                    save(false);
                  }}
                >
                  <div className="form-grid">
                    <label className="field">
                      FSB costing number
                      <input value={fsb} readOnly aria-label="FSB costing number" />
                    </label>
                    <label className="field">
                      Customer *
                      <select value={customer} onChange={(e) => setCustomer(e.target.value)}>
                        {user.customers.map((c) => (
                          <option key={c}>{c}</option>
                        ))}
                      </select>
                    </label>
                    <label className="field">
                      Style number *
                      <input
                        required
                        value={style}
                        onChange={(e) => setStyle(e.target.value)}
                        placeholder="e.g. 1X528810"
                      />
                    </label>
                    <label className="field">
                      Style description *
                      <input
                        required
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                      />
                    </label>
                    <label className="field">
                      Season
                      <select value={season} onChange={(e) => setSeason(e.target.value)}>
                        {!["SU27", "AW26", "4 / 2026"].includes(season) && (
                          <option>{season}</option>
                        )}
                        <option>SU27</option>
                        <option>AW26</option>
                        <option>4 / 2026</option>
                      </select>
                    </label>
                    <label className="field">
                      Phase
                      <input value={phase} onChange={(e) => setPhase(e.target.value)} />
                    </label>
                    <label className="field">
                      Customer reference
                      <input
                        placeholder="Customer reference"
                        value={reference}
                        onChange={(e) => setReference(e.target.value)}
                      />
                    </label>
                    <label className="field">
                      Department
                      <select value={department} onChange={(e) => setDepartment(e.target.value)}>
                        <option>Baby Essentials</option>
                        <option>Baby US</option>
                        <option>12 Baby / 6564</option>
                      </select>
                    </label>
                    <label className="field">
                      Product category
                      <select value={category} onChange={(e) => setCategory(e.target.value)}>
                        <option>Bodysuit</option>
                        <option>Romper</option>
                        <option>Sleepsuit</option>
                      </select>
                    </label>
                    <label className="field">
                      Sample size
                      <select value={sampleSize} onChange={(e) => setSampleSize(e.target.value)}>
                        <option>0–3M</option>
                        <option>3–6M</option>
                        <option>56</option>
                      </select>
                    </label>
                    <label className="field">
                      Gender
                      <select value={gender} onChange={(e) => setGender(e.target.value)}>
                        <option>Unisex</option>
                        <option>Boys</option>
                        <option>Girls</option>
                      </select>
                    </label>
                    <label className="field">
                      Target delivery date
                      <input
                        type="date"
                        required
                        value={due}
                        onChange={(e) => setDue(e.target.value)}
                      />
                    </label>
                    <label className="field">
                      Maker
                      <input value={user.name} readOnly />
                    </label>
                  </div>
                </form>
              ) : (
                <>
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
                  ) : (
                    <div className="note mt-5">
                      Analyse the tech pack to fill in the costing details and products. Anything
                      the analysis misses can be entered or added afterwards.
                    </div>
                  )}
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
              <Button variant="outline" onClick={() => save(true)}>
                <Save />
                Save draft
              </Button>
              {step === 2 ? (
                <Button type="submit" form="new-inquiry">
                  Create costing
                  <ArrowRight />
                </Button>
              ) : (
                <>
                  {(apiError || sample) && (
                    <Button variant="outline" onClick={() => setStep(2)} disabled={processing}>
                      {sample ? "Continue" : "Enter manually"}
                      <ArrowRight />
                    </Button>
                  )}
                  {!sample && (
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
