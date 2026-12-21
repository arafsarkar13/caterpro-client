"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import StatusBadge from "@/components/status-badge";

export default function PaymentsPage() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch("/api/payments/mine")
      .then((res) => setItems(res.data))
      .catch((e) => setError(e.message));
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Payment History</h1>
      {error && <p className="text-destructive">{error}</p>}
      {items === null && !error && <p className="text-muted-foreground">Loading payments...</p>}
      {items?.length === 0 && (
        <p className="rounded-xl border border-dashed border-border p-10 text-center text-muted-foreground">
          No payments yet. You can pay after an event is marked completed.
        </p>
      )}

      <div className="grid gap-4">
        {items?.map((t) => (
          <Card key={t._id}>
            <CardContent className="flex flex-wrap items-center justify-between gap-4 p-5">
              <div>
                <p className="font-semibold">{t.packageName}</p>
                <p className="text-sm text-muted-foreground">
                  {t.tranId} · {t.method || "Online payment"} · {new Date(t.createdAt).toLocaleDateString()}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <p className="font-bold">{t.amount?.toLocaleString()} BDT</p>
                <StatusBadge status={t.status} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <p className="text-sm text-muted-foreground">
        Payments are only possible after a booking is completed. <Link href="/dashboard/customer/bookings" className="text-primary underline">View bookings</Link>
      </p>
    </div>
  );
}
