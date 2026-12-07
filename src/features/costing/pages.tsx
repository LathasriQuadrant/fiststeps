import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  Plus,
  Download,
  Search,
  Layers,
  FileChartColumn,
  ArrowUpRight,
  PenLine,
  Check,
  Users,
  ShieldCheck,
  SlidersHorizontal,
  Clock,
  GitBranch,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Shell, Heading, Panel, Badge } from "./shell";
import { useDemo } from "./store";
import { blocks, calculate, money, type User, type Role, type Rates } from "./model";
import { InquiryTable } from "./inquiry-table";
import { exportCost } from "./export";
export function Inquiries({ query = "" }: { query?: string }) {
  const { inquiries, user } = useDemo();
  return (
    <Shell title="Inquiries">
      <Heading
        title="Inquiries"
        description="Manage customer inquiries from tech pack to approved costing."
      >
        {user.role === "Maker" && (
          <Button asChild size="sm">
            <Link to="/new-costing">
              <Plus />
              New inquiry
            </Link>
          </Button>
        )}
      </Heading>
      <Panel
        title="All inquiries"
        subtitle={`${inquiries.filter((i) => user.customers.includes(i.customer)).length} inquiries · assigned customer access`}
      >
        <InquiryTable rows={inquiries} initialSearch={query} />
      </Panel>
    </Shell>
  );
}
export function Approvals() {
  const { inquiries, user, rates } = useDemo();
  const [filter, setFilter] = useState("Pending");
  const rows = inquiries.filter(
    (i) =>
      user.customers.includes(i.customer) &&
      (filter === "Pending"
        ? ["Submitted", "Under Review"].includes(i.status)
        : i.status === filter),
  );
  return (
    <Shell title="Approval Queue">
      <Heading
        title="Approval queue"
        description="Review submissions, verify costing inputs, and record a decision."
      >
        <select
          className="filter-select"
          aria-label="Approval filter"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option>Pending</option>
          <option>Approved</option>
          <option>Returned</option>
        </select>
      </Heading>
      {user.role !== "Checker" && (
        <div className="note">
          Only Checker accounts can approve or return submissions. All decisions are recorded in
          inquiry history.
        </div>
      )}
      <Panel title={`${filter} costings`}>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Inquiry ID</th>
                <th>Customer</th>
                <th>Style</th>
                <th>Maker</th>
                <th>Submitted</th>
                <th>Cost / pack</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((i) => (
                <tr key={i.id}>
                  <td className="record-link">{i.id}</td>
                  <td>{i.customer}</td>
                  <td>
                    <div className="style-cell">
                      <img src={i.image} alt="" />
                      <span>
                        <strong>{i.description}</strong>
                        <small>{i.style}</small>
                      </span>
                    </div>
                  </td>
                  <td>{i.maker}</td>
                  <td>07 Dec 2026</td>
                  <td>{money(calculate(i, rates).total)}</td>
                  <td>
                    <Badge status={i.status} />
                  </td>
                  <td>
                    <Button asChild variant="outline" size="sm">
                      <Link to="/inquiries/$id" params={{ id: i.id }}>
                        Review
                        <ArrowUpRight />
                      </Link>
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!rows.length && <div className="empty-state">No costings in this queue.</div>}
        </div>
      </Panel>
    </Shell>
  );
}
export function BlockMaster() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All categories");
  const [details, setDetails] = useState<string | null>(null);
  const block = blocks.find((b) => b.id === details);
  return (
    <Shell title="Block Master">
      <Heading
        title="Block master"
        description="Standard garment blocks, fabric components and operation templates."
      >
        <span className="badge approved">{blocks.length} active blocks</span>
      </Heading>
      <Panel title="Garment blocks">
        <div className="table-tools">
          <label className="search-field">
            <Search size={14} />
            <input
              aria-label="Search block master"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search block number or name..."
            />
          </label>
          <select
            className="filter-select"
            aria-label="Block category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option>All categories</option>
            {["Bodysuit", "Sleepsuit", "Romper", "Legging", "Hat"].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Block number</th>
                <th>Block name</th>
                <th>Category</th>
                <th>Construction</th>
                <th>Consumption</th>
                <th>BOM status</th>
                <th>Updated</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {blocks
                .filter(
                  (b) =>
                    (category === "All categories" || b.category === category) &&
                    `${b.id} ${b.name}`.toLowerCase().includes(search.toLowerCase()),
                )
                .map((b) => (
                  <tr key={b.id}>
                    <td className="record-link">{b.id}</td>
                    <td>{b.name}</td>
                    <td>{b.category}</td>
                    <td>{b.construction}</td>
                    <td>{b.consumption} kg</td>
                    <td>
                      <Badge status="Ready" />
                    </td>
                    <td>04 Dec 2026</td>
                    <td>
                      <Button size="sm" variant="outline" onClick={() => setDetails(b.id)}>
                        View details
                      </Button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </Panel>
      <Dialog open={!!details} onOpenChange={(v) => !v && setDetails(null)}>
        <DialogContent>
          <DialogTitle>{block?.id}</DialogTitle>
          <DialogDescription>{block?.name}</DialogDescription>
          {block && (
            <>
              <div className="summary-line">
                <span>Construction</span>
                <strong>{block.construction}</strong>
              </div>
              <div className="summary-line">
                <span>Opening</span>
                <strong>{block.opening}</strong>
              </div>
              <div className="summary-line">
                <span>Consumption</span>
                <strong>{block.consumption} kg</strong>
              </div>
              <div className="summary-line">
                <span>Standard time</span>
                <strong>{block.time} minutes</strong>
              </div>
              <div className="note">
                Body, sleeve and neck-binding components · 19 standard operations.
              </div>
              <Button asChild>
                <Link to="/bom">Open BOM & operations</Link>
              </Button>
            </>
          )}
        </DialogContent>
      </Dialog>
    </Shell>
  );
}
export function Comparison({ variants = false }: { variants?: boolean }) {
  const { inquiries, user, rates } = useDemo();
  const [customer, setCustomer] = useState("All customers");
  const [season, setSeason] = useState("All seasons");
  const allowed = inquiries.filter(
    (i) =>
      user.customers.includes(i.customer) &&
      (customer === "All customers" || i.customer === customer) &&
      (season === "All seasons" || i.season === season),
  );
  const [left, setLeft] = useState(inquiries[0]?.id ?? "");
  const [right, setRight] = useState(inquiries[1]?.id ?? "");
  const l = allowed.find((i) => i.id === left) ?? allowed[0];
  const r = allowed.find((i) => i.id === right) ?? allowed[1] ?? allowed[0];
  const lc = l ? calculate(l, rates) : null;
  const rc = r ? calculate(r, rates) : null;
  return (
    <Shell title={variants ? "Style Variants" : "Cost Comparison"}>
      <Heading
        title={variants ? "Style variants" : "Cost comparison"}
        description={
          variants
            ? "Clone a style, change costing inputs, and retain the original history."
            : "Detailed comparison across products, styles and assigned customers."
        }
      />
      <div className="note">
        Demonstration cost data · comparisons are limited to your assigned customers.
      </div>
      <div className="actions mb-5">
        <select
          aria-label="Comparison customer"
          className="filter-select"
          value={customer}
          onChange={(e) => setCustomer(e.target.value)}
        >
          <option>All customers</option>
          {user.customers.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <select
          aria-label="Comparison season"
          className="filter-select"
          value={season}
          onChange={(e) => setSeason(e.target.value)}
        >
          <option>All seasons</option>
          <option>SU27</option>
          <option>AW26</option>
          <option>4 / 2026</option>
        </select>
      </div>
      {variants && (
        <div className="product-grid mb-6">
          {inquiries
            .filter((i) => i.parent && user.customers.includes(i.customer))
            .map((i) => (
              <article className="product-card" key={i.id}>
                <div className="product-image">
                  <img src={i.image} alt={i.description} />
                </div>
                <div className="product-card-body">
                  <h3>{i.style}</h3>
                  <p>
                    Version {i.version} · {i.customer}
                  </p>
                  <div className="product-meta">
                    <strong>{money(calculate(i, rates).total)}</strong>
                    <Button asChild size="sm" variant="outline">
                      <Link to="/inquiries/$id" params={{ id: i.id }}>
                        Edit variant
                        <PenLine />
                      </Link>
                    </Button>
                  </div>
                </div>
              </article>
            ))}
          {!inquiries.some((i) => i.parent) && (
            <div className="note">
              No variants yet. Open Complete Costing and select Clone style to create one.
            </div>
          )}
        </div>
      )}
      <div className="summary-grid grid-cols-2 mb-5">
        {[
          { label: "Original / style A", value: left, set: setLeft, i: l },
          { label: "Variant / style B", value: right, set: setRight, i: r },
        ].map((s) => (
          <Panel key={s.label} title={s.label}>
            <div className="panel-body">
              <select
                aria-label={s.label}
                className="filter-select max-w-full w-full"
                value={s.i?.id ?? ""}
                onChange={(e) => s.set(e.target.value)}
              >
                {allowed.map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.customer} · {i.style}
                  </option>
                ))}
              </select>
              {s.i && (
                <div className="style-cell mt-5">
                  <img className="h-20 w-16" src={s.i.image} alt={s.i.description} />
                  <span>
                    <strong>{s.i.description}</strong>
                    <small>
                      {s.i.pack} · {s.i.season}
                    </small>
                    <small>{s.i.products.map((p) => p.block).join(", ")}</small>
                  </span>
                </div>
              )}
            </div>
          </Panel>
        ))}
      </div>
      <Panel title="Component-wise comparison" subtitle="All costs per pack · INR">
        <div className="table-scroll">
          <table className="comparison-table">
            <thead>
              <tr>
                <th>Cost component</th>
                <th>Style A</th>
                <th>Style B</th>
                <th>Difference</th>
                <th>Difference %</th>
              </tr>
            </thead>
            <tbody>
              {lc &&
                rc &&
                (
                  [
                    "fabric",
                    "cmt",
                    "trims",
                    "printing",
                    "embroidery",
                    "outsourcing",
                    "overhead",
                    "profit",
                    "total",
                  ] as const
                ).map((key) => (
                  <tr key={key}>
                    <td className={key === "total" ? "font-semibold" : ""}>
                      {key === "cmt" ? "CMT" : key.charAt(0).toUpperCase() + key.slice(1)}
                    </td>
                    <td>{money(lc[key])}</td>
                    <td>{money(rc[key])}</td>
                    <td>{money(rc[key] - lc[key])}</td>
                    <td>
                      {lc[key] ? (((rc[key] - lc[key]) / lc[key]) * 100).toFixed(1) + "%" : "—"}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </Panel>
      {variants && l && (
        <div className="actions mt-5">
          <Button asChild>
            <Link to="/inquiries/$id" params={{ id: l.id }}>
              <GitBranch />
              Open original to clone
            </Link>
          </Button>
        </div>
      )}
    </Shell>
  );
}
export function Reports() {
  const { inquiries, user, rates, log } = useDemo();
  const [customer, setCustomer] = useState("All customers");
  const [season, setSeason] = useState("All seasons");
  const [from, setFrom] = useState("2026-12-01");
  const [to, setTo] = useState("2026-12-31");
  const [selected, setSelected] = useState("Inquiry Summary");
  const rows = inquiries.filter(
    (i) =>
      user.customers.includes(i.customer) &&
      (customer === "All customers" || i.customer === customer) &&
      (season === "All seasons" || i.season === season) &&
      i.date >= from &&
      i.date <= to,
  );
  async function download(format: "Excel" | "PDF") {
    const inquiry = rows[0];
    if (!inquiry) {
      toast.error("No records match these filters");
      return;
    }
    if (format === "Excel") {
      const XLSX = await import("xlsx");
      const sheet = XLSX.utils.json_to_sheet(
        rows.map((i) => ({
          Report: selected,
          Inquiry: i.id,
          Customer: i.customer,
          Style: i.style,
          Season: i.season,
          Status: i.status,
          "Cost INR": Number(calculate(i, rates).total.toFixed(2)),
        })),
      );
      sheet["!cols"] = [
        { wch: 28 },
        { wch: 22 },
        { wch: 15 },
        { wch: 50 },
        { wch: 12 },
        { wch: 18 },
        { wch: 15 },
      ];
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, sheet, "Report");
      XLSX.writeFile(wb, `${selected.replaceAll(" ", "-")}.xlsx`);
    } else {
      const { jsPDF } = await import("jspdf");
      const pdf = new jsPDF({ orientation: "landscape" });
      pdf.setFontSize(16);
      pdf.text(`FIRST STEPS | ${selected}`, 15, 20);
      pdf.setFontSize(10);
      pdf.text("Demonstration report · INR · " + from + " to " + to, 15, 30);
      rows.forEach((i, index) =>
        pdf.text(
          `${i.id} | ${i.customer} | ${i.description} | ${i.status} | INR ${calculate(i, rates).total.toFixed(2)}`,
          15,
          45 + index * 12,
        ),
      );
      pdf.save(`${selected.replaceAll(" ", "-")}.pdf`);
    }
    log("Report exported", selected, "", format);
    toast.success(`${format} report downloaded`);
  }
  const reports = [
    "Inquiry Summary",
    "Costing Status",
    "Customer-wise Costing",
    "Style-wise Cost Comparison",
    "Fabric Cost Analysis",
    "CMT Analysis",
    "Approved vs Pending Costings",
  ];
  return (
    <Shell title="Reports">
      <Heading
        title="Reports & insights"
        description="Customer, inquiry and costing insights for your workspace."
      >
        <Button variant="outline" size="sm" onClick={() => download("Excel")}>
          <Download />
          Excel
        </Button>
        <Button size="sm" onClick={() => download("PDF")}>
          <Download />
          PDF
        </Button>
      </Heading>
      <div className="actions mb-6">
        <label className="field">
          From
          <input
            aria-label="Report start date"
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
          />
        </label>
        <label className="field">
          To
          <input
            aria-label="Report end date"
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
          />
        </label>
        <label className="field">
          Customer
          <select value={customer} onChange={(e) => setCustomer(e.target.value)}>
            <option>All customers</option>
            {user.customers.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label className="field">
          Season
          <select value={season} onChange={(e) => setSeason(e.target.value)}>
            <option>All seasons</option>
            <option>SU27</option>
            <option>AW26</option>
            <option>4 / 2026</option>
          </select>
        </label>
      </div>
      <div className="tabs-row">
        {reports.map((r) => (
          <Button
            key={r}
            variant="ghost"
            className="tab-item"
            data-active={r === selected}
            onClick={() => setSelected(r)}
          >
            {r}
          </Button>
        ))}
      </div>
      <Panel title={selected} subtitle={`${rows.length} matching records`}>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Inquiry</th>
                <th>Customer</th>
                <th>Style</th>
                <th>Status</th>
                <th>Fabric</th>
                <th>CMT</th>
                <th>Final cost</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((i) => {
                const c = calculate(i, rates);
                return (
                  <tr key={i.id}>
                    <td>{i.id}</td>
                    <td>{i.customer}</td>
                    <td>{i.description}</td>
                    <td>
                      <Badge status={i.status} />
                    </td>
                    <td>{money(c.fabric)}</td>
                    <td>{money(c.cmt)}</td>
                    <td>{money(c.total)}</td>
                    <td>
                      <Button asChild size="icon" variant="ghost">
                        <Link
                          to="/inquiries/$id"
                          params={{ id: i.id }}
                          aria-label={`Open report inquiry ${i.id}`}
                        >
                          <ArrowUpRight />
                        </Link>
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {!rows.length && (
            <div className="empty-state">No report records match these filters.</div>
          )}
        </div>
      </Panel>
      <div className="note mt-5">
        Customer report and cost-sheet formats are demonstration templates pending client approval.
      </div>
    </Shell>
  );
}
export function Administration() {
  const { user, users, setUsers, rates, setRates, audit, log } = useDemo();
  const [tab, setTab] = useState("Users & roles");
  const [edit, setEdit] = useState<User | null>(null);
  const [rateDraft, setRateDraft] = useState<Rates>(rates);
  const [search, setSearch] = useState("");
  const tabs = ["Users & roles", "Customer access", "Costing configuration", "Audit history"];
  function saveUser() {
    if (!edit?.name.trim() || !edit.email.includes("@")) {
      toast.error("A name and valid email are required.");
      return;
    }
    const exists = users.some((u) => u.email === edit.email);
    setUsers(exists ? users.map((u) => (u.email === edit.email ? edit : u)) : [...users, edit]);
    log("User permissions updated", edit.email, "", JSON.stringify(edit));
    setEdit(null);
    toast.success("User saved");
  }
  return (
    <Shell title="Administration">
      <Heading
        title="Administration"
        description="Manage users, customer access, master rates and audit records."
      />
      {user.role !== "Admin" ? (
        <div className="note warning">Administration is restricted to Admin accounts.</div>
      ) : (
        <>
          <div className="tabs-row">
            {tabs.map((t) => (
              <Button
                key={t}
                variant="ghost"
                className="tab-item"
                data-active={tab === t}
                onClick={() => setTab(t)}
              >
                {t}
              </Button>
            ))}
          </div>
          {tab === "Users & roles" && (
            <Panel
              title="Workspace users"
              action={
                <Button
                  size="sm"
                  onClick={() =>
                    setEdit({ name: "", email: "", role: "Maker", active: true, customers: [] })
                  }
                >
                  <Plus />
                  Add user
                </Button>
              }
            >
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>User</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Customer access</th>
                      <th>Status</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u.email}>
                        <td>{u.name}</td>
                        <td>{u.email}</td>
                        <td>{u.role}</td>
                        <td>{u.customers.join(", ") || "None"}</td>
                        <td>
                          <Badge status={u.active ? "Active" : "Inactive"} />
                        </td>
                        <td>
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Edit ${u.name}`}
                            onClick={() => setEdit({ ...u })}
                          >
                            <PenLine />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Panel>
          )}
          {tab === "Customer access" && (
            <Panel
              title="User-to-customer access"
              subtitle="Changes apply to demo navigation and records."
            >
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>User</th>
                      <th>Role</th>
                      <th>CARTERS</th>
                      <th>GEORGE</th>
                      <th>H&M</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u.email}>
                        <td>{u.name}</td>
                        <td>{u.role}</td>
                        {["CARTERS", "GEORGE", "H&M"].map((c) => (
                          <td key={c}>
                            <input
                              type="checkbox"
                              aria-label={`${u.name} access to ${c}`}
                              checked={u.customers.includes(c)}
                              onChange={(e) => {
                                setUsers(
                                  users.map((v) =>
                                    v.email === u.email
                                      ? {
                                          ...v,
                                          customers: e.target.checked
                                            ? [...v.customers, c]
                                            : v.customers.filter((x) => x !== c),
                                        }
                                      : v,
                                  ),
                                );
                                log(
                                  "Customer access changed",
                                  u.email,
                                  "",
                                  c + " " + String(e.target.checked),
                                );
                                toast.success("Customer access updated");
                              }}
                            />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Panel>
          )}
          {tab === "Costing configuration" && (
            <Panel
              title="Demo costing master rates"
              subtitle="INR · configurable master data"
              action={
                <Button
                  size="sm"
                  onClick={() => {
                    setRates(rateDraft);
                    log(
                      "Master rates updated",
                      "Costing configuration",
                      JSON.stringify(rates),
                      JSON.stringify(rateDraft),
                    );
                    toast.success("Master rates saved");
                  }}
                >
                  <Check />
                  Save configuration
                </Button>
              }
            >
              <div className="panel-body form-grid">
                {Object.keys(rateDraft).map((k) => {
                  const key = k as keyof Rates;
                  return (
                    <label className="field" key={k}>
                      {(
                        {
                          fabric: "Base fabric / kg",
                          bleaching: "Bleaching / kg",
                          minute: "Standard minute cost",
                          overhead: "Default overhead %",
                          profit: "Default profit %",
                        } as Record<string, string>
                      )[k] ?? k + " dyeing / kg"}
                      <input
                        type="number"
                        min="0"
                        value={rateDraft[key]}
                        onChange={(e) =>
                          setRateDraft({ ...rateDraft, [key]: Math.max(0, Number(e.target.value)) })
                        }
                      />
                    </label>
                  );
                })}
              </div>
              <div className="panel-body pt-0">
                <div className="note">
                  Rate changes apply to treatment calculations. Newly selected blocks use the
                  updated fabric and operation rates. Existing saved inputs remain traceable.
                </div>
                <div className="scope-label">
                  ERP read-only SQL integration · Phase 2 readiness only
                </div>
              </div>
            </Panel>
          )}
          {tab === "Audit history" && (
            <Panel title="Audit history">
              <div className="table-tools">
                <label className="search-field">
                  <Search size={14} />
                  <input
                    aria-label="Search audit"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search user, record or action..."
                  />
                </label>
              </div>
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>Timestamp</th>
                      <th>User</th>
                      <th>Action</th>
                      <th>Record</th>
                      <th>Previous value</th>
                      <th>New value / reason</th>
                    </tr>
                  </thead>
                  <tbody>
                    {audit
                      .filter((a) =>
                        `${a.user} ${a.record} ${a.action}`
                          .toLowerCase()
                          .includes(search.toLowerCase()),
                      )
                      .map((a) => (
                        <tr key={a.id}>
                          <td>{new Date(a.time).toLocaleString("en-GB")}</td>
                          <td>{a.user}</td>
                          <td>{a.action}</td>
                          <td>{a.record}</td>
                          <td>
                            <span className="block max-w-56 truncate" title={a.previous}>
                              {a.previous || "—"}
                            </span>
                          </td>
                          <td>
                            <span className="block max-w-72 truncate" title={a.value}>
                              {a.value || "—"}
                            </span>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </Panel>
          )}
        </>
      )}
      <Dialog open={!!edit} onOpenChange={(v) => !v && setEdit(null)}>
        <DialogContent>
          <DialogTitle>Manage user</DialogTitle>
          <DialogDescription>Demo roles and customer access mapping.</DialogDescription>
          {edit && (
            <>
              <label className="field">
                Name
                <input
                  value={edit.name}
                  onChange={(e) => setEdit({ ...edit, name: e.target.value })}
                />
              </label>
              <label className="field">
                Email
                <input
                  type="email"
                  value={edit.email}
                  onChange={(e) => setEdit({ ...edit, email: e.target.value })}
                />
              </label>
              <label className="field">
                Role
                <select
                  value={edit.role}
                  onChange={(e) => setEdit({ ...edit, role: e.target.value as Role })}
                >
                  <option>Maker</option>
                  <option>Checker</option>
                  <option>Admin</option>
                </select>
              </label>
              <label className="text-xs">
                <input
                  type="checkbox"
                  checked={edit.active}
                  onChange={(e) => setEdit({ ...edit, active: e.target.checked })}
                />{" "}
                Active account
              </label>
              <div className="actions">
                {["CARTERS", "GEORGE", "H&M"].map((c) => (
                  <label className="text-xs" key={c}>
                    <input
                      type="checkbox"
                      checked={edit.customers.includes(c)}
                      onChange={(e) =>
                        setEdit({
                          ...edit,
                          customers: e.target.checked
                            ? [...edit.customers, c]
                            : edit.customers.filter((x) => x !== c),
                        })
                      }
                    />{" "}
                    {c}
                  </label>
                ))}
              </div>
              <Button onClick={saveUser}>Save user</Button>
            </>
          )}
        </DialogContent>
      </Dialog>
    </Shell>
  );
}
