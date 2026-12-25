import { requireRole } from "@/lib/guard";
import DashboardShell from "@/components/dashboard-shell";

const nav = [
  { href: "/dashboard/manager", label: "Overview" },
  { href: "/dashboard/manager/packages", label: "My Packages" },
  { href: "/dashboard/manager/bookings", label: "Booking Requests" },
  { href: "/dashboard/manager/events", label: "Events" },
  { href: "/dashboard/manager/calendar", label: "Event Calendar" },
  { href: "/dashboard/manager/payments", label: "Payments & Revenue" },
  { href: "/dashboard/manager/profile", label: "Business Profile" },
];

export default async function ManagerLayout({ children }) {
  const session = await requireRole("manager");
  return (
    <DashboardShell user={session.user} nav={nav}>
      {children}
    </DashboardShell>
  );
}
