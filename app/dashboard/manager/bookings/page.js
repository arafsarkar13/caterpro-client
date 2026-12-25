import BookingRequests from "@/components/booking-requests";

export default function ManagerBookingsPage() {
  return <BookingRequests endpoint="/api/bookings/manager?status=pending" detailBase="/dashboard/manager/bookings" />;
}
