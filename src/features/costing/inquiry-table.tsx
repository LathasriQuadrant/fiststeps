import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Search, ArrowUpDown, ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDemo } from "./store";
import { Badge } from "./shell";
import type { Inquiry } from "./model";
export function InquiryTable({
  rows,
  compact = false,
  initialSearch = "",
}: {
  rows: Inquiry[];
  compact?: boolean;
  initialSearch?: string;
}) {
  const { user } = useDemo();
  const [search, setSearch] = useState(initialSearch);
  const [customer, setCustomer] = useState("All customers");
  const [status, setStatus] = useState("All statuses");
  const [season, setSeason] = useState("All seasons");
  const [page, setPage] = useState(1);
  const [asc, setAsc] = useState(false);
  const filtered = rows
    .filter(
      (i) =>
        user.customers.includes(i.customer) &&
        `${i.id} ${i.style} ${i.description} ${i.customer}`
          .toLowerCase()
          .includes(search.toLowerCase()) &&
        (customer === "All customers" || i.customer === customer) &&
        (status === "All statuses" || i.status === status) &&
        (season === "All seasons" || i.season === season),
    )
    .sort((a, b) => (asc ? a.id.localeCompare(b.id) : b.id.localeCompare(a.id)));
  const pageRows = filtered.slice((page - 1) * 5, page * 5);
  return (
    <>
      <div className="table-tools">
        <label className="search-field">
          <Search size={14} />
          <input
            aria-label="Search inquiries"
            placeholder="Search inquiry or style..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </label>
        <div className="actions">
          <select
            aria-label="Filter customer"
            className="filter-select"
            value={customer}
            onChange={(e) => {
              setCustomer(e.target.value);
              setPage(1);
            }}
          >
            <option>All customers</option>
            {user.customers.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          {!compact && (
            <select
              aria-label="Filter season"
              className="filter-select"
              value={season}
              onChange={(e) => {
                setSeason(e.target.value);
                setPage(1);
              }}
            >
              <option>All seasons</option>
              {["SU27", "AW26", "4 / 2026"].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          )}
          <select
            aria-label="Filter status"
            className="filter-select"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
          >
            <option>All statuses</option>
            {["Draft", "In Progress", "Submitted", "Under Review", "Returned", "Approved"].map(
              (s) => (
                <option key={s}>{s}</option>
              ),
            )}
          </select>
        </div>
      </div>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-auto p-0 text-[10px]"
                  onClick={() => setAsc(!asc)}
                >
                  Inquiry ID
                  <ArrowUpDown size={10} />
                </Button>
              </th>
              <th>Customer</th>
              <th>Style / Description</th>
              <th>Season</th>
              {!compact && (
                <>
                  <th>Pack type</th>
                  <th>Maker</th>
                  <th>Inquiry status</th>
                </>
              )}
              <th>Costing status</th>
              <th>Updated</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {pageRows.map((i) => (
              <tr key={i.id}>
                <td>
                  <Link className="record-link" to="/inquiries/$id" params={{ id: i.id }}>
                    {i.id}
                  </Link>
                </td>
                <td className="font-medium">{i.customer}</td>
                <td>
                  <Link to="/inquiries/$id" params={{ id: i.id }} className="style-cell">
                    <img src={i.image} alt="" />
                    <span>
                      <strong title={i.style}>{i.style}</strong>
                      <small>{i.description}</small>
                    </span>
                  </Link>
                </td>
                <td>{i.season}</td>
                {!compact && (
                  <>
                    <td>{i.pack}</td>
                    <td>{i.maker}</td>
                    <td>
                      <Badge status={i.inquiryStatus} />
                    </td>
                  </>
                )}
                <td>
                  <Badge status={i.status} />
                </td>
                <td>07 Dec 2026</td>
                <td>
                  <Button asChild variant="ghost" size="icon">
                    <Link to="/inquiries/$id" params={{ id: i.id }} aria-label={`Open ${i.id}`}>
                      <ArrowUpRight size={14} />
                    </Link>
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!pageRows.length && <div className="empty-state">No inquiries match these filters.</div>}
      </div>
      <div className="table-footer">
        <span>
          Showing {filtered.length ? (page - 1) * 5 + 1 : 0}–{Math.min(page * 5, filtered.length)}{" "}
          of {filtered.length} inquiries
        </span>
        <div className="actions">
          <Button
            variant="outline"
            size="icon"
            className="h-7 w-7"
            aria-label="Previous page"
            disabled={page === 1}
            onClick={() => setPage(page - 1)}
          >
            <ChevronLeft size={12} />
          </Button>
          <span className="page-button text-center">{page}</span>
          <Button
            variant="outline"
            size="icon"
            className="h-7 w-7"
            aria-label="Next page"
            disabled={page * 5 >= filtered.length}
            onClick={() => setPage(page + 1)}
          >
            <ChevronRight size={12} />
          </Button>
        </div>
      </div>
    </>
  );
}
