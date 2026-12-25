"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import StatusBadge from "@/components/status-badge";
import TransactionDetailModal from "@/components/transaction-detail-modal";

const STATUSES = ["pending", "paid", "failed", "cancelled", "refunded"];
const selectClass = "h-9 rounded-lg border border-input bg-white px-2 text-sm";

export default function AdminTransactionsPage() {
  const [data, setData] = useState(null);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");
  const [selectedTransaction, setSelectedTransaction] = useState(null);

  function load(p = 1) {
    const params = new URLSearchParams({ page: p, limit: 10 });
    if (status) params.set("status", status);
    if (search) params.set("search", search);
    apiFetch(`/api/payments?${params}`)
      .then(setData)
      .catch((e) => setError(e.message));
  }

  useEffect(() => load(1), []);

  async function refund(t) {
    if (!window.confirm(`Mark transaction ${t.tranId} as refunded? Return the money through SSLCommerz separately.`)) return;
    try {
      await apiFetch(`/api/payments/${t._id}/refund`, { method: "PATCH" });
      load(page);
    } catch (e) {
      alert(e.message);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">Transactions</h1>
        {data && (
          <p className="text-sm text-muted-foreground">
            Total platform revenue: <strong>{data.totalRevenue?.toLocaleString()} BDT</strong>
          </p>
        )}
      </div>

      {data && (
        <div className="grid gap-4 sm:grid-cols-3">
          <Card><CardContent className="p-5"><p className="text-sm text-muted-foreground">Revenue received</p><p className="mt-1 text-2xl font-bold">{data.summary?.received?.toLocaleString()} BDT</p></CardContent></Card>
          <Card><CardContent className="p-5"><p className="text-sm text-muted-foreground">Awaiting payment</p><p className="mt-1 text-2xl font-bold">{data.summary?.pending?.toLocaleString()} BDT</p></CardContent></Card>
          <Card><CardContent className="p-5"><p className="text-sm text-muted-foreground">Awaiting count</p><p className="mt-1 text-2xl font-bold">{data.summary?.awaitingCount}</p></CardContent></Card>
        </div>
      )}

      {data?.awaitingPayment?.length > 0 && (
        <Card className="border-accent bg-accent/10">
          <CardContent className="p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="font-semibold">Completed bookings awaiting payment</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {data.summary?.awaitingCount} bookings · {data.summary?.pending?.toLocaleString()} BDT pending
                </p>
              </div>
              <Button asChild variant="outline" size="sm">
                <Link href="/dashboard/admin/bookings?awaiting=true">View all</Link>
              </Button>
            </div>
            <div className="mt-4 divide-y divide-border">
              {data.awaitingPayment.map((b) => (
                <div key={b._id} className="flex items-center justify-between py-2 text-sm">
                  <div>
                    <p className="font-medium">{b.packageName}</p>
                    <p className="text-xs text-muted-foreground">{b.customerName} · {b.managerName}</p>
                  </div>
                  <span className="font-semibold">{b.totalAmount?.toLocaleString()} BDT</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="p-4">
          <form
            onSubmit={(e) => { e.preventDefault(); setPage(1); load(1); }}
            className="flex flex-wrap gap-2"
          >
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Customer, manager or transaction ID..." className="max-w-xs" />
            <select value={status} onChange={(e) => setStatus(e.target.value)} className={selectClass}>
              <option value="">All statuses</option>
              {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <Button type="submit" variant="outline">Filter</Button>
          </form>
        </CardContent>
      </Card>

      {error && <p className="text-destructive">{error}</p>}
      {data === null && !error && <p className="text-muted-foreground">Loading transactions...</p>}
      {data?.data.length === 0 && (
        <p className="rounded-xl border border-dashed border-border p-10 text-center text-muted-foreground">No transactions found.</p>
      )}

      <Card>
        <CardContent className="overflow-x-auto p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-muted-foreground">
                <th className="px-5 py-3">Transaction ID</th>
                <th className="px-5 py-3">Customer</th>
                <th className="px-5 py-3">Manager</th>
                <th className="px-5 py-3">Package</th>
                <th className="px-5 py-3">Amount</th>
                <th className="px-5 py-3">Method</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {data?.data.map((t) => (
                <tr key={t._id}>
                  <td className="px-5 py-3 font-mono text-xs">{t.tranId}</td>
                  <td className="px-5 py-3">{t.customerName}</td>
                  <td className="px-5 py-3">{t.managerName}</td>
                  <td className="px-5 py-3">{t.packageName}</td>
                  <td className="px-5 py-3 font-semibold">{t.amount?.toLocaleString()} BDT</td>
                  <td className="px-5 py-3">{t.method || "-"}</td>
                  <td className="px-5 py-3"><StatusBadge status={t.status} /></td>
                  <td className="px-5 py-3 text-muted-foreground">{t.createdAt ? new Date(t.createdAt).toLocaleDateString() : "-"}</td>
                  <td className="px-5 py-3">
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => setSelectedTransaction(t._id)}>View</Button>
                      {t.status === "paid" && (
                        <Button variant="outline" size="sm" onClick={() => refund(t)}>Refund</Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {data && data.pages > 1 && (
        <div className="flex justify-center gap-2">
          {Array.from({ length: data.pages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              onClick={() => { setPage(p); load(p); }}
              className={`rounded-lg border border-border px-3 py-1.5 text-sm font-medium ${p === data.page ? "bg-primary text-primary-foreground" : "hover:bg-secondary"}`}
            >
              {p}
            </button>
          ))}
        </div>
      )}

      <TransactionDetailModal
        transactionId={selectedTransaction}
        onClose={() => setSelectedTransaction(null)}
        bookingBase="/dashboard/admin/bookings"
      />
    </div>
  );
}
