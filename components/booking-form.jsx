"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { authClient } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const EVENT_TYPES = ["Wedding", "Corporate", "Birthday", "Outdoor", "Family Gathering", "Other"];
const selectClass =
  "flex h-11 w-full rounded-lg border border-input bg-white px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring aria-invalid:border-destructive";
const inputClass =
  "aria-invalid:border-destructive focus-visible:ring-destructive/40";

function dateInputValue(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getDateBounds() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const max = new Date();
  max.setFullYear(max.getFullYear() + 2);
  return { min: dateInputValue(tomorrow), max: dateInputValue(max) };
}

// Booking request form on the package page. The server calculates the real total.
export default function BookingForm({ packageId, pricePerPerson, minGuests }) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const { min: minDate, max: maxDate } = getDateBounds();
  const [form, setForm] = useState({
    eventType: "Birthday",
    eventDate: "",
    location: "",
    guestCount: "",
    specialInstructions: "",
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const guests = Number(form.guestCount) || 0;
  const guestsValid = Number.isInteger(guests) && guests >= minGuests && guests <= 10000;
  const estimate = guestsValid ? guests * pricePerPerson : 0;

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((errs) => {
      const next = { ...errs };
      delete next[name];
      return next;
    });
  }

  function validate() {
    const errs = {};

    if (!form.eventDate) {
      errs.eventDate = "Choose an event date";
    } else {
      const d = new Date(`${form.eventDate}T00:00:00`);
      if (isNaN(d.getTime())) {
        errs.eventDate = "Enter a valid date";
      } else if (form.eventDate < minDate) {
        errs.eventDate = "Event date must be tomorrow or later";
      } else if (form.eventDate > maxDate) {
        errs.eventDate = "Event date is too far in the future";
      }
    }

    const location = form.location.trim();
    if (location.length < 5) errs.location = "Location must be at least 5 characters";
    else if (location.length > 200) errs.location = "Location must be 200 characters or less";

    const g = Number(form.guestCount);
    if (!form.guestCount || !Number.isInteger(g)) {
      errs.guestCount = "Enter a whole number of guests";
    } else if (g < minGuests) {
      errs.guestCount = `This package needs at least ${minGuests} guests`;
    } else if (g > 10000) {
      errs.guestCount = "Guest count is too large";
    }

    if (form.specialInstructions.length > 800) {
      errs.specialInstructions = "Keep instructions under 800 characters";
    }

    return errs;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      toast.error("Please fix the highlighted fields.");
      return;
    }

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
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div>
        <Label htmlFor="eventType">Event type</Label>
        <select
          id="eventType"
          name="eventType"
          value={form.eventType}
          onChange={handleChange}
          className={selectClass}
          aria-invalid={!!errors.eventType}
        >
          {EVENT_TYPES.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
        {errors.eventType && <p className="mt-1 text-xs text-destructive">{errors.eventType}</p>}
      </div>

      <div>
        <Label htmlFor="eventDate">Event date</Label>
        <Input
          id="eventDate"
          name="eventDate"
          type="date"
          min={minDate}
          max={maxDate}
          value={form.eventDate}
          onChange={handleChange}
          aria-invalid={!!errors.eventDate}
          className={inputClass}
        />
        {errors.eventDate && <p className="mt-1 text-xs text-destructive">{errors.eventDate}</p>}
      </div>

      <div>
        <Label htmlFor="location">Event location</Label>
        <Input
          id="location"
          name="location"
          value={form.location}
          onChange={handleChange}
          placeholder="e.g. Bashundhara Convention Center"
          maxLength={200}
          aria-invalid={!!errors.location}
          className={inputClass}
        />
        {errors.location && <p className="mt-1 text-xs text-destructive">{errors.location}</p>}
      </div>

      <div>
        <Label htmlFor="guestCount">Number of guests (min {minGuests})</Label>
        <Input
          id="guestCount"
          name="guestCount"
          type="number"
          min={minGuests}
          max={10000}
          step={1}
          value={form.guestCount}
          onChange={handleChange}
          aria-invalid={!!errors.guestCount}
          className={inputClass}
        />
        {errors.guestCount && <p className="mt-1 text-xs text-destructive">{errors.guestCount}</p>}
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
          aria-invalid={!!errors.specialInstructions}
          className="w-full rounded-lg border border-input bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring aria-invalid:border-destructive"
          placeholder="Dietary needs, decoration ideas..."
        />
        <div className="mt-1 flex justify-between text-xs text-muted-foreground">
          {errors.specialInstructions ? (
            <span className="text-destructive">{errors.specialInstructions}</span>
          ) : (
            <span />
          )}
          <span>{form.specialInstructions.length}/800</span>
        </div>
      </div>

      <div className="rounded-lg bg-secondary/60 p-3 text-sm">
        <div className="flex justify-between">
          <span>Estimated total</span>
          <strong>
            {estimate > 0
              ? `${estimate.toLocaleString()} BDT`
              : "-"}
          </strong>
        </div>
        {guestsValid && (
          <p className="mt-1 text-xs text-muted-foreground">
            {guests.toLocaleString()} guests × {pricePerPerson.toLocaleString()} BDT per person
          </p>
        )}
        <p className="mt-1 text-xs text-muted-foreground">
          Final amount is calculated by the server. No payment is needed until the event is completed.
        </p>
      </div>

      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Sending request...
          </>
        ) : (
          "Request this package"
        )}
      </Button>
    </form>
  );
}
