"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "react-toastify";
import { authClient } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import StatusBadge from "@/components/status-badge";

const EVENT_TYPES = ["Wedding", "Corporate", "Birthday", "Outdoor", "Family Gathering", "Other"];

const emptyForm = {
  businessName: "",
  description: "",
  contactNumber: "",
  address: "",
  image: "",
  eventTypes: [],
};

export default function PartnerApplicationSection() {
  const { data: session, isPending } = authClient.useSession();
  const [applications, setApplications] = useState(null);
  const [fee, setFee] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const payment = params.get("payment");
    if (payment === "success") {
      toast.success("Payment successful! Your application is awaiting admin approval.");
    }
    if (payment === "failed") {
      toast.error("Payment failed or was cancelled. You can try again.");
    }
  }, []);

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/partner-applications/fee`)
      .then((res) => res.json())
      .then((res) => setFee(res.fee))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!session?.user || session.user.role !== "customer") {
      setApplications(session?.user ? [] : null);
      return;
    }
    apiFetch("/api/partner-applications/mine")
      .then((res) => setApplications(res.data))
      .catch(() => setApplications([]));
  }, [session]);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function toggleEventType(type) {
    setForm((prev) => ({
      ...prev,
      eventTypes: prev.eventTypes.includes(type)
        ? prev.eventTypes.filter((t) => t !== type)
        : [...prev.eventTypes, type],
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await apiFetch("/api/partner-applications", {
        method: "POST",
        body: JSON.stringify(form),
      });
      window.location.href = res.url;
    } catch (error) {
      toast.error(error.message);
      setLoading(false);
    }
  }

  if (isPending) {
    return <div className="h-48 animate-pulse rounded-xl bg-secondary" />;
  }

  if (!session?.user) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <h2 className="text-xl font-bold">Ready to partner with us?</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Log in or create an account to submit your catering business application.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button asChild>
              <Link href="/register">Create account</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/login">Log in</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (session.user.role !== "customer") {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <h2 className="text-xl font-bold">Partner account active</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Your account already has partner or admin access.
          </p>
          <Button asChild className="mt-6">
            <Link href="/dashboard">Go to dashboard</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (applications === null) {
    return <div className="h-48 animate-pulse rounded-xl bg-secondary" />;
  }

  const active = applications.find((a) => ["pending_payment", "pending"].includes(a.status));

  if (active) {
    return (
      <Card>
        <CardContent className="p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold">{active.businessName}</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Submitted on {new Date(active.createdAt).toLocaleDateString()}
              </p>
            </div>
            <StatusBadge status={active.status === "pending_payment" ? "pending" : active.status} />
          </div>

          <dl className="mt-6 grid gap-3 text-sm sm:grid-cols-2">
            <div><dt className="text-muted-foreground">Fee</dt><dd className="font-semibold">{active.fee?.toLocaleString()} BDT</dd></div>
            <div><dt className="text-muted-foreground">Status</dt><dd>{active.status === "pending_payment" ? "Awaiting payment" : "Awaiting admin approval"}</dd></div>
            {active.paidAt && (
              <div><dt className="text-muted-foreground">Paid on</dt><dd>{new Date(active.paidAt).toLocaleDateString()}</dd></div>
            )}
            {active.rejectReason && (
              <div className="sm:col-span-2"><dt className="text-muted-foreground">Reason</dt><dd>{active.rejectReason}</dd></div>
            )}
          </dl>

          {active.status === "pending_payment" && active.paymentUrl && (
            <Button asChild className="mt-6">
              <a href={active.paymentUrl}>Complete payment</a>
            </Button>
          )}
          {active.status === "pending" && (
            <p className="mt-6 rounded-lg bg-secondary/60 p-4 text-sm text-muted-foreground">
              Your application has been received. Our admin team will review it and notify you once approved.
            </p>
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="p-8">
        <h2 className="text-xl font-bold">Apply to become a catering partner</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Tell us about your catering business. A one-time registration fee of{" "}
          <strong>{fee ? `${fee.toLocaleString()} BDT` : "..."}</strong> is required. After payment,
          our admin team will review and approve your application.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <Label htmlFor="businessName">Business name</Label>
            <Input
              id="businessName"
              name="businessName"
              value={form.businessName}
              onChange={handleChange}
              required
              minLength={3}
              maxLength={80}
              placeholder="e.g. Royal Catering House"
            />
          </div>

          <div>
            <Label htmlFor="description">Business description</Label>
            <textarea
              id="description"
              name="description"
              value={form.description}
              onChange={handleChange}
              required
              minLength={10}
              maxLength={1000}
              rows={4}
              className="mt-1 w-full rounded-lg border border-input bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              placeholder="Tell us about your catering services, experience, and specialties..."
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="contactNumber">Contact number</Label>
              <Input
                id="contactNumber"
                name="contactNumber"
                value={form.contactNumber}
                onChange={handleChange}
                placeholder="01XXXXXXXXX"
              />
            </div>
            <div>
              <Label htmlFor="address">Business address</Label>
              <Input
                id="address"
                name="address"
                value={form.address}
                onChange={handleChange}
                maxLength={200}
                placeholder="Dhaka, Bangladesh"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="image">Business image link (optional)</Label>
            <Input
              id="image"
              name="image"
              type="url"
              value={form.image}
              onChange={handleChange}
              placeholder="https://..."
            />
          </div>

          <div>
            <Label>Event types you cater</Label>
            <div className="mt-2 flex flex-wrap gap-2">
              {EVENT_TYPES.map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => toggleEventType(type)}
                  className={`rounded-full px-4 py-1.5 text-sm font-medium ${
                    form.eventTypes.includes(type)
                      ? "bg-primary text-primary-foreground"
                      : "bg-secondary hover:bg-secondary/70"
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Submitting..." : `Pay ${fee ? fee.toLocaleString() : ""} BDT and apply`}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
