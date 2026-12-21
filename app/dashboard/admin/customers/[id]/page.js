"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import StatusBadge from "@/components/status-badge";

export default function AdminUserDetailPage() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch(`/api/admin/users/${id}`)
      .then((res) => setData(res.data))
      .catch((e) => setError(e.message));
  }, [id]);

  if (error) return <p className="text-destructive">{error}</p>;
  if (!data) return <p className="text-muted-foreground">Loading customer...</p>;

  const { user, bookings } = data;

  return (
    <div className="space-y-8">
      <div>
        <Link href="/dashboard/admin/customers" className="text-sm text-primary hover:underline">← All customers</Link>
        <h1 className="mt-1 text-2xl font-bold">{user.name}</h1>
        <p className="text-sm text-muted-foreground">
          {user.email} · {user.phone || "no phone"} · role: {user.role} · joined {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : ""}
        </p>
      </div>

      <div>
        <h2 className="text-xl font-bold">Bookings ({bookings.length})</h2>
        {bookings.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">No bookings yet.</p>
        ) : (
          <div className="mt-4 grid gap-3">
            {bookings.map((b) => (
              <Card key={b._id}>
                <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
                  <div>
                    <p className="font-medium">{b.packageName}</p>
                    <p className="text-sm text-muted-foreground">
                      {b.managerName} · {new Date(b.eventDate).toLocaleDateString()} · {b.totalAmount?.toLocaleString()} BDT
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={b.status} />
                    <StatusBadge status={b.paymentStatus} />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
