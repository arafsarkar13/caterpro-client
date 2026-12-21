"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import StatusBadge from "@/components/status-badge";

const FILTERS = [
  { value: "", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "preparation", label: "Preparation" },
  { value: "in_progress", label: "In Progress" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
  { value: "rejected", label: "Rejected" },
];

export default function MyBookingsPage() {
  const [status, setStatus] = useState("");
  const [items, setItems] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    setItems(null);
    apiFetch(`/api/bookings/mine${status ? `?status=${status}` : ""}`)
      .then((res) => setItems(res.data))
      .catch((e) => setError(e.message));
  }, [status]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">My Bookings</h1>

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            onClick={() => setStatus(f.value)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium ${
              status === f.value ? "bg-primary text-primary-foreground" : "bg-secondary hover:bg-secondary/70"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {error && <p className="text-destructive">{error}</p>}
      {items === null && !error && <p className="text-muted-foreground">Loading bookings...</p>}
      {items?.length === 0 && (
        <p className="rounded-xl border border-dashed border-border p-10 text-center text-muted-foreground">
          No bookings in this category yet.
        </p>
      )}

      <div className="grid gap-4">
        {items?.map((b) => (
          <Link key={b._id} href={`/dashboard/customer/bookings/${b._id}`}>
            <Card className="transition-shadow hover:shadow-md">
              <CardContent className="flex flex-wrap items-center justify-between gap-4 p-5">
                <div className="flex items-center gap-4">
                  {b.packageImage && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={b.packageImage} alt="" className="h-16 w-16 rounded-lg object-cover" />
                  )}
                  <div>
                    <p className="font-semibold">{b.packageName}</p>
                    <p className="text-sm text-muted-foreground">
                      {b.categoryName} · {new Date(b.eventDate).toLocaleDateString()} · {b.guestCount} guests · {b.location}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <StatusBadge status={b.status} />
                    <p className="mt-1 text-sm">
                      Payment: <StatusBadge status={b.paymentStatus} />
                    </p>
                  </div>
                  <p className="font-bold">{b.totalAmount?.toLocaleString()} BDT</p>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
