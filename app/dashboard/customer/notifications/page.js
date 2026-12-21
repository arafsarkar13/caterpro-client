"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "react-toastify";
import { apiFetch } from "@/lib/api";
import { Button } from "@/components/ui/button";

export default function NotificationsPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch("/api/notifications")
      .then(setData)
      .catch((e) => setError(e.message));
  }, []);

  async function markAllRead() {
    await apiFetch("/api/notifications/read-all", { method: "PATCH" }).catch(() => {});
    setData((d) => (d ? { ...d, unread: 0, data: d.data.map((n) => ({ ...n, read: true })) } : d));
    toast.success("All notifications marked as read");
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Notifications</h1>
        {data?.unread > 0 && (
          <Button variant="outline" size="sm" onClick={markAllRead}>
            Mark all read
          </Button>
        )}
      </div>

      {error && <p className="text-destructive">{error}</p>}
      {data === null && !error && <p className="text-muted-foreground">Loading...</p>}
      {data?.data.length === 0 && (
        <p className="rounded-xl border border-dashed border-border p-10 text-center text-muted-foreground">
          No notifications yet.
        </p>
      )}

      <div className="divide-y divide-border rounded-xl border border-border bg-card">
        {data?.data.map((n) => (
          <Link
            key={n._id}
            href={n.booking ? `/dashboard/customer/bookings/${n.booking}` : "#"}
            className={`block px-5 py-4 hover:bg-secondary/50 ${n.read ? "opacity-60" : ""}`}
          >
            <p className="text-sm">{n.message}</p>
            <p className="mt-1 text-xs text-muted-foreground">{new Date(n.createdAt).toLocaleString()}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
