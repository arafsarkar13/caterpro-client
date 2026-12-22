"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import StatusBadge from "@/components/status-badge";

const STATUSES = ["pending_payment", "pending", "approved", "rejected", "cancelled", "failed"];
const selectClass = "h-9 rounded-lg border border-input bg-white px-2 text-sm";

export default function PartnerApplicationsPage() {
  const [data, setData] = useState(null);
  const [status, setStatus] = useState("pending");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");

  function load(p = 1) {
    const params = new URLSearchParams({ page: p, limit: 10 });
    if (status) params.set("status", status);
    if (search) params.set("search", search);
    apiFetch(`/api/partner-applications?${params}`)
      .then(setData)
      .catch((e) => setError(e.message));
  }

  useEffect(() => load(1), []);

  async function approve(app) {
    if (!window.confirm(`Approve "${app.businessName}" and make ${app.userName} a catering manager?`)) return;
    setBusy(app._id);
    try {
      await apiFetch(`/api/partner-applications/${app._id}/approve`, { method: "PATCH" });
      load(page);
    } catch (e) {
      alert(e.message);
    }
    setBusy("");
  }

  async function reject(app) {
    const reason = window.prompt("Reason for rejection (optional):", "") || "";
    setBusy(app._id);
    try {
      await apiFetch(`/api/partner-applications/${app._id}/reject`, {
        method: "PATCH",
        body: JSON.stringify({ reason }),
      });
      load(page);
    } catch (e) {
      alert(e.message);
    }
    setBusy("");
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Partner Applications</h1>
      <p className="text-sm text-muted-foreground">
        Review paid partner applications and approve them to grant manager access.
      </p>

      <Card>
        <CardContent className="p-4">
          <form
            onSubmit={(e) => { e.preventDefault(); setPage(1); load(1); }}
            className="flex flex-wrap gap-2"
          >
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Business, name or email..."
              className="max-w-xs"
            />
            <select value={status} onChange={(e) => setStatus(e.target.value)} className={selectClass}>
              <option value="">All statuses</option>
              {STATUSES.map((s) => <option key={s} value={s}>{s.replace(/_/g, " ")}</option>)}
            </select>
            <Button type="submit" variant="outline">Filter</Button>
          </form>
        </CardContent>
      </Card>

      {error && <p className="text-destructive">{error}</p>}
      {data === null && !error && <p className="text-muted-foreground">Loading applications...</p>}
      {data?.data.length === 0 && (
        <p className="rounded-xl border border-dashed border-border p-10 text-center text-muted-foreground">
          No applications found.
        </p>
      )}

      <div className="grid gap-4">
        {data?.data.map((app) => (
          <Card key={app._id}>
            <CardContent className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold">{app.businessName}</p>
                    <StatusBadge status={app.status} />
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {app.userName} ({app.userEmail}) · {app.contactNumber || "no phone"}
                  </p>
                  {app.address && <p className="text-sm text-muted-foreground">{app.address}</p>}
                  {app.description && <p className="mt-2 text-sm text-muted-foreground">{app.description}</p>}
                  {app.eventTypes?.length > 0 && (
                    <p className="mt-2 text-xs text-muted-foreground">Events: {app.eventTypes.join(", ")}</p>
                  )}
                  <p className="mt-2 text-sm">
                    Fee: <strong>{app.fee?.toLocaleString()} BDT</strong>
                    {app.paidAt && ` · Paid ${new Date(app.paidAt).toLocaleDateString()}`}
                  </p>
                  {app.rejectReason && (
                    <p className="mt-1 text-sm text-red-700">Reason: {app.rejectReason}</p>
                  )}
                </div>
                {app.status === "pending" && (
                  <div className="flex gap-2">
                    <Button size="sm" onClick={() => approve(app)} disabled={busy === app._id}>
                      Approve
                    </Button>
                    <Button variant="outline" size="sm" className="text-destructive" onClick={() => reject(app)} disabled={busy === app._id}>
                      Reject
                    </Button>
                  </div>
                )}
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
