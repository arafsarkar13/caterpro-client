import EventBoard from "@/components/event-board";

export default function AdminEventsPage() {
  return (
    <EventBoard
      endpoint="/api/bookings/admin/events?status=confirmed,preparation,in_progress,completed"
      showManager
      detailBase="/dashboard/admin/bookings"
    />
  );
}
