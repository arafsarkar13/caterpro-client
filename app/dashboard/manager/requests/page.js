import { redirect } from "next/navigation";

export default function ManagerRequestsRedirect() {
  redirect("/dashboard/manager/bookings");
}
