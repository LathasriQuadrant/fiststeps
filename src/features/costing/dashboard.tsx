import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ClipboardList,
  Clock,
  ClipboardCheck,
  CheckCheck,
  Plus,
  ArrowUpRight,
  CalendarDays,
  Download,
  Check,
  ScanLine,
  ArrowRight,
  Users,
  Layers,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { Button } from "@/components/ui/button";
import { useDemo } from "./store";
import { Shell, Heading, Panel, Badge } from "./shell";
import { InquiryTable } from "./inquiry-table";
import { exportCost } from "./export";
import { blocks } from "./model";
const chartData = [
  { month: "Jul", approved: 8, pending: 4 },
  { month: "Aug", approved: 12, pending: 6 },
  { month: "Sep", approved: 10, pending: 4 },
  { month: "Oct", approved: 16, pending: 8 },
  { month: "Nov", approved: 20, pending: 7 },
  { month: "Dec", approved: 15, pending: 9 },
];
export function Dashboard() {
  const { inquiries, user, audit, rates, users } = useDemo();
  const [period, setPeriod] = useState("Last 6 months");
  const rows = inquiries.filter((i) => user.customers.includes(i.customer));
  const submitted = rows.filter((i) => ["Submitted", "Under Review"].includes(i.status));
  const approved = rows.filter((i) => i.status === "Approved");
  const progress = rows.filter((i) => i.status === "In Progress");
  const stats =
    user.role === "Admin"
      ? [
          {
            name: "Active users",
            value: users.filter((u) => u.active).length,
            icon: Users,
            tone: "",
            note: "Across 3 assigned roles",
          },
          {
            name: "Block master",
            value: blocks.length,
            icon: Layers,
            tone: "violet",
            note: "BOM & operations ready",
          },
          {
            name: "Total inquiries",
            value: rows.length,
            icon: ClipboardList,
            tone: "warning",
            note: "Across 3 customers",
          },
          {
            name: "Approved costings",
            value: approved.length,
            icon: CheckCheck,
            tone: "success",
            note: "Ready for customer output",
          },
        ]
      : [
          {
            name: "Total inquiries",
            value: rows.length,
            icon: ClipboardList,
            tone: "",
            note: "Across your assigned customers",
          },
          {
            name: "In progress",
            value: progress.length,
            icon: Clock,
            tone: "warning",
            note: `${rows.filter((i) => i.status === "Draft").length} draft · ${rows.filter((i) => i.status === "Returned").length} returned`,
          },
          {
            name: "Awaiting approval",
            value: submitted.length,
            icon: ClipboardCheck,
            tone: "violet",
            note: "Submitted to checker review",
          },
          {
            name: "Approved costings",
            value: approved.length,
            icon: CheckCheck,
            tone: "success",
            note: "Ready for customer output",
          },
        ];
  const statusData = [
    { name: "In progress", value: progress.length, color: "var(--primary)" },
    { name: "Submitted", value: submitted.length, color: "var(--violet)" },
    { name: "Approved", value: approved.length, color: "var(--success)" },
    {
      name: "Draft",
      value: rows.filter((i) => i.status === "Draft").length,
      color: "var(--border)",
    },
    {
      name: "Returned",
      value: rows.filter((i) => i.status === "Returned").length,
      color: "var(--warning)",
    },
  ];
  return (
    <Shell title="Dashboard">
      <Heading
        title={
          user.role === "Checker"
            ? "Review dashboard"
            : user.role === "Admin"
              ? "Administration overview"
              : "Dashboard"
        }
        description={`Welcome back, ${user.name.split(" ")[0]}. Here’s your costing workspace at a glance.`}
      >
        <span className="date-chip">
          <CalendarDays size={14} />
          07 Dec, 2026
        </span>
        {user.role === "Maker" && (
          <Button asChild size="sm">
            <Link to="/new-costing">
              <Plus />
              New inquiry
            </Link>
          </Button>
        )}
      </Heading>
      <div className="kpi-grid">
        {stats.map((s) => (
          <div className="kpi" key={s.name}>
            <div className="kpi-top">
              {s.name}
              <span className={`kpi-icon ${s.tone}`}>
                <s.icon size={17} />
              </span>
            </div>
            <div className="kpi-value">{String(s.value).padStart(2, "0")}</div>
            <div className="kpi-foot">
              {s.tone === "success" && <strong>✓</strong>}
              {s.note}
            </div>
          </div>
        ))}
      </div>
      <div className="chart-grid">
        <Panel
          title="Costing activity"
          subtitle="Monthly costing volume · illustrative history"
          action={
            <select
              aria-label="Chart period"
              className="filter-select"
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
            >
              <option>Last 6 months</option>
              <option>2026 overview</option>
            </select>
          }
        >
          <div className="chart-box">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={
                  period === "Last 6 months"
                    ? chartData
                    : chartData.map((d) => ({
                        ...d,
                        approved: d.approved * 2,
                        pending: d.pending * 2,
                      }))
                }
                barSize={21}
                barGap={5}
              >
                <CartesianGrid stroke="var(--chart-grid)" vertical={false} />
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "var(--muted-foreground)", fontSize: 10 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "var(--muted-foreground)", fontSize: 10 }}
                  width={30}
                />
                <Tooltip
                  contentStyle={{
                    background: "var(--card)",
                    borderColor: "var(--border)",
                    fontSize: 11,
                  }}
                  cursor={{ fill: "var(--muted)" }}
                />
                <Bar
                  isAnimationActive={false}
                  name="Approved"
                  dataKey="approved"
                  fill="var(--primary)"
                  radius={[3, 3, 0, 0]}
                />
                <Bar
                  isAnimationActive={false}
                  name="In progress"
                  dataKey="pending"
                  fill="var(--accent)"
                  radius={[3, 3, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="chart-legend">
            <span>
              <i className="legend-dot" />
              Approved
            </span>
            <span>
              <i className="legend-dot muted" />
              In progress
            </span>
            <span>{period}</span>
          </div>
        </Panel>
        <Panel title="Inquiries by status" subtitle="Current workspace overview">
          <div className="status-chart">
            <div className="donut">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData.filter((s) => s.value)}
                    dataKey="value"
                    isAnimationActive={false}
                    innerRadius={58}
                    outerRadius={76}
                    cx="50%"
                    cy="50%"
                    startAngle={90}
                    endAngle={-270}
                    paddingAngle={3}
                    stroke="none"
                  >
                    {statusData
                      .filter((s) => s.value)
                      .map((s) => (
                        <Cell key={s.name} fill={s.color} />
                      ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="donut-label">
                <strong>{rows.length}</strong>
                <small>Total inquiries</small>
              </div>
            </div>
            <div className="status-legend">
              {statusData.map((s) => (
                <div key={s.name}>
                  <span>
                    <i className={s.name.toLowerCase().replace(" ", "-")} />
                    {s.name}
                  </span>
                  <strong>{String(s.value).padStart(2, "0")}</strong>
                </div>
              ))}
            </div>
          </div>
          <div className="chart-legend">Updated from your workspace</div>
        </Panel>
      </div>
      <Panel
        title={user.role === "Checker" ? "Pending review" : "Recent inquiries"}
        subtitle="Track your latest inquiries and costing progress"
        action={
          <Button asChild variant="link" size="sm">
            <Link to={user.role === "Checker" ? "/approvals" : "/inquiries"}>
              View all
              <ArrowUpRight size={13} />
            </Link>
          </Button>
        }
      >
        <InquiryTable rows={user.role === "Checker" ? submitted : rows} compact />
      </Panel>
      <div className="bottom-grid">
        <Panel
          title="Recent activity"
          action={
            <Button asChild variant="link" size="sm">
              <Link to={user.role === "Admin" ? "/administration" : "/inquiries"}>
                View history
                <ArrowUpRight size={12} />
              </Link>
            </Button>
          }
        >
          <div className="panel-body pt-1 pb-1">
            {audit.slice(0, 3).map((a, i) => (
              <div className="activity-item" key={a.id}>
                <span className="activity-icon">
                  {i === 0 ? (
                    <Check size={14} />
                  ) : i === 1 ? (
                    <ArrowRight size={14} />
                  ) : (
                    <ScanLine size={14} />
                  )}
                </span>
                <div>
                  <p>{a.action}</p>
                  <small>
                    {a.record} · {a.user}
                  </small>
                </div>
                <time>
                  {new Date(a.time).toLocaleTimeString("en-GB", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </time>
              </div>
            ))}
          </div>
        </Panel>
        <Panel title="Upcoming due dates" subtitle="Keep your customer commitments on track">
          <div className="panel-body pt-1 pb-1">
            {rows
              .filter((i) => i.status !== "Approved")
              .slice(0, 3)
              .map((i, index) => (
                <Link
                  to="/inquiries/$id"
                  params={{ id: i.id }}
                  key={i.id}
                  className="deadline-item"
                >
                  <span className="deadline-date">
                    DEC<strong>{10 + index}</strong>
                  </span>
                  <div>
                    <p>{i.description}</p>
                    <small>
                      {i.customer} · {i.season}
                    </small>
                  </div>
                  <Badge status={index === 0 ? "Due soon" : "On track"} />
                </Link>
              ))}
          </div>
        </Panel>
      </div>
    </Shell>
  );
}
