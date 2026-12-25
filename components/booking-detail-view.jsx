"use client";

import { useState } from "react";
import { toast } from "react-toastify";
import { apiDownload } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import StatusBadge from "@/components/status-badge";

export default function BookingDetailView({ booking, showManager = false, showAdminNotes = false }) {
  const [busy, setBusy] = useState(false);

  async function downloadQuotation() {
    setBusy(true);
    try {
      await apiDownload(`/api/bookings/${booking._id}/quotation`, `quotation-${booking._id}.pdf`);
      toast.success("Quotation downloaded");
    } catch (e) {
      toast.error(e.message);
    }
    setBusy(false);
  }

  const canDownloadQuotation = ["confirmed", "preparation", "in_progress", "completed"].includes(booking.status);

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Card className="lg:col-span-2">
        <CardContent className="p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="font-semibold">Package & event</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {booking.categoryName || "Catering package"}
                {showManager && booking.managerName ? ` · ${booking.managerName}` : ""}
              </p>
            </div>
            <div className="text-right text-sm">
              <p className="font-semibold">{booking.pricePerPerson?.toLocaleString()} BDT / person</p>
            </div>
          </div>

          {booking.packageImage && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={booking.packageImage} alt={booking.packageName} className="mt-4 h-40 w-full rounded-lg object-cover" />
          )}

          <dl className="mt-5 grid gap-4 sm:grid-cols-2">
            <div><dt className="text-sm text-muted-foreground">Customer</dt><dd>{booking.customerName}</dd></div>
            <div><dt className="text-sm text-muted-foreground">Contact</dt><dd>{booking.customerEmail}{booking.customerPhone ? ` · ${booking.customerPhone}` : ""}</dd></div>
            <div><dt className="text-sm text-muted-foreground">Event type</dt><dd>{booking.eventType}</dd></div>
            <div><dt className="text-sm text-muted-foreground">Event date</dt><dd>{new Date(booking.eventDate).toLocaleDateString()}</dd></div>
            <div><dt className="text-sm text-muted-foreground">Location</dt><dd>{booking.location}</dd></div>
            <div><dt className="text-sm text-muted-foreground">Guests</dt><dd>{booking.guestCount}</dd></div>
            {booking.specialInstructions && (
              <div className="sm:col-span-2"><dt className="text-sm text-muted-foreground">Special instructions</dt><dd>{booking.specialInstructions}</dd></div>
            )}
            {booking.rejectReason && (
              <div className="sm:col-span-2 rounded-lg bg-red-50 p-3 text-sm text-red-800">Declined reason: {booking.rejectReason}</div>
            )}
            {showAdminNotes && booking.flagged && (
              <div className="sm:col-span-2 rounded-lg bg-red-50 p-3 text-sm text-red-800">Flagged by admin</div>
            )}
            {showAdminNotes && booking.adminNote && (
              <div className="sm:col-span-2 rounded-lg bg-secondary p-3 text-sm">Admin note: {booking.adminNote}</div>
            )}
          </dl>

          <h3 className="mt-6 font-semibold">Included menu</h3>
          {booking.menuItems?.length ? (
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {booking.menuItems.map((item, i) => (
                <li key={i} className="rounded-lg border border-border p-3">
                  <p className="text-sm font-medium">{item.name}</p>
                  {item.category && <p className="text-xs text-muted-foreground">{item.category}</p>}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-muted-foreground">Menu details unavailable.</p>
          )}

          <h3 className="mt-6 font-semibold">Progress</h3>
          {booking.statusHistory?.length ? (
            <ol className="mt-3 space-y-2">
              {booking.statusHistory.map((h, i) => (
                <li key={i} className="flex flex-wrap items-center gap-3 text-sm">
                  <span className="h-2.5 w-2.5 rounded-full bg-primary" />
                  <span className="capitalize">{String(h.status).replace(/_/g, " ")}</span>
                  <span className="text-muted-foreground">{new Date(h.at).toLocaleString()}</span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-3 text-sm text-muted-foreground">No status history.</p>
          )}
        </CardContent>
      </Card>

      <div className="space-y-6">
        <Card>
          <CardContent className="p-6">
            <h2 className="font-semibold">Payment</h2>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-muted-foreground">Price per person</dt><dd>{booking.pricePerPerson?.toLocaleString()} BDT</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">Guests</dt><dd>{booking.guestCount}</dd></div>
              <div className="flex justify-between border-t border-border pt-2 font-bold"><dt>Total</dt><dd>{booking.totalAmount?.toLocaleString()} BDT</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">Status</dt><dd><StatusBadge status={booking.paymentStatus} /></dd></div>
              {booking.completedAt && <div className="flex justify-between"><dt className="text-muted-foreground">Completed</dt><dd>{new Date(booking.completedAt).toLocaleDateString()}</dd></div>}
              {booking.paidAt && <div className="flex justify-between"><dt className="text-muted-foreground">Paid</dt><dd>{new Date(booking.paidAt).toLocaleDateString()}</dd></div>}
            </dl>
            {booking.awaitingPayment && (
              <p className="mt-4 rounded-lg bg-accent/10 p-3 text-sm text-accent-foreground">
                Awaiting customer payment.
              </p>
            )}
            {canDownloadQuotation && (
              <Button variant="outline" className="mt-4 w-full" onClick={downloadQuotation} disabled={busy}>
                {busy ? "Preparing..." : "Download Quotation PDF"}
              </Button>
            )}
          </CardContent>
        </Card>

        {booking.transactions?.length > 0 && (
          <Card>
            <CardContent className="p-6">
              <h2 className="font-semibold">Transaction history</h2>
              <ul className="mt-3 space-y-2 text-sm">
                {booking.transactions.map((t) => (
                  <li key={t._id} className="flex items-center justify-between gap-3">
                    <span className="min-w-0 truncate text-muted-foreground">{t.tranId}</span>
                    <span className="font-semibold">{t.amount?.toLocaleString()} BDT</span>
                    <StatusBadge status={t.status} />
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}

        {booking.review && (
          <Card>
            <CardContent className="p-6">
              <h2 className="font-semibold">Review</h2>
              <p className="mt-2 text-accent">{"★".repeat(booking.review.rating)}{"☆".repeat(5 - booking.review.rating)}</p>
              <p className="mt-2 text-sm text-muted-foreground">"{booking.review.comment}"</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
