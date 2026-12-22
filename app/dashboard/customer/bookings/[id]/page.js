"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { toast } from "react-toastify";
import { apiFetch, apiDownload } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import StatusBadge from "@/components/status-badge";

const NEXT_LABEL = {
  confirmed: "Confirmed - waiting for the caterer",
  preparation: "Caterer is preparing",
  in_progress: "Service in progress",
  completed: "Completed",
};

export default function BookingDetailPage() {
  const { id } = useParams();
  const searchParams = useSearchParams();
  const [booking, setBooking] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [review, setReview] = useState({ rating: "5", comment: "" });

  useEffect(() => {
    apiFetch(`/api/bookings/${id}`)
      .then((res) => setBooking(res.data))
      .catch((e) => setError(e.message));

    const payment = searchParams.get("payment");
    if (payment === "success") toast.success("Payment successful. Thank you!");
    if (payment === "failed") toast.error("Payment failed or was cancelled. You can try again.");
  }, [id, searchParams]);

  async function cancelBooking() {
    if (!window.confirm("Cancel this booking request?")) return;
    setBusy(true);
    try {
      const res = await apiFetch(`/api/bookings/${id}/cancel`, { method: "PATCH" });
      setBooking(res.data);
      toast.success("Booking cancelled.");
    } catch (e) {
      toast.error(e.message);
    }
    setBusy(false);
  }

  async function payNow() {
    setBusy(true);
    try {
      const res = await apiFetch("/api/payments/init", {
        method: "POST",
        body: JSON.stringify({ bookingId: id }),
      });
      window.location.href = res.url; // go to the SSLCommerz payment page
    } catch (e) {
      toast.error(e.message);
      setBusy(false);
    }
  }

  async function submitReview(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await apiFetch("/api/reviews", {
        method: "POST",
        body: JSON.stringify({ bookingId: id, rating: Number(review.rating), comment: review.comment }),
      });
      setBooking({ ...booking, review: res.data });
      toast.success("Thanks for your review!");
    } catch (err) {
      toast.error(err.message);
    }
    setBusy(false);
  }

  async function downloadQuotation() {
    setBusy(true);
    try {
      await apiDownload(`/api/bookings/${id}/quotation`, `quotation-${id}.pdf`);
      toast.success("Quotation downloaded");
    } catch (e) {
      toast.error(e.message);
    }
    setBusy(false);
  }

  if (error) return <p className="text-destructive">{error}</p>;
  if (!booking) return <p className="text-muted-foreground">Loading booking...</p>;

  const canReview = booking.status === "completed" && booking.paymentStatus === "paid" && !booking.review;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link href="/dashboard/customer/bookings" className="text-sm text-primary hover:underline">
            ← My bookings
          </Link>
          <h1 className="mt-1 text-2xl font-bold">{booking.packageName}</h1>
        </div>
        <div className="flex gap-2">
          <StatusBadge status={booking.status} />
          <StatusBadge status={booking.paymentStatus} />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Event details */}
        <Card className="lg:col-span-2">
          <CardContent className="p-6">
            <h2 className="font-semibold">Event details</h2>
            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
              <div><dt className="text-sm text-muted-foreground">Event type</dt><dd>{booking.eventType}</dd></div>
              <div><dt className="text-sm text-muted-foreground">Event date</dt><dd>{new Date(booking.eventDate).toLocaleDateString()}</dd></div>
              <div><dt className="text-sm text-muted-foreground">Location</dt><dd>{booking.location}</dd></div>
              <div><dt className="text-sm text-muted-foreground">Guests</dt><dd>{booking.guestCount}</dd></div>
              {booking.specialInstructions && (
                <div className="sm:col-span-2">
                  <dt className="text-sm text-muted-foreground">Special instructions</dt>
                  <dd>{booking.specialInstructions}</dd>
                </div>
              )}
              {booking.rejectReason && (
                <div className="sm:col-span-2 rounded-lg bg-red-50 p-3 text-sm text-red-800">
                  Declined reason: {booking.rejectReason}
                </div>
              )}
            </dl>

            <h3 className="mt-6 font-semibold">Included menu</h3>
            <ul className="mt-2 flex flex-wrap gap-2">
              {booking.menuItems?.map((item, i) => (
                <li key={i} className="rounded-full bg-secondary px-3 py-1 text-xs">{item.name}</li>
              ))}
            </ul>

            {/* Status timeline */}
            <h3 className="mt-6 font-semibold">Progress</h3>
            <ol className="mt-3 space-y-2">
              {booking.statusHistory?.map((h, i) => (
                <li key={i} className="flex items-center gap-3 text-sm">
                  <span className="h-2.5 w-2.5 rounded-full bg-primary" />
                  <span className="capitalize">{h.status.replace(/_/g, " ")}</span>
                  <span className="text-muted-foreground">{new Date(h.at).toLocaleString()}</span>
                </li>
              ))}
            </ol>
            {NEXT_LABEL[booking.status] && (
              <p className="mt-3 rounded-lg bg-secondary/60 p-3 text-sm">{NEXT_LABEL[booking.status]}</p>
            )}
          </CardContent>
        </Card>

        {/* Payment + actions */}
        <div className="space-y-6">
          <Card>
            <CardContent className="p-6">
              <h2 className="font-semibold">Payment</h2>
              <dl className="mt-4 space-y-2 text-sm">
                <div className="flex justify-between"><dt className="text-muted-foreground">Price per person</dt><dd>{booking.pricePerPerson?.toLocaleString()} BDT</dd></div>
                <div className="flex justify-between"><dt className="text-muted-foreground">Guests</dt><dd>{booking.guestCount}</dd></div>
                <div className="flex justify-between border-t border-border pt-2 font-bold"><dt>Total</dt><dd>{booking.totalAmount?.toLocaleString()} BDT</dd></div>
                <div className="flex justify-between"><dt className="text-muted-foreground">Status</dt><dd><StatusBadge status={booking.paymentStatus} /></dd></div>
              </dl>

              {booking.awaitingPayment && (
                <Button className="mt-5 w-full" onClick={payNow} disabled={busy}>
                  {busy ? "Redirecting..." : `Pay ${booking.totalAmount?.toLocaleString()} BDT`}
                </Button>
              )}
              {booking.paymentStatus === "paid" && (
                <p className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-800">
                  Paid on {booking.paidAt ? new Date(booking.paidAt).toLocaleDateString() : ""}. Thank you!
                </p>
              )}

              {["confirmed", "preparation", "in_progress", "completed"].includes(booking.status) && (
                <Button
                  variant="outline"
                  className="mt-4 w-full"
                  onClick={downloadQuotation}
                  disabled={busy}
                >
                  Download Quotation PDF
                </Button>
              )}

              <div className="mt-4 space-y-2">
                {booking.status === "pending" && (
                  <Button variant="outline" className="w-full" onClick={cancelBooking} disabled={busy}>
                    Cancel request
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Transactions */}
          {booking.transactions?.length > 0 && (
            <Card>
              <CardContent className="p-6">
                <h2 className="font-semibold">Transaction history</h2>
                <ul className="mt-3 space-y-2 text-sm">
                  {booking.transactions.map((t) => (
                    <li key={t._id} className="flex items-center justify-between">
                      <span className="text-muted-foreground">{t.tranId}</span>
                      <StatusBadge status={t.status} />
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          {/* Review */}
          {(canReview || booking.review) && (
            <Card>
              <CardContent className="p-6">
                <h2 className="font-semibold">Review</h2>
                {booking.review ? (
                  <div className="mt-3">
                    <span className="text-accent">{"★".repeat(booking.review.rating)}{"☆".repeat(5 - booking.review.rating)}</span>
                    <p className="mt-2 text-sm text-muted-foreground">"{booking.review.comment}"</p>
                  </div>
                ) : (
                  <form onSubmit={submitReview} className="mt-3 space-y-3">
                    <div>
                      <Label htmlFor="rating">Rating</Label>
                      <select
                        id="rating"
                        value={review.rating}
                        onChange={(e) => setReview({ ...review, rating: e.target.value })}
                        className="mt-1 h-11 w-full rounded-lg border border-input bg-white px-3 text-sm"
                      >
                        {[5, 4, 3, 2, 1].map((r) => (
                          <option key={r} value={r}>{r} star{r === 1 ? "" : "s"}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <Label htmlFor="comment">Comment</Label>
                      <textarea
                        id="comment"
                        value={review.comment}
                        onChange={(e) => setReview({ ...review, comment: e.target.value })}
                        rows={3}
                        minLength={5}
                        maxLength={500}
                        required
                        className="mt-1 w-full rounded-lg border border-input bg-white px-3 py-2 text-sm"
                        placeholder="How was the catering?"
                      />
                    </div>
                    <Button type="submit" className="w-full" disabled={busy}>
                      Submit review
                    </Button>
                  </form>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
