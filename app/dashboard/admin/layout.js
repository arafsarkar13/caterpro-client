import { requireRole } from "@/lib/guard";
import DashboardShell from "@/components/dashboard-shell";

const nav = [
  { href: "/dashboard/admin", label: "Overview" },
  { href: "/dashboard/admin/managers", label: "Managers" },
  { href: "/dashboard/admin/customers", label: "Customers" },
  { href: "/dashboard/admin/packages", label: "Packages" },
  { href: "/dashboard/admin/requests", label: "Booking Requests" },
  { href: "/dashboard/admin/events", label: "Events" },
  { href: "/dashboard/admin/calendar", label: "Event Calendar" },
  { href: "/dashboard/admin/categories", label: "Categories" },
  { href: "/dashboard/admin/bookings", label: "Bookings" },
  { href: "/dashboard/admin/transactions", label: "Transactions" },
  { href: "/dashboard/admin/partner-applications", label: "Partner Applications" },
  { href: "/dashboard/admin/profile", label: "Profile" },
];

export default async function AdminLayout({ children }) {
  const session = await requireRole("admin");
  return (
    <DashboardShell user={session.user} nav={nav}>
      {children}
    </DashboardShell>
  );
}
