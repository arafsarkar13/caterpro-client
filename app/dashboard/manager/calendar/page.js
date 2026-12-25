import EventCalendar from "@/components/event-calendar";

export default function EventCalendarPage() {
  return (
    <EventCalendar
      calendarPath="/api/bookings/manager/calendar"
      eventHrefFor={(b) => `/dashboard/manager/bookings/${b._id}`}
    />
  );
}
