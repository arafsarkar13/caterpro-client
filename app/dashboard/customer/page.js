"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import StatusBadge from "@/components/status-badge";

function StatCard({ label, value }) {
  return (
    <Card>
      <CardContent className="p-5">
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="mt-1 text-2xl font-bold">{value}</p>
      </CardContent>
    </Card>
  );
}

export default function CustomerOverview() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch("/api/stats/customer")
      .then((res) => setData(res.data))
      .catch((e) => setError(e.message));
  }, []);

  if (error) return <p className="text-destructive">{error}</p>;
  if (!data) return <p className="text-muted-foreground">Loading your dashboard...</p>;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Customer Dashboard</h1>
          <p className="text-sm text-muted-foreground">Track your bookings and payments.</p>
        </div>
        <Button asChild>
          <Link href="/dashboard/customer/packages">Explore Packages</Link>
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard label="Total bookings" value={data.totalBookings} />
        <StatCard label="Pending requests" value={data.pending} />
        <StatCard label="Confirmed / active" value={data.confirmed} />
        <StatCard label="Completed events" value={data.completed} />
        <StatCard label="Total paid (BDT)" value={data.totalPaid?.toLocaleString()} />
      </div>

      {data.awaitingPayment?.count > 0 && (
        <Card className="border-accent bg-accent/10">
          <CardContent className="p-5">
            <p className="font-semibold">
              {data.awaitingPayment.count} booking{data.awaitingPayment.count === 1 ? "" : "s"} completed and
              awaiting payment ({data.awaitingPayment.amount?.toLocaleString()} BDT)
            </p>
            <Button asChild size="sm" className="mt-3">
              <Link href="/dashboard/customer/bookings">Go to bookings</Link>
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Status distribution */}
      {data.statusDistribution?.length > 0 && (
        <Card>
          <CardContent className="p-6">
            <h2 className="font-semibold">Booking status overview</h2>
            <div className="mt-4 space-y-3">
              {data.statusDistribution.map((s) => {
                const max = Math.max(...data.statusDistribution.map((x) => x.count), 1);
                return (
                  <div key={s.status}>
                    <div className="flex justify-between text-sm">
                      <span className="capitalize">{s.status.replace(/_/g, " ")}</span>
                      <span className="text-muted-foreground">{s.count}</span>
                    </div>
                    <div className="mt-1 h-2 rounded-full bg-secondary">
                      <div
                        className="h-2 rounded-full bg-primary"
                        style={{ width: `${(s.count / max) * 100}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recent bookings */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Recent bookings</h2>
            <Button asChild variant="outline" size="sm">
              <Link href="/dashboard/customer/bookings">View all</Link>
            </Button>
          </div>
          {data.recent?.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">No bookings yet. Explore packages to get started.</p>
          ) : (
            <div className="mt-4 divide-y divide-border">
              {data.recent?.map((b) => (
                <Link
                  key={b._id}
                  href={`/dashboard/customer/bookings/${b._id}`}
                  className="flex items-center justify-between py-3 hover:bg-secondary/40"
                >
                  <div>
                    <p className="font-medium">{b.packageName}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(b.eventDate).toLocaleDateString()} · {b.guestCount} guests
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <StatusBadge status={b.status} />
                    <span className="text-sm font-semibold">{b.totalAmount?.toLocaleString()} BDT</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
