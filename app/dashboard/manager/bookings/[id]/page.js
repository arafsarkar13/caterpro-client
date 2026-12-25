"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { toast } from "react-toastify";
import { apiFetch } from "@/lib/api";
import { Button } from "@/components/ui/button";
import StatusBadge from "@/components/status-badge";
import BookingDetailView from "@/components/booking-detail-view";

export default function ManagerBookingDetailPage() {
  const { id } = useParams();
  const [booking, setBooking] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    setError("");
    apiFetch(`/api/bookings/${id}`)
      .then((res) => setBooking(res.data))
      .catch((e) => {
        setBooking(null);
        setError(e.message);
      });
  }, [id]);

  useEffect(load, [load]);

  async function decide(decision) {
    let reason = "";
    if (decision === "reject") {
      reason = window.prompt("Reason for declining (optional):", "") || "";
    }
    setBusy(true);
    try {
      await apiFetch(`/api/bookings/${id}/decision`, {
        method: "PATCH",
        body: JSON.stringify({ decision, reason }),
      });
      toast.success(decision === "accept" ? "Booking accepted" : "Booking declined");
      load();
    } catch (e) {
      toast.error(e.message);
    }
    setBusy(false);
  }

  if (error) return <p className="text-destructive">{error}</p>;
  if (!booking) return <p className="text-muted-foreground">Loading booking...</p>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link href="/dashboard/manager/bookings" className="text-sm text-primary hover:underline">
            ← Booking requests
          </Link>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold">{booking.packageName}</h1>
            <StatusBadge status={booking.status} />
            <StatusBadge status={booking.paymentStatus} />
          </div>
        </div>
        {booking.status === "pending" && (
          <div className="flex gap-2">
            <Button onClick={() => decide("accept")} disabled={busy}>Accept</Button>
            <Button variant="outline" className="text-destructive" onClick={() => decide("reject")} disabled={busy}>
              Decline
            </Button>
          </div>
        )}
      </div>

      <BookingDetailView booking={booking} />
    </div>
  );
}
