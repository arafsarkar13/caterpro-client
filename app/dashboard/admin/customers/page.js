"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const ROLES = ["customer", "manager", "admin"];
const selectClass =
  "h-9 rounded-lg border border-input bg-white px-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export default function AdminCustomersPage() {
  const [data, setData] = useState(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");

  function load(p = 1, q = search) {
    const params = new URLSearchParams({ page: p, limit: 10 });
    if (q) params.set("search", q);
    apiFetch(`/api/admin/customers?${params}`)
      .then(setData)
      .catch((e) => setError(e.message));
  }

  useEffect(() => load(1, ""), []);

  async function changeRole(user, role) {
    try {
      await apiFetch(`/api/admin/users/${user.id}/role`, { method: "PATCH", body: JSON.stringify({ role }) });
      load(page);
    } catch (e) {
      alert(e.message);
    }
  }

  async function toggleStatus(user) {
    try {
      await apiFetch(`/api/admin/users/${user.id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: user.isActive === false }),
      });
      load(page);
    } catch (e) {
      alert(e.message);
    }
  }

  const hrefFor = (p) => `#${p}`; // pagination is handled by state, links just trigger via onClick below

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Customers</h1>

      <form
        onSubmit={(e) => { e.preventDefault(); setPage(1); load(1, search); }}
        className="flex gap-2"
      >
        <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or email..." />
        <Button type="submit" variant="outline">Search</Button>
      </form>

      {error && <p className="text-destructive">{error}</p>}
      {data === null && !error && <p className="text-muted-foreground">Loading customers...</p>}
      {data?.data.length === 0 && (
        <p className="rounded-xl border border-dashed border-border p-10 text-center text-muted-foreground">No customers found.</p>
      )}

      <Card>
        <CardContent className="overflow-x-auto p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-muted-foreground">
                <th className="px-5 py-3">Name</th>
                <th className="px-5 py-3">Email</th>
                <th className="px-5 py-3">Phone</th>
                <th className="px-5 py-3">Role</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Joined</th>
                <th className="px-5 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {data?.data.map((u) => (
                <tr key={u.id || u._id}>
                  <td className="px-5 py-3 font-medium">
                    <Link href={`/dashboard/admin/customers/${u.id || u._id}`} className="text-primary hover:underline">{u.name}</Link>
                  </td>
                  <td className="px-5 py-3">{u.email}</td>
                  <td className="px-5 py-3">{u.phone || "-"}</td>
                  <td className="px-5 py-3">
                    <select value={u.role} onChange={(e) => changeRole(u, e.target.value)} className={selectClass}>
                      {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                    </select>
                  </td>
                  <td className="px-5 py-3">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${u.isActive === false ? "bg-red-100 text-red-800" : "bg-green-100 text-green-800"}`}>
                      {u.isActive === false ? "Deactivated" : "Active"}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-muted-foreground">{u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "-"}</td>
                  <td className="px-5 py-3">
                    <Button variant="outline" size="sm" onClick={() => toggleStatus(u)}>
                      {u.isActive === false ? "Activate" : "Deactivate"}
                    </Button>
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
    </div>
  );
}
