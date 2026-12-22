"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "react-toastify";
import { apiFetch } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function WishlistPage() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState("");

  function load() {
    apiFetch("/api/wishlist")
      .then((res) => setItems(res.data))
      .catch((e) => setError(e.message));
  }

  useEffect(load, []);

  async function remove(packageId) {
    try {
      await apiFetch(`/api/wishlist/${packageId}`, { method: "DELETE" });
      setItems((prev) => prev.filter((item) => String(item.package) !== packageId));
      toast.success("Removed from wishlist");
    } catch (e) {
      toast.error(e.message);
    }
  }

  if (error) return <p className="text-destructive">{error}</p>;
  if (items === null) return <p className="text-muted-foreground">Loading your wishlist...</p>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">My Wishlist</h1>
          <p className="text-sm text-muted-foreground">Packages you saved for later.</p>
        </div>
        <Button asChild variant="outline">
          <Link href="/packages">Explore packages</Link>
        </Button>
      </div>

      {items.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border p-10 text-center text-muted-foreground">
          Your wishlist is empty. Save packages you like from the package details page.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <Card key={item._id} className="overflow-hidden">
              {item.packageImage && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.packageImage} alt={item.packageName} className="h-40 w-full object-cover" />
              )}
              <CardContent className="p-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-accent">
                  {item.categoryName || "Catering"}
                </p>
                <h2 className="mt-1 text-lg font-semibold">{item.packageName}</h2>
                <div className="mt-3 flex items-center justify-between text-sm">
                  <span className="font-bold text-primary">
                    {item.pricePerPerson?.toLocaleString()} BDT <span className="font-normal text-muted-foreground">/ person</span>
                  </span>
                  <span className="text-muted-foreground">min {item.minGuests} guests</span>
                </div>
                <div className="mt-4 flex gap-2">
                  <Button asChild size="sm" className="flex-1">
                    <Link href={`/packages/${item.package}`}>View details</Link>
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => remove(String(item.package))}
                  >
                    Remove
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
