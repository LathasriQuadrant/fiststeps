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
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useDemo } from "./store";
import { Shell, Heading, Panel } from "./shell";
import { samples, type Inquiry } from "./model";
export function NewInquiry() {
  const { user, add } = useDemo();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [reference, setReference] = useState("");
  const [department, setDepartment] = useState("Baby Essentials");
  const [sampleSize, setSampleSize] = useState("0–3M");
  const [gender, setGender] = useState("Unisex");
  const [category, setCategory] = useState("Bodysuit");
  const [customer, setCustomer] = useState("CARTERS");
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
  }
  function save(draft: boolean) {
    if (!style || !description) {
      toast.error("Style number and description are required.");
      setStep(1);
      return;
    }
    if (!draft && !files.length) {
      toast.error("Add a tech pack before continuing.");
      return;
    }
    const source = samples[customer as keyof typeof samples];
    if (!source) return;
    const inquiry: Inquiry = {
      ...structuredClone(source),
      id: `INQ-2026-${Date.now().toString().slice(-6)}`,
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
      analyzed: false,
      documents: files,
      products: sample ? source.products.map((p) => ({ ...p, reviewed: false })) : [],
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
        title="Create a new inquiry"
        description="Start with your customer and style information."
      />
      <div className="workflow-strip">
        <span className="workflow-step" data-active={step === 1}>
          <span className="step-number">1</span>Inquiry information
        </span>
        <ArrowRight size={13} />
        <span className="workflow-step" data-active={step === 2}>
          <span className="step-number">2</span>Tech pack upload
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
            title={step === 1 ? "Inquiry information" : "Upload tech packs"}
            subtitle={
              step === 1
                ? "Customer, season and product details"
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
                  <div className="note mt-5">
                    Analysis is simulated using the supplied reference dataset. Unrecognized
                    documents require manual product entry.
                  </div>
                </>
              )}
            </div>
          </Panel>
          <div className="actions justify-between mt-5">
            <Button
              variant="outline"
              onClick={() => (step === 2 ? setStep(1) : navigate({ to: "/inquiries" }))}
            >
              <ArrowLeft />
              {step === 2 ? "Back" : "Cancel"}
            </Button>
            <div className="actions">
              <Button variant="outline" onClick={() => save(true)}>
                <Save />
                Save draft
              </Button>
              {step === 1 ? (
                <Button type="submit" form="new-inquiry">
                  Continue
                  <ArrowRight />
                </Button>
              ) : (
                <Button onClick={() => save(false)}>
                  <Sparkles />
                  Analyse tech pack
                </Button>
              )}
            </div>
          </div>
        </>
      )}
    </Shell>
  );
}
