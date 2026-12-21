"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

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

export default function AdminOverview() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch("/api/stats/admin")
      .then((res) => setData(res.data))
      .catch((e) => setError(e.message));
  }, []);

  if (error) return <p className="text-destructive">{error}</p>;
  if (!data) return <p className="text-muted-foreground">Loading admin dashboard...</p>;

  const maxMonth = Math.max(...(data.monthlyRevenue || []).map((m) => m.revenue), 1);

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold">Admin Dashboard</h1>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
        <StatCard label="Customers" value={data.totalCustomers} />
        <StatCard label="Managers" value={data.totalManagers} />
        <StatCard label="Packages" value={data.totalPackages} />
        <StatCard label="Bookings" value={data.totalBookings} />
        <StatCard label="Completed events" value={data.totalCompletedEvents} />
        <StatCard label="Revenue (BDT)" value={data.totalRevenue?.toLocaleString()} />
      </div>

      {/* Monthly revenue */}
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
            <h2 className="font-semibold">Booking status distribution</h2>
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

        {/* Transaction status + popular packages + bookings per manager */}
        <div className="space-y-6">
          <Card>
            <CardContent className="p-6">
              <h2 className="font-semibold">Transactions by status</h2>
              <div className="mt-4 space-y-2 text-sm">
                {data.transactionStatus?.map((t) => (
                  <div key={t.status} className="flex justify-between">
                    <span className="capitalize">{t.status}</span>
                    <span className="text-muted-foreground">{t.count} · {t.amount?.toLocaleString()} BDT</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <h2 className="font-semibold">Most popular packages</h2>
              {data.popularPackages?.length === 0 ? (
                <p className="mt-3 text-sm text-muted-foreground">No bookings yet.</p>
              ) : (
                <ul className="mt-3 space-y-2 text-sm">
                  {data.popularPackages?.map((p) => (
                    <li key={p.id} className="flex justify-between">
                      <span>{p.name}</span>
                      <span className="text-muted-foreground">{p.bookings} bookings</span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <h2 className="font-semibold">Bookings per manager</h2>
              {data.bookingsPerManager?.length === 0 ? (
                <p className="mt-3 text-sm text-muted-foreground">No bookings yet.</p>
              ) : (
                <ul className="mt-3 space-y-2 text-sm">
                  {data.bookingsPerManager?.slice(0, 5).map((m) => (
                    <li key={m.id} className="flex justify-between">
                      <span>{m.name}</span>
                      <span className="text-muted-foreground">{m.bookings} bookings · {m.revenue?.toLocaleString()} BDT</span>
                    </li>
                  ))}
                </ul>
              )}
              <Button asChild variant="outline" size="sm" className="mt-4">
                <Link href="/dashboard/admin/managers">Manage managers</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Awaiting payment */}
      {data.awaitingPayment?.count > 0 && (
        <Card className="border-accent bg-accent/10">
          <CardContent className="p-6">
            <h2 className="font-semibold">Completed bookings awaiting payment</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {data.awaitingPayment.count} bookings · {data.awaitingPayment.amount?.toLocaleString()} BDT pending
            </p>
            <ul className="mt-3 space-y-1 text-sm">
              {data.awaitingPayment.list?.slice(0, 5).map((b) => (
                <li key={b._id} className="flex justify-between">
                  <span>{b.packageName} — {b.customerName}</span>
                  <span className="font-semibold">{b.totalAmount?.toLocaleString()} BDT</span>
                </li>
              ))}
            </ul>
            <Button asChild variant="outline" size="sm" className="mt-4">
              <Link href="/dashboard/admin/bookings?awaiting=true">View all</Link>
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
