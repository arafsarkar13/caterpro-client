"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function ManagerPackagesPage() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState("");

  function load() {
    apiFetch("/api/packages/mine")
      .then((res) => setItems(res.data))
      .catch((e) => setError(e.message));
  }

  useEffect(load, []);

  async function remove(id) {
    if (!window.confirm("Remove this package? Packages with bookings are hidden instead of deleted.")) return;
    try {
      await apiFetch(`/api/packages/${id}`, { method: "DELETE" });
      load();
    } catch (e) {
      alert(e.message);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">My Packages</h1>
        <Button asChild>
          <Link href="/dashboard/manager/packages/new">New Package</Link>
        </Button>
      </div>

      {error && <p className="text-destructive">{error}</p>}
      {items === null && !error && <p className="text-muted-foreground">Loading packages...</p>}
      {items?.length === 0 && (
        <p className="rounded-xl border border-dashed border-border p-10 text-center text-muted-foreground">
          No packages yet. Create your first catering package.
        </p>
      )}

      <div className="grid gap-4">
        {items?.map((p) => (
          <Card key={p._id}>
            <CardContent className="flex flex-wrap items-center justify-between gap-4 p-5">
              <div className="flex items-center gap-4">
                {p.images?.[0] && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.images[0]} alt="" className="h-16 w-16 rounded-lg object-cover" />
                )}
                <div>
                  <p className="font-semibold">{p.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {p.category?.name} · {p.pricePerPerson?.toLocaleString()} BDT/person · min {p.minGuests} guests ·{" "}
                    {p.menuItems?.length} menu items
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${p.isAvailable ? "bg-green-100 text-green-800" : "bg-gray-200 text-gray-600"}`}>
                  {p.isAvailable ? "Available" : "Paused"}
                </span>
                <Button asChild variant="outline" size="sm">
                  <Link href={`/dashboard/manager/packages/${p._id}`}>Edit</Link>
                </Button>
                <Button variant="ghost" size="sm" className="text-destructive" onClick={() => remove(p._id)}>
                  Remove
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
