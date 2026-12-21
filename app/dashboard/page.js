import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";

// /dashboard sends each person to the dashboard for their role.
export default async function DashboardRedirect() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.user.isActive === false) redirect("/unauthorized?reason=deactivated");

  const role = session.user.role;
  if (role === "admin") redirect("/dashboard/admin");
  if (role === "manager") redirect("/dashboard/manager");
  redirect("/dashboard/customer");
}
