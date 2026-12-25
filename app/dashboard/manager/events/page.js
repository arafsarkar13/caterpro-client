import EventBoard from "@/components/event-board";

export default function EventsPage() {
  return (
    <EventBoard
      endpoint="/api/bookings/manager?status=confirmed,preparation,in_progress,completed"
      detailBase="/dashboard/manager/bookings"
    />
  );
}
