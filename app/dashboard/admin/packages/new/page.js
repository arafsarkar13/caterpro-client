"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import PackageForm from "@/components/package-form";

const selectClass =
  "h-11 w-full rounded-lg border border-input bg-white px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export default function NewAdminPackagePage() {
  const [managers, setManagers] = useState(null);
  const [managerId, setManagerId] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch("/api/admin/managers")
      .then((res) => setManagers(res.data || []))
      .catch((e) => setError(e.message));
  }, []);

  const activeManagers = (managers || []).filter((m) => m.isActive !== false);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">New Package</h1>
        <p className="text-sm text-muted-foreground">Create a package on behalf of an approved catering manager.</p>
      </div>

      {error && <p className="text-destructive">{error}</p>}
      {managers === null && !error && <p className="text-muted-foreground">Loading managers...</p>}
      {activeManagers.length === 0 && managers !== null && (
        <p className="rounded-xl border border-dashed border-border p-10 text-center text-muted-foreground">
          No active managers are available. Authorize a manager first.
        </p>
      )}

      {activeManagers.length > 0 && (
        <div className="rounded-xl border border-border bg-card p-4">
          <label className="text-sm font-medium" htmlFor="packageManager">Package owner</label>
          <select
            id="packageManager"
            value={managerId}
            onChange={(e) => setManagerId(e.target.value)}
            className={`${selectClass} mt-2`}
          >
            <option value="">Choose a manager</option>
            {activeManagers.map((m) => (
              <option key={m.id || m._id} value={m.id || m._id}>
                {m.businessName || m.name} ({m.email})
              </option>
            ))}
          </select>
        </div>
      )}

      {managerId && <PackageForm mode="admin-new" managerId={managerId} redirectTo="/dashboard/admin/packages" />}
    </div>
  );
}
