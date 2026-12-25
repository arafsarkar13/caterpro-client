"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import StatusBadge from "@/components/status-badge";

const selectClass = "h-9 rounded-lg border border-input bg-white px-2 text-sm";

function currentMonth() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

function shiftMonth(month, delta) {
  const [year, m] = month.split("-").map(Number);
  const date = new Date(Date.UTC(year, m - 1 + delta, 1));
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
}

function monthLabel(month) {
  const [year, m] = month.split("-").map(Number);
  return new Date(Date.UTC(year, m - 1, 1)).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

function dateKey(dateString) {
  return new Date(dateString).toISOString().slice(0, 10);
}

export default function EventCalendar({ calendarPath, eventHref = "", eventHrefFor = null, showManagerFilter = false }) {
  const [month, setMonth] = useState(currentMonth());
  const [manager, setManager] = useState("");
  const [managers, setManagers] = useState([]);
  const [bookings, setBookings] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!showManagerFilter) return;
    apiFetch("/api/admin/managers")
      .then((res) => setManagers(res.data || []))
      .catch(() => {});
  }, [showManagerFilter]);

  useEffect(() => {
    setBookings(null);
    setError("");
    const params = new URLSearchParams({ month });
    if (manager) params.set("manager", manager);
    apiFetch(`${calendarPath}?${params}`)
      .then((res) => setBookings(res.data))
      .catch((e) => setError(e.message));
  }, [month, manager, calendarPath]);

  const eventsByDay = useMemo(() => {
    const map = new Map();
    for (const booking of bookings || []) {
      const key = dateKey(booking.eventDate);
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(booking);
    }
    return map;
  }, [bookings]);

  const calendarDays = useMemo(() => {
    const [year, m] = month.split("-").map(Number);
    const first = new Date(Date.UTC(year, m - 1, 1));
    const daysInMonth = new Date(Date.UTC(year, m, 0)).getUTCDate();
    const startWeekday = first.getUTCDay();

    const cells = [];
    for (let i = 0; i < startWeekday; i++) cells.push(null);
    for (let day = 1; day <= daysInMonth; day++) cells.push(day);
    return cells;
  }, [month]);

  const upcoming = useMemo(() => {
    return [...(bookings || [])]
      .filter((b) => new Date(b.eventDate) >= new Date())
      .sort((a, b) => new Date(a.eventDate) - new Date(b.eventDate))
      .slice(0, 5);
  }, [bookings]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Event Calendar</h1>
          <p className="text-sm text-muted-foreground">
            Upcoming confirmed events and their schedules.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {showManagerFilter && (
            <select value={manager} onChange={(e) => setManager(e.target.value)} className={selectClass}>
              <option value="">All managers</option>
              {managers.map((m) => (
                <option key={m.id || m._id} value={m.id || m._id}>
                  {m.businessName || m.name}
                </option>
              ))}
            </select>
          )}
          <Button variant="outline" size="sm" onClick={() => setMonth(shiftMonth(month, -1))}>
            Previous
          </Button>
          <span className="min-w-[140px] text-center font-semibold">{monthLabel(month)}</span>
          <Button variant="outline" size="sm" onClick={() => setMonth(shiftMonth(month, 1))}>
            Next
          </Button>
        </div>
      </div>

      {error && <p className="text-destructive">{error}</p>}
      {bookings === null && !error && <p className="text-muted-foreground">Loading calendar...</p>}

      {bookings !== null && (
        <>
          <Card>
            <CardContent className="p-4">
              <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-muted-foreground">
                {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
                  <div key={d} className="py-2">{d}</div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-1">
                {calendarDays.map((day, index) => {
                  if (day === null) {
                    return <div key={`empty-${index}`} className="min-h-[110px] rounded-lg bg-secondary/30" />;
                  }
                  const key = `${month}-${String(day).padStart(2, "0")}`;
                  const dayEvents = eventsByDay.get(key) || [];
                  return (
                    <div
                      key={key}
                      className={`min-h-[110px] rounded-lg border border-border p-1.5 ${
                        dayEvents.length ? "bg-primary/5" : "bg-white"
                      }`}
                    >
                      <p className="text-right text-xs font-semibold text-muted-foreground">{day}</p>
                      <div className="mt-1 space-y-1">
                        {dayEvents.slice(0, 2).map((b) => (
                          <Link
                            key={b._id}
                            href={eventHrefFor ? eventHrefFor(b) : eventHref}
                            className="block truncate rounded bg-primary/10 px-1.5 py-0.5 text-[11px] font-medium text-primary hover:bg-primary/20"
                            title={`${b.packageName} - ${b.location}`}
                          >
                            {b.packageName}
                          </Link>
                        ))}
                        {dayEvents.length > 2 && (
                          <p className="px-1 text-[11px] text-muted-foreground">
                            +{dayEvents.length - 2} more
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <h2 className="font-semibold">Upcoming events</h2>
              {upcoming.length === 0 ? (
                <p className="mt-3 text-sm text-muted-foreground">No upcoming events this month.</p>
              ) : (
                <div className="mt-4 divide-y divide-border">
                  {upcoming.map((b) => (
                    <div key={b._id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                      <div>
                        <p className="font-medium">{b.packageName}</p>
                        <p className="text-sm text-muted-foreground">
                          {b.customerName}
                          {b.managerName ? ` · ${b.managerName}` : ""} · {new Date(b.eventDate).toLocaleDateString()} · {b.location} · {b.guestCount} guests
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <StatusBadge status={b.status} />
                        <StatusBadge status={b.paymentStatus} />
                        <span className="text-sm font-semibold">{b.totalAmount?.toLocaleString()} BDT</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
