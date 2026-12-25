import EventCalendar from "@/components/event-calendar";

export default function AdminEventCalendarPage() {
  return (
    <EventCalendar
      calendarPath="/api/bookings/admin/calendar"
      eventHrefFor={(b) => `/dashboard/admin/bookings/${b._id}`}
      showManagerFilter
    />
  );
}
