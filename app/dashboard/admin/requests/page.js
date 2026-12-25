import BookingRequests from "@/components/booking-requests";

export default function AdminBookingRequestsPage() {
  return <BookingRequests endpoint="/api/bookings/admin/requests?status=pending" showManager detailBase="/dashboard/admin/bookings" />;
}
