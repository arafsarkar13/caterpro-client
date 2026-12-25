"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import StatusBadge from "@/components/status-badge";

export default function TransactionDetailModal({ transactionId, onClose, bookingBase = "" }) {
  const [transaction, setTransaction] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!transactionId) return;
    setTransaction(null);
    setError("");
    apiFetch(`/api/payments/${transactionId}`)
      .then((res) => setTransaction(res.data))
      .catch((e) => setError(e.message));
  }, [transactionId]);

  if (!transactionId) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <Card className="w-full max-w-lg" onClick={(e) => e.stopPropagation()}>
        <CardContent className="p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-semibold">Transaction details</h2>
              <p className="mt-1 font-mono text-xs text-muted-foreground">{transaction?.tranId || "Loading..."}</p>
            </div>
            <Button variant="outline" size="sm" onClick={onClose}>Close</Button>
          </div>

          {error && <p className="mt-4 text-sm text-destructive">{error}</p>}
          {!transaction && !error && <p className="mt-4 text-sm text-muted-foreground">Loading transaction...</p>}

          {transaction && (
            <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
              <div><dt className="text-muted-foreground">Status</dt><dd><StatusBadge status={transaction.status} /></dd></div>
              <div><dt className="text-muted-foreground">Amount</dt><dd className="font-semibold">{transaction.amount?.toLocaleString()} {transaction.currency || "BDT"}</dd></div>
              <div><dt className="text-muted-foreground">Customer</dt><dd>{transaction.customerName}{transaction.customerEmail ? ` · ${transaction.customerEmail}` : ""}</dd></div>
              <div><dt className="text-muted-foreground">Manager</dt><dd>{transaction.managerName}</dd></div>
              <div className="sm:col-span-2"><dt className="text-muted-foreground">Package</dt><dd>{transaction.packageName}</dd></div>
              <div><dt className="text-muted-foreground">Method</dt><dd>{transaction.method || "-"}</dd></div>
              <div><dt className="text-muted-foreground">Created</dt><dd>{transaction.createdAt ? new Date(transaction.createdAt).toLocaleString() : "-"}</dd></div>
              <div><dt className="text-muted-foreground">Paid at</dt><dd>{transaction.paidAt ? new Date(transaction.paidAt).toLocaleString() : "-"}</dd></div>
              {transaction.bankTranId && <div><dt className="text-muted-foreground">Bank transaction</dt><dd className="font-mono text-xs">{transaction.bankTranId}</dd></div>}
              {transaction.valId && <div><dt className="text-muted-foreground">Validation ID</dt><dd className="font-mono text-xs">{transaction.valId}</dd></div>}
              {bookingBase && transaction.booking && (
                <div className="sm:col-span-2">
                  <Link href={`${bookingBase}/${transaction.booking}`} className="text-sm font-medium text-primary hover:underline">
                    View booking details →
                  </Link>
                </div>
              )}
            </dl>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
