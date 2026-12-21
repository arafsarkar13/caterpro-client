"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import StatusBadge from "@/components/status-badge";

export default function AdminManagerDetailPage() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch(`/api/admin/managers/${id}`)
      .then((res) => setData(res.data))
      .catch((e) => setError(e.message));
  }, [id]);

  if (error) return <p className="text-destructive">{error}</p>;
  if (!data) return <p className="text-muted-foreground">Loading manager...</p>;

  const { user, business, packages, bookings } = data;

  return (
    <div className="space-y-8">
      <div>
        <Link href="/dashboard/admin/managers" className="text-sm text-primary hover:underline">← All managers</Link>
        <h1 className="mt-1 text-2xl font-bold">{business?.businessName || user.name}</h1>
        <p className="text-sm text-muted-foreground">
          {user.name} · {user.email} · {user.phone || "no phone"} · joined {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : ""}
        </p>
        {business?.description && <p className="mt-2 text-sm text-muted-foreground">{business.description}</p>}
        {(business?.contactNumber || business?.address) && (
          <p className="mt-1 text-sm text-muted-foreground">
            {[business.contactNumber, business.address].filter(Boolean).join(" · ")}
          </p>
        )}
      </div>

      <div>
        <h2 className="text-xl font-bold">Packages ({packages.length})</h2>
        {packages.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">No packages.</p>
        ) : (
          <div className="mt-4 grid gap-4">
            {packages.map((p) => (
              <Card key={p._id}>
                <CardContent className="flex items-center justify-between p-4">
                  <div>
                    <p className="font-medium">{p.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {p.category?.name} · {p.pricePerPerson?.toLocaleString()} BDT/person · {p.menuItems?.length} items
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${p.isVisible ? "bg-green-100 text-green-800" : "bg-gray-200 text-gray-600"}`}>
                      {p.isVisible ? "Visible" : "Hidden"}
                    </span>
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${p.isAvailable ? "bg-blue-100 text-blue-800" : "bg-gray-200 text-gray-600"}`}>
                      {p.isAvailable ? "Available" : "Paused"}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <div>
        <h2 className="text-xl font-bold">Recent bookings ({bookings.length})</h2>
        {bookings.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">No bookings.</p>
        ) : (
          <div className="mt-4 grid gap-3">
            {bookings.map((b) => (
              <Card key={b._id}>
                <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
                  <div>
                    <p className="font-medium">{b.packageName}</p>
                    <p className="text-sm text-muted-foreground">
                      {b.customerName} · {new Date(b.eventDate).toLocaleDateString()} · {b.guestCount} guests · {b.totalAmount?.toLocaleString()} BDT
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
