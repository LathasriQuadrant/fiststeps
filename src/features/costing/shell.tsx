import { useState, type ReactNode } from "react";
import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import {
  LayoutDashboard,
  ClipboardList,
  Plus,
  ScanLine,
  Layers,
  Boxes,
  Calculator,
  GitBranch,
  ChartNoAxesCombined,
  ClipboardCheck,
  FileChartColumn,
  Settings,
  ChevronDown,
  ChevronRight,
  Search,
  Bell,
  LogOut,
  Menu,
  PanelLeftClose,
  Info,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import logo from "@/assets/logo.png.asset.json";
import { useDemo } from "./store";
import { Login } from "./login";
import type { Role } from "./model";
export function Shell({ title, children }: { title: string; children: ReactNode }) {
  const { user, signedIn, switchRole, signOut, inquiries } = useDemo();
  const [open, setOpen] = useState(false);
  const [costOpen, setCostOpen] = useState(false);
  const [notice, setNotice] = useState(false);
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const path = useRouterState({ select: (s) => s.location.pathname });
  if (!signedIn) return <Login />;
  const pending = inquiries.filter(
    (i) => i.status === "Submitted" || i.status === "Under Review",
  ).length;
  return (
    <div className="app-shell">
      <aside className={`sidebar ${open ? "open" : ""}`}>
        <Link to="/" className="brand">
          <img src={logo.url} alt="First Steps Babywear" />
          <span className="brand-caption">
            INTELLIGENT
            <br />
            COSTING
          </span>
        </Link>
        <nav>
          <div className="nav-section">Workspace</div>
          {/* Hidden from the UI for now: only tech pack analysis is needed.
          <Link to="/" activeOptions={{ exact: true }} className="nav-item">
            <LayoutDashboard />
            Dashboard
          </Link>
          */}
          <Link to="/inquiries" className="nav-item">
            <ClipboardList />
            Inquiries
          </Link>
          {user.role === "Maker" && (
            <Link to="/new-costing" className="nav-item">
              <Plus />
              New Costing
            </Link>
          )}
          {/* Hidden from the UI: the Tech pack tab inside an inquiry shows the same
              screen. Keep the route at /analysis for old links.
          <Link to="/analysis" className="nav-item">
            <ScanLine />
            Tech Pack Analysis
          </Link>
          */}
          {/* Hidden from the UI for now: only tech pack analysis is needed.
          <div className="nav-section">Costing & masters</div>
          <Link to="/blocks" className="nav-item">
            <Layers />
            Block Master
          </Link>
          <Link to="/bom" className="nav-item">
            <Boxes />
            BOM & Operations
          </Link>
          <Button
            variant="ghost"
            className="nav-item w-full justify-start"
            onClick={() => setCostOpen(!costOpen)}
          >
            <Calculator />
            Costing Workspace
            <ChevronDown className="ml-auto" />
          </Button>
          {costOpen && (
            <>
              <Link to="/fabric" className="nav-item nav-sub">
                Fabric Costing
              </Link>
              <Link to="/cmt" className="nav-item nav-sub">
                CMT Costing
              </Link>
              <Link to="/trims" className="nav-item nav-sub">
                Trims & Accessories
              </Link>
            </>
          )}
          <Link to="/costing" className="nav-item nav-sub">
            Complete Costing
          </Link>
          <Link to="/variants" className="nav-item">
            <GitBranch />
            Style Variants
          </Link>
          <Link to="/comparison" className="nav-item">
            <ChartNoAxesCombined />
            Cost Comparison
          </Link>
          */}
          {/* Hidden from the UI for now: only tech pack analysis is needed.
          <div className="nav-section">Review & insights</div>
          <Link to="/approvals" className="nav-item">
            <ClipboardCheck />
            Approval Queue<span className="nav-count">{pending}</span>
          </Link>
          <Link to="/reports" className="nav-item">
            <FileChartColumn />
            Reports
          </Link>
          {user.role === "Admin" && (
            <Link to="/administration" className="nav-item">
              <Settings />
              Administration
            </Link>
          )}
          */}
        </nav>
        <div className="sidebar-bottom">
          <span className="demo-tag">Demo workspace</span>
          <p>First Steps Babywear Pvt. Ltd.</p>
        </div>
      </aside>
      <main className="app-main">
        <header className="topbar">
          <div className="breadcrumb">
            <Button
              variant="ghost"
              size="icon"
              className="mobile-menu"
              aria-label="Toggle navigation"
              onClick={() => setOpen(!open)}
            >
              {open ? <PanelLeftClose size={17} /> : <Menu size={17} />}
            </Button>
            <span>Workspace</span>
            <ChevronRight size={12} />
            <strong>{title}</strong>
          </div>
          <div className="topbar-right">
            <form
              className="topbar-search"
              onSubmit={(e) => {
                e.preventDefault();
                navigate({ to: "/inquiries", search: { q: query } });
              }}
            >
              <Search size={15} />
              <input
                aria-label="Search workspace"
                placeholder="Search inquiries, styles..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </form>
            <Button
              className="notifications"
              variant="ghost"
              size="icon"
              aria-label="Notifications"
              onClick={() => setNotice(true)}
            >
              <Bell size={16} />
            </Button>
            <select
              aria-label="Demo role"
              value={user.role}
              onChange={(e) => {
                switchRole(e.target.value as Role);
                if (path === "/administration") navigate({ to: "/" });
              }}
            >
              {(["Maker", "Checker", "Admin"] as Role[]).map((r) => (
                <option key={r}>{r}</option>
              ))}
            </select>
            <div className="user-avatar">
              {user.name
                .split(" ")
                .map((n) => n[0])
                .join("")}
            </div>
            <div className="user-meta">
              {user.name}
              <small>{user.role} · Costing team</small>
            </div>
            <Button
              variant="ghost"
              size="icon"
              title="Sign out"
              aria-label="Sign out"
              onClick={signOut}
            >
              <LogOut size={15} />
            </Button>
          </div>
        </header>
        <div className="page-content">
          {children}
          <footer className="page-footer">
            <span>© 2026 First Steps Babywear Pvt. Ltd.</span>
            <span>Demo data · AI-assisted, human-reviewed</span>
          </footer>
        </div>
      </main>
      <Dialog open={notice} onOpenChange={setNotice}>
        <DialogContent>
          <DialogTitle>Workspace notifications</DialogTitle>
          <DialogDescription>{pending} costings are awaiting checker review.</DialogDescription>
          <div className="note">
            <Info size={16} />
            CARTERS 1X528810: review fabric composition for BS-2 before confirming.
          </div>
          <Button asChild>
            <Link to="/approvals" onClick={() => setNotice(false)}>
              View approval queue
            </Link>
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}
export function Heading({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children?: ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      <div className="actions">{children}</div>
    </div>
  );
}
export function Badge({ status }: { status: string }) {
  return <span className={`badge ${status.toLowerCase().replaceAll(" ", "-")}`}>{status}</span>;
}
export function Panel({
  title,
  subtitle,
  action,
  className,
  children,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={`panel ${className ?? ""}`}>
      <div className="panel-heading">
        <div>
          <h2>{title}</h2>
          {subtitle && <p>{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}
