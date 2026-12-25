import { requireRole } from "@/lib/guard";
import DashboardShell from "@/components/dashboard-shell";

const nav = [
  { href: "/dashboard/customer", label: "Overview" },
  { href: "/dashboard/customer/packages", label: "Packages" },
  { href: "/dashboard/customer/bookings", label: "My Bookings" },
  { href: "/dashboard/customer/wishlist", label: "Wishlist" },
  { href: "/dashboard/customer/payments", label: "Payments" },
  { href: "/dashboard/customer/notifications", label: "Notifications" },
  { href: "/dashboard/customer/profile", label: "Profile" },
];

export default async function CustomerLayout({ children }) {
  const session = await requireRole("customer");
  return (
    <DashboardShell user={session.user} nav={nav}>
      {children}
    </DashboardShell>
  );
}
