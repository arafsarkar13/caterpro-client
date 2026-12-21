import { redirect } from "next/navigation";
import { getSession } from "./session";

// Use at the top of a protected server page: const session = await requireRole("admin");
export async function requireRole(role) {
  const session = await getSession();

  if (!session) redirect("/login");
  if (session.user.isActive === false) redirect("/unauthorized?reason=deactivated");
  if (session.user.role !== role) redirect("/unauthorized");

  return session;
}
