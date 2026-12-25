"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { toast } from "react-toastify";
import { apiFetch } from "@/lib/api";
import { Button } from "@/components/ui/button";
import StatusBadge from "@/components/status-badge";
import BookingDetailView from "@/components/booking-detail-view";

export default function AdminBookingDetailPage() {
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

  async function moderate(patch) {
    setBusy(true);
    try {
      await apiFetch(`/api/bookings/${id}/admin`, { method: "PATCH", body: JSON.stringify(patch) });
      toast.success("Booking updated");
      load();
    } catch (e) {
      toast.error(e.message);
    }
    setBusy(false);
  }

  if (error) return <p className="text-destructive">{error}</p>;
  if (!booking) return <p className="text-muted-foreground">Loading booking...</p>;

  const canCancel = !booking.flagged && !["cancelled", "rejected", "completed"].includes(booking.status) && booking.paymentStatus !== "paid";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link href="/dashboard/admin/bookings" className="text-sm text-primary hover:underline">
            ← All bookings
          </Link>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold">{booking.packageName}</h1>
            {booking.flagged && <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-800">Flagged</span>}
            <StatusBadge status={booking.status} />
            <StatusBadge status={booking.paymentStatus} />
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => moderate({ flagged: !booking.flagged })} disabled={busy}>
            {booking.flagged ? "Unflag" : "Flag"}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              const note = window.prompt("Admin note:", booking.adminNote || "");
              if (note !== null) moderate({ adminNote: note });
            }}
            disabled={busy}
          >
            Note
          </Button>
          {canCancel && (
            <Button
              variant="outline"
              size="sm"
              className="text-destructive"
              onClick={() => {
                if (window.confirm("Cancel this booking? Use for fraud or reported issues.")) moderate({ cancel: true });
              }}
              disabled={busy}
            >
              Cancel booking
            </Button>
          )}
        </div>
      </div>

      <BookingDetailView booking={booking} showManager showAdminNotes />
    </div>
  );
}
