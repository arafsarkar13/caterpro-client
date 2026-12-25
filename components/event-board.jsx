"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import StatusBadge from "@/components/status-badge";

const NEXT = { confirmed: "preparation", preparation: "in_progress", in_progress: "completed" };
const NEXT_LABEL = {
  preparation: "Start Preparation",
  in_progress: "Mark In Progress",
  completed: "Mark Completed",
};

export default function EventBoard({ endpoint, showManager = false, detailBase = null }) {
  const [items, setItems] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");

  const load = useCallback(() => {
    setError("");
    apiFetch(endpoint)
      .then((res) => setItems(res.data))
      .catch((e) => {
        setItems([]);
        setError(e.message);
      });
  }, [endpoint]);

  useEffect(load, [load]);

  async function advance(booking) {
    const next = NEXT[booking.status];
    if (!next) return;
    if (!window.confirm(`Move this event to "${next.replace(/_/g, " ")}"?`)) return;
    setBusy(booking._id);
    try {
      await apiFetch(`/api/bookings/${booking._id}/progress`, {
        method: "PATCH",
        body: JSON.stringify({ status: next }),
      });
      load();
    } catch (e) {
      alert(e.message);
    }
    setBusy("");
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Events</h1>
      <p className="text-sm text-muted-foreground">
        Move each event forward: Confirmed → Preparation → In Progress → Completed. Marking Completed lets
        the customer pay.
      </p>

      {error && <p className="text-destructive">{error}</p>}
      {items === null && !error && <p className="text-muted-foreground">Loading events...</p>}
      {items?.length === 0 && (
        <p className="rounded-xl border border-dashed border-border p-10 text-center text-muted-foreground">
          No active events. Accept a booking request to start one.
        </p>
      )}

      <div className="grid gap-4">
        {items?.map((b) => (
          <Card key={b._id}>
            <CardContent className="flex flex-wrap items-center justify-between gap-4 p-5">
              <div>
                <div className="flex items-center gap-3">
                  <p className="font-semibold">{b.packageName}</p>
                  <StatusBadge status={b.status} />
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  {b.customerName}
                  {b.customerEmail ? ` (${b.customerEmail})` : ""}
                  {b.customerPhone ? ` · ${b.customerPhone}` : ""}
                  {b.eventType ? ` · ${b.eventType}` : ""}
                  {showManager && b.managerName ? ` · ${b.managerName}` : ""} · {new Date(b.eventDate).toLocaleDateString()} · {b.location} · {b.guestCount} guests
                </p>
                <p className="mt-1 text-sm">Total: <strong>{b.totalAmount?.toLocaleString()} BDT</strong> · Payment: <StatusBadge status={b.paymentStatus} /></p>
              </div>
              <div className="flex gap-2">
                {detailBase && (
                  <Button asChild variant="outline" size="sm">
                    <Link href={`${detailBase}/${b._id}`}>Details</Link>
                  </Button>
                )}
                {NEXT[b.status] && (
                  <Button onClick={() => advance(b)} disabled={busy === b._id}>
                    {NEXT_LABEL[NEXT[b.status]]}
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
