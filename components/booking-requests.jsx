"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import StatusBadge from "@/components/status-badge";

export default function BookingRequests({ endpoint, showManager = false, detailBase = null }) {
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

  async function decide(booking, decision) {
    let reason = "";
    if (decision === "reject") {
      reason = window.prompt("Reason for declining (optional):", "") || "";
    }
    setBusy(booking._id);
    try {
      await apiFetch(`/api/bookings/${booking._id}/decision`, {
        method: "PATCH",
        body: JSON.stringify({ decision, reason }),
      });
      load();
    } catch (e) {
      alert(e.message);
    }
    setBusy("");
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Booking Requests</h1>
      <p className="text-sm text-muted-foreground">
        Review pending requests. Prices are fixed - you can only accept or decline.
      </p>

      {error && <p className="text-destructive">{error}</p>}
      {items === null && !error && <p className="text-muted-foreground">Loading requests...</p>}
      {items?.length === 0 && (
        <p className="rounded-xl border border-dashed border-border p-10 text-center text-muted-foreground">
          No pending requests right now.
        </p>
      )}

      <div className="grid gap-4">
        {items?.map((b) => (
          <Card key={b._id}>
            <CardContent className="p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3">
                    <h2 className="text-lg font-semibold">{b.packageName}</h2>
                    <StatusBadge status={b.status} />
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {b.customerName} ({b.customerEmail}) · {b.customerPhone || "no phone"}
                    {showManager && b.managerName ? ` · ${b.managerName}` : ""}
                  </p>
                  <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
                    <div><dt className="inline text-muted-foreground">Event: </dt><dd className="inline">{b.eventType}, {new Date(b.eventDate).toLocaleDateString()}</dd></div>
                    <div><dt className="inline text-muted-foreground">Location: </dt><dd className="inline">{b.location}</dd></div>
                    <div><dt className="inline text-muted-foreground">Guests: </dt><dd className="inline">{b.guestCount}</dd></div>
                    <div><dt className="inline text-muted-foreground">Total: </dt><dd className="inline font-semibold">{b.totalAmount?.toLocaleString()} BDT</dd></div>
                    <div><dt className="inline text-muted-foreground">Price: </dt><dd className="inline">{b.pricePerPerson?.toLocaleString()} BDT/person</dd></div>
                  </dl>
                  {b.menuItems?.length > 0 && (
                    <p className="mt-2 text-sm text-muted-foreground">
                      Menu: {b.menuItems.map((item) => item.name).join(", ")}
                    </p>
                  )}
                  {b.specialInstructions && (
                    <p className="mt-2 text-sm text-muted-foreground">"{b.specialInstructions}"</p>
                  )}
                </div>
                <div className="flex gap-2">
                  {detailBase && (
                    <Button asChild variant="outline" size="sm">
                      <Link href={`${detailBase}/${b._id}`}>Details</Link>
                    </Button>
                  )}
                  <Button onClick={() => decide(b, "accept")} disabled={busy === b._id}>
                    Accept
                  </Button>
                  <Button variant="outline" className="text-destructive" onClick={() => decide(b, "reject")} disabled={busy === b._id}>
                    Decline
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
