"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import StatusBadge from "@/components/status-badge";

const BOOKING_STATUSES = ["pending", "confirmed", "preparation", "in_progress", "completed", "cancelled", "rejected"];
const PAYMENT_STATUSES = ["unpaid", "pending", "paid", "failed", "refunded"];
const selectClass = "h-9 rounded-lg border border-input bg-white px-2 text-sm";

export default function AdminBookingsPage() {
  const [data, setData] = useState(null);
  const [managers, setManagers] = useState([]);
  const [filters, setFilters] = useState({ search: "", manager: "", status: "", paymentStatus: "", awaiting: "", from: "", to: "" });
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");

  function load(p = 1, f = filters) {
    const params = new URLSearchParams({ page: p, limit: 10 });
    if (f.search) params.set("search", f.search);
    if (f.manager) params.set("manager", f.manager);
    if (f.status) params.set("status", f.status);
    if (f.paymentStatus) params.set("paymentStatus", f.paymentStatus);
    if (f.awaiting) params.set("awaiting", "true");
    if (f.from) params.set("from", f.from);
    if (f.to) params.set("to", f.to);
    apiFetch(`/api/bookings?${params}`)
      .then(setData)
      .catch((e) => setError(e.message));
  }

  useEffect(() => {
    apiFetch("/api/admin/managers")
      .then((res) => setManagers(res.data || []))
      .catch(() => {});

    const awaiting = new URLSearchParams(window.location.search).get("awaiting");
    if (awaiting === "true") {
      const f = { ...filters, awaiting: "true" };
      setFilters(f);
      load(1, f);
    } else {
      load(1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function moderate(b, patch) {
    try {
      await apiFetch(`/api/bookings/${b._id}/admin`, { method: "PATCH", body: JSON.stringify(patch) });
      load(page);
    } catch (e) {
      alert(e.message);
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">All Bookings</h1>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <form
            onSubmit={(e) => { e.preventDefault(); setPage(1); load(1); }}
            className="flex flex-wrap gap-2"
          >
            <Input value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} placeholder="Customer name..." className="max-w-xs" />
            <select value={filters.manager} onChange={(e) => setFilters({ ...filters, manager: e.target.value })} className={selectClass}>
              <option value="">All managers</option>
              {managers.map((m) => (
                <option key={m.id || m._id} value={m.id || m._id}>{m.businessName || m.name}</option>
              ))}
            </select>
            <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })} className={selectClass}>
              <option value="">All statuses</option>
              {BOOKING_STATUSES.map((s) => <option key={s} value={s}>{s.replace(/_/g, " ")}</option>)}
            </select>
            <select value={filters.paymentStatus} onChange={(e) => setFilters({ ...filters, paymentStatus: e.target.value })} className={selectClass}>
              <option value="">All payments</option>
              {PAYMENT_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <Input type="date" value={filters.from} onChange={(e) => setFilters({ ...filters, from: e.target.value })} className="w-auto" />
            <Input type="date" value={filters.to} onChange={(e) => setFilters({ ...filters, to: e.target.value })} className="w-auto" />
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={filters.awaiting === "true"} onChange={(e) => setFilters({ ...filters, awaiting: e.target.checked ? "true" : "" })} />
              Awaiting payment only
            </label>
            <Button type="submit" variant="outline">Filter</Button>
          </form>
        </CardContent>
      </Card>

      {error && <p className="text-destructive">{error}</p>}
      {data === null && !error && <p className="text-muted-foreground">Loading bookings...</p>}
      {data?.data.length === 0 && (
        <p className="rounded-xl border border-dashed border-border p-10 text-center text-muted-foreground">No bookings match.</p>
      )}

      <div className="grid gap-4">
        {data?.data.map((b) => (
          <Card key={b._id}>
            <CardContent className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold">{b.packageName}</p>
                    {b.flagged && <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-800">Flagged</span>}
                    <StatusBadge status={b.status} />
                    <StatusBadge status={b.paymentStatus} />
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {b.customerName} ({b.customerEmail}) · {b.managerName} · {new Date(b.eventDate).toLocaleDateString()} · {b.guestCount} guests · {b.totalAmount?.toLocaleString()} BDT
                  </p>
                  {b.adminNote && <p className="mt-1 text-sm text-muted-foreground">Note: {b.adminNote}</p>}
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button asChild variant="outline" size="sm">
                    <Link href={`/dashboard/admin/bookings/${b._id}`}>View</Link>
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => moderate(b, { flagged: !b.flagged })}>
                    {b.flagged ? "Unflag" : "Flag"}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const note = window.prompt("Admin note:", b.adminNote || "");
                      if (note !== null) moderate(b, { adminNote: note });
                    }}
                  >
                    Note
                  </Button>
                  {!b.flagged && !["cancelled", "rejected", "completed"].includes(b.status) && b.paymentStatus !== "paid" && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-destructive"
                      onClick={() => {
                        if (window.confirm("Cancel this booking? Use for fraud or reported issues.")) moderate(b, { cancel: true });
                      }}
                    >
                      Cancel booking
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {data && data.pages > 1 && (
        <div className="flex justify-center gap-2">
          {Array.from({ length: data.pages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              onClick={() => { setPage(p); load(p); }}
              className={`rounded-lg border border-border px-3 py-1.5 text-sm font-medium ${p === data.page ? "bg-primary text-primary-foreground" : "hover:bg-secondary"}`}
            >
              {p}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
