"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Bell } from "lucide-react";
import { apiFetch } from "@/lib/api";

// Bell icon in the dashboard top bar with the latest notifications.
export default function NotificationsBell() {
  const [data, setData] = useState(null);
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    apiFetch("/api/notifications")
      .then(setData)
      .catch(() => {});
  }, []);

  useEffect(() => {
    function handleClick(event) {
      if (ref.current && !ref.current.contains(event.target)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  async function markAllRead() {
    await apiFetch("/api/notifications/read-all", { method: "PATCH" }).catch(() => {});
    setData((d) => (d ? { ...d, unread: 0, data: d.data.map((n) => ({ ...n, read: true })) } : d));
  }

  const unread = data?.unread || 0;

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="relative rounded-lg p-2 hover:bg-secondary"
        aria-label="Notifications"
      >
        <Bell className="h-5 w-5" />
        {unread > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-bold text-white">
            {unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 rounded-xl border border-border bg-card shadow-lg">
          <div className="flex items-center justify-between border-b border-border px-4 py-2">
            <p className="text-sm font-semibold">Notifications</p>
            {unread > 0 && (
              <button onClick={markAllRead} className="text-xs text-primary hover:underline">
                Mark all read
              </button>
            )}
          </div>
          <div className="max-h-80 overflow-y-auto">
            {data === null ? (
              <p className="p-4 text-sm text-muted-foreground">Loading...</p>
            ) : data.data.length === 0 ? (
              <p className="p-4 text-sm text-muted-foreground">No notifications yet.</p>
            ) : (
              data.data.map((n) => (
                <Link
                  key={n._id}
                  href={n.booking ? `/dashboard/customer/bookings/${n.booking}` : "#"}
                  onClick={() => setOpen(false)}
                  className={`block border-b border-border/60 px-4 py-3 text-sm last:border-0 hover:bg-secondary/60 ${
                    n.read ? "text-muted-foreground" : "font-medium"
                  }`}
                >
                  {n.message}
                  <span className="mt-1 block text-xs text-muted-foreground">
                    {new Date(n.createdAt).toLocaleString()}
                  </span>
                </Link>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
