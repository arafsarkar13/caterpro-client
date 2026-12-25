"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function AdminPackagesPage() {
  const [data, setData] = useState(null);
  const [search, setSearch] = useState("");
  const [visibility, setVisibility] = useState("");
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");

  function load(p = 1) {
    const params = new URLSearchParams({ page: p, limit: 10 });
    if (search) params.set("search", search);
    if (visibility) params.set("visibility", visibility);
    apiFetch(`/api/packages/admin/all?${params}`)
      .then(setData)
      .catch((e) => setError(e.message));
  }

  useEffect(() => {
    load(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function toggleVisibility(pkg) {
    try {
      await apiFetch(`/api/packages/${pkg._id}/visibility`, {
        method: "PATCH",
        body: JSON.stringify({ isVisible: !pkg.isVisible }),
      });
      load(page);
    } catch (e) {
      alert(e.message);
    }
  }

  async function remove(pkg) {
    if (!window.confirm(`Remove "${pkg.name}"? Packages with bookings are hidden instead of deleted.`)) return;
    try {
      await apiFetch(`/api/packages/${pkg._id}`, { method: "DELETE" });
      load(page);
    } catch (e) {
      alert(e.message);
    }
  }

  const selectClass = "h-9 rounded-lg border border-input bg-white px-2 text-sm";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">All Packages</h1>
        <Button asChild>
          <Link href="/dashboard/admin/packages/new">New Package</Link>
        </Button>
      </div>

      <form
        onSubmit={(e) => { e.preventDefault(); setPage(1); load(1); }}
        className="flex flex-wrap gap-2"
      >
        <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search package name..." className="max-w-xs" />
        <select value={visibility} onChange={(e) => { setVisibility(e.target.value); }} className={selectClass}>
          <option value="">All visibility</option>
          <option value="visible">Visible</option>
          <option value="hidden">Hidden</option>
        </select>
        <Button type="submit" variant="outline">Filter</Button>
      </form>

      {error && <p className="text-destructive">{error}</p>}
      {data === null && !error && <p className="text-muted-foreground">Loading packages...</p>}
      {data?.data.length === 0 && (
        <p className="rounded-xl border border-dashed border-border p-10 text-center text-muted-foreground">No packages found.</p>
      )}

      <Card>
        <CardContent className="overflow-x-auto p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-muted-foreground">
                <th className="px-5 py-3">Package</th>
                <th className="px-5 py-3">Category</th>
                <th className="px-5 py-3">Manager</th>
                <th className="px-5 py-3">Price / person</th>
                <th className="px-5 py-3">Min guests</th>
                <th className="px-5 py-3">Availability</th>
                <th className="px-5 py-3">Visibility</th>
                <th className="px-5 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {data?.data.map((p) => (
                <tr key={p._id}>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      {p.images?.[0] && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={p.images[0]} alt="" className="h-10 w-10 rounded object-cover" />
                      )}
                      <span className="font-medium">{p.name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3">{p.category?.name || "-"}</td>
                  <td className="px-5 py-3">{p.managerName}</td>
                  <td className="px-5 py-3">{p.pricePerPerson?.toLocaleString()} BDT</td>
                  <td className="px-5 py-3">{p.minGuests}</td>
                  <td className="px-5 py-3">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${p.isAvailable ? "bg-blue-100 text-blue-800" : "bg-gray-200 text-gray-600"}`}>
                      {p.isAvailable ? "Available" : "Paused"}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${p.isVisible ? "bg-green-100 text-green-800" : "bg-gray-200 text-gray-600"}`}>
                      {p.isVisible ? "Visible" : "Hidden"}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex flex-wrap gap-2">
                      <Button asChild variant="outline" size="sm">
                        <Link href={`/dashboard/admin/packages/${p._id}`}>Edit</Link>
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => toggleVisibility(p)}>
                        {p.isVisible ? "Hide" : "Show"}
                      </Button>
                      <Button variant="ghost" size="sm" className="text-destructive" onClick={() => remove(p)}>
                        Remove
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {data && (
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
    </div>
  );
}
