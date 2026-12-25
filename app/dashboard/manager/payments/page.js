"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import StatusBadge from "@/components/status-badge";
import TransactionDetailModal from "@/components/transaction-detail-modal";

export default function ManagerPaymentsPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [selectedTransaction, setSelectedTransaction] = useState(null);

  useEffect(() => {
    apiFetch("/api/payments/manager")
      .then((res) => setData(res))
      .catch((e) => setError(e.message));
  }, []);

  if (error) return <p className="text-destructive">{error}</p>;
  if (!data) return <p className="text-muted-foreground">Loading payments...</p>;

  const { summary, data: transactions, awaitingPayment } = data;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Payments & Revenue</h1>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card><CardContent className="p-5"><p className="text-sm text-muted-foreground">Revenue received</p><p className="mt-1 text-2xl font-bold">{summary.received?.toLocaleString()} BDT</p></CardContent></Card>
        <Card><CardContent className="p-5"><p className="text-sm text-muted-foreground">Awaiting payment</p><p className="mt-1 text-2xl font-bold">{summary.pending?.toLocaleString()} BDT</p></CardContent></Card>
        <Card><CardContent className="p-5"><p className="text-sm text-muted-foreground">Awaiting count</p><p className="mt-1 text-2xl font-bold">{summary.awaitingCount}</p></CardContent></Card>
      </div>

      {/* Completed bookings waiting for the customer to pay */}
      <Card>
        <CardContent className="p-6">
          <h2 className="font-semibold">Completed bookings awaiting payment</h2>
          {awaitingPayment?.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">All completed events have been paid.</p>
          ) : (
            <div className="mt-4 divide-y divide-border">
              {awaitingPayment?.map((b) => (
                <div key={b._id} className="flex items-center justify-between py-2 text-sm">
                  <div>
                    <p className="font-medium">{b.packageName}</p>
                    <p className="text-xs text-muted-foreground">{b.customerName} · completed {b.completedAt ? new Date(b.completedAt).toLocaleDateString() : ""}</p>
                  </div>
                  <span className="font-semibold">{b.totalAmount?.toLocaleString()} BDT</span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Transactions */}
      <Card>
        <CardContent className="p-6">
          <h2 className="font-semibold">Transactions</h2>
          {transactions?.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">No transactions yet.</p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-muted-foreground">
                    <th className="pb-2 pr-4">Transaction</th>
                    <th className="pb-2 pr-4">Customer</th>
                    <th className="pb-2 pr-4">Package</th>
                    <th className="pb-2 pr-4">Amount</th>
                    <th className="pb-2 pr-4">Method</th>
                    <th className="pb-2 pr-4">Status</th>
                    <th className="pb-2"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {transactions?.map((t) => (
                    <tr key={t._id}>
                      <td className="py-2 pr-4">{t.tranId}</td>
                      <td className="py-2 pr-4">{t.customerName}</td>
                      <td className="py-2 pr-4">{t.packageName}</td>
                      <td className="py-2 pr-4 font-semibold">{t.amount?.toLocaleString()} BDT</td>
                      <td className="py-2 pr-4">{t.method || "-"}</td>
                      <td className="py-2"><StatusBadge status={t.status} /></td>
                      <td className="py-2"><Button variant="outline" size="sm" onClick={() => setSelectedTransaction(t._id)}>View</Button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <TransactionDetailModal
        transactionId={selectedTransaction}
        onClose={() => setSelectedTransaction(null)}
        bookingBase="/dashboard/manager/bookings"
      />
    </div>
  );
}
