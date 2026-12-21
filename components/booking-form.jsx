"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { authClient } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const EVENT_TYPES = ["Wedding", "Corporate", "Birthday", "Outdoor", "Family Gathering", "Other"];
const selectClass =
  "flex h-11 w-full rounded-lg border border-input bg-white px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

// Booking request form on the package page. The server calculates the real total.
export default function BookingForm({ packageId, pricePerPerson, minGuests }) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [form, setForm] = useState({
    eventType: "Birthday",
    eventDate: "",
    location: "",
    guestCount: "",
    specialInstructions: "",
  });
  const [loading, setLoading] = useState(false);

  const guests = Number(form.guestCount) || 0;
  const estimate = guests > 0 ? guests * pricePerPerson : 0;

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const result = await apiFetch("/api/bookings", {
        method: "POST",
        body: JSON.stringify({ packageId, ...form, guestCount: Number(form.guestCount) }),
      });
      toast.success("Booking request sent! The caterer will review it.");
      router.push(`/dashboard/customer/bookings/${result.data._id}`);
    } catch (error) {
      toast.error(error.message);
      setLoading(false);
    }
  }

  if (isPending) {
    return <div className="h-40 animate-pulse rounded-lg bg-secondary" />;
  }

  if (!session?.user) {
    return (
      <div className="text-center">
        <p className="text-sm text-muted-foreground">Log in to send a booking request.</p>
        <Button asChild className="mt-4 w-full">
          <Link href={`/login?redirect=/packages/${packageId}`}>Log in to book</Link>
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="eventType">Event type</Label>
        <select id="eventType" name="eventType" value={form.eventType} onChange={handleChange} className={selectClass}>
          {EVENT_TYPES.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </div>

      <div>
        <Label htmlFor="eventDate">Event date</Label>
        <Input id="eventDate" name="eventDate" type="date" value={form.eventDate} onChange={handleChange} required />
      </div>

      <div>
        <Label htmlFor="location">Event location</Label>
        <Input
          id="location"
          name="location"
          value={form.location}
          onChange={handleChange}
          placeholder="e.g. Bashundhara Convention Center"
          minLength={5}
          maxLength={200}
          required
        />
      </div>

      <div>
        <Label htmlFor="guestCount">Number of guests (min {minGuests})</Label>
        <Input
          id="guestCount"
          name="guestCount"
          type="number"
          min={minGuests}
          max={10000}
          value={form.guestCount}
          onChange={handleChange}
          required
        />
      </div>

      <div>
        <Label htmlFor="specialInstructions">Special instructions (optional)</Label>
        <textarea
          id="specialInstructions"
          name="specialInstructions"
          value={form.specialInstructions}
          onChange={handleChange}
          rows={3}
          maxLength={800}
          className="w-full rounded-lg border border-input bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          placeholder="Dietary needs, decoration ideas..."
        />
      </div>

      <div className="rounded-lg bg-secondary/60 p-3 text-sm">
        <div className="flex justify-between">
          <span>Estimated total</span>
          <strong>{estimate > 0 ? `${estimate.toLocaleString()} BDT` : "-"}</strong>
        </div>
        <p className="mt-1 text-xs text-muted-foreground">
          Final amount is calculated by the server. No payment is needed until the event is completed.
        </p>
      </div>

      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? "Sending request..." : "Request this package"}
      </Button>
    </form>
  );
}
