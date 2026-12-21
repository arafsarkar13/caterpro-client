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

export default function ManagerOverview() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch("/api/stats/manager")
      .then((res) => setData(res.data))
      .catch((e) => setError(e.message));
  }, []);

  if (error) return <p className="text-destructive">{error}</p>;
  if (!data) return <p className="text-muted-foreground">Loading your dashboard...</p>;

  const maxMonth = Math.max(...(data.monthlyRevenue || []).map((m) => m.revenue), 1);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Manager Dashboard</h1>
          <p className="text-sm text-muted-foreground">Manage packages, bookings and revenue.</p>
        </div>
        <Button asChild>
          <Link href="/dashboard/manager/packages/new">New Package</Link>
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total packages" value={data.totalPackages} />
        <StatCard label="Booking requests" value={data.totalBookingRequests} />
        <StatCard label="Confirmed / active" value={data.confirmed} />
        <StatCard label="Completed events" value={data.completed} />
        <StatCard label="Total revenue (BDT)" value={data.totalRevenue?.toLocaleString()} />
        <StatCard label="Successful transactions" value={data.successfulTransactions} />
        <StatCard label="Awaiting payment" value={data.completedAwaitingPayment?.count || 0} />
        <StatCard label="Awaiting amount (BDT)" value={data.completedAwaitingPayment?.amount?.toLocaleString()} />
      </div>

      {/* Monthly revenue chart (simple CSS bars - no chart library needed) */}
      {data.monthlyRevenue?.length > 0 && (
        <Card>
          <CardContent className="p-6">
            <h2 className="font-semibold">Monthly revenue</h2>
            <div className="mt-6 flex h-40 items-end gap-3">
              {data.monthlyRevenue.slice(-8).map((m) => (
                <div key={m.label} className="flex flex-1 flex-col items-center gap-1">
                  <span className="text-xs text-muted-foreground">{m.revenue.toLocaleString()}</span>
                  <div
                    className="w-full rounded-t bg-primary"
                    style={{ height: `${Math.max((m.revenue / maxMonth) * 100, 4)}%` }}
                    title={`${m.label}: ${m.revenue} BDT`}
                  />
                  <span className="text-xs text-muted-foreground">{m.label.slice(5)}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Status distribution */}
        <Card>
          <CardContent className="p-6">
            <h2 className="font-semibold">Booking status overview</h2>
            <div className="mt-4 space-y-3">
              {data.statusDistribution?.map((s) => {
                const max = Math.max(...data.statusDistribution.map((x) => x.count), 1);
                return (
                  <div key={s.status}>
                    <div className="flex justify-between text-sm">
                      <span className="capitalize">{s.status.replace(/_/g, " ")}</span>
                      <span className="text-muted-foreground">{s.count}</span>
                    </div>
                    <div className="mt-1 h-2 rounded-full bg-secondary">
                      <div className="h-2 rounded-full bg-primary" style={{ width: `${(s.count / max) * 100}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Awaiting payment list */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">Completed - awaiting payment</h2>
              <Button asChild variant="outline" size="sm">
                <Link href="/dashboard/manager/payments">Payments</Link>
              </Button>
            </div>
            {data.completedAwaitingPayment?.list?.length === 0 ? (
              <p className="mt-4 text-sm text-muted-foreground">Nothing waiting for payment.</p>
            ) : (
              <ul className="mt-4 divide-y divide-border">
                {data.completedAwaitingPayment?.list?.map((b) => (
                  <li key={b._id} className="flex items-center justify-between py-2 text-sm">
                    <div>
                      <p className="font-medium">{b.packageName}</p>
                      <p className="text-xs text-muted-foreground">{b.customerName}</p>
                    </div>
                    <span className="font-semibold">{b.totalAmount?.toLocaleString()} BDT</span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
