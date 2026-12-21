"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function AdminManagersPage() {
  const [items, setItems] = useState(null);
  const [search, setSearch] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  function load(q = "") {
    apiFetch(`/api/admin/managers${q ? `?search=${encodeURIComponent(q)}` : ""}`)
      .then((res) => setItems(res.data))
      .catch((e) => setError(e.message));
  }

  useEffect(() => load(), []);

  async function authorize(e) {
    e.preventDefault();
    setError(""); setMessage("");
    try {
      const res = await apiFetch("/api/admin/managers", { method: "POST", body: JSON.stringify({ email }) });
      setMessage(res.message);
      setEmail("");
      load(search);
    } catch (err) {
      setError(err.message);
    }
  }

  async function toggleStatus(manager) {
    try {
      await apiFetch(`/api/admin/users/${manager.id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: manager.isActive === false }),
      });
      load(search);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Catering Managers</h1>

      {/* Authorize a new manager by email (they must register first) */}
      <Card>
        <CardContent className="p-5">
          <h2 className="font-semibold">Authorize a manager</h2>
          <p className="text-sm text-muted-foreground">
            The person must register a normal account first. Enter their email to give them the manager role.
          </p>
          <form onSubmit={authorize} className="mt-3 flex gap-2">
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="manager@email.com" required />
            <Button type="submit">Authorize</Button>
          </form>
          {message && <p className="mt-2 text-sm text-green-700">{message}</p>}
        </CardContent>
      </Card>

      <form
        onSubmit={(e) => { e.preventDefault(); load(search); }}
        className="flex gap-2"
      >
        <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or email..." />
        <Button type="submit" variant="outline">Search</Button>
      </form>

      {error && <p className="text-destructive">{error}</p>}
      {items === null && !error && <p className="text-muted-foreground">Loading managers...</p>}
      {items?.length === 0 && (
        <p className="rounded-xl border border-dashed border-border p-10 text-center text-muted-foreground">No managers found.</p>
      )}

      <div className="grid gap-4">
        {items?.map((m) => (
          <Card key={m._id || m.id}>
            <CardContent className="flex flex-wrap items-center justify-between gap-4 p-5">
              <div>
                <div className="flex items-center gap-3">
                  <Link href={`/dashboard/admin/managers/${m.id || m._id}`} className="font-semibold text-primary hover:underline">
                    {m.businessName || m.name}
                  </Link>
                  {m.isActive === false && <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-800">Deactivated</span>}
                </div>
                <p className="text-sm text-muted-foreground">
                  {m.name} · {m.email} · {m.packageCount} packages · {m.bookingCount} bookings
                </p>
                {m.businessName && <p className="text-sm text-muted-foreground">Business: {m.businessName}</p>}
              </div>
              <Button variant="outline" size="sm" onClick={() => toggleStatus(m)}>
                {m.isActive === false ? "Activate" : "Deactivate"}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
