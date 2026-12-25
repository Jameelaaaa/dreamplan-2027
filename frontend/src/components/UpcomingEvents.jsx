import { CalendarDays } from "lucide-react";
import API from "../api/axios";
import { useCachedFetch } from "../hooks/useCachedFetch";
import "../component-styling/UpcomingEvents.css";

// Keep only the date part, so a date with a time also works
function formatEventDate(dateString) {
  if (!dateString) return "";

  const date = new Date(`${dateString.slice(0, 10)}T00:00:00`);

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

const fetchUpcomingEvents = () =>
  API.get("/events/upcoming").then((response) => response.data);

function UpcomingEvents() {
  // Same key as prefetchData.js
  const {
    data: events,
    loading,
    error,
  } = useCachedFetch("events-upcoming", fetchUpcomingEvents);

  return (
    <section className="upcoming-card">
      <div className="upcoming-heading">
        <div>
          <span className="card-subtitle">SAVE THE DATE</span>
          <h3>Upcoming Events</h3>
        </div>

        <div className="upcoming-icon">
          <CalendarDays size={20} />
        </div>
      </div>

      <div className="upcoming-list">
        {loading ? (
          <div
            className="upcoming-loader-container"
            role="status"
            aria-label="Loading events"
          >
            <span className="upcoming-loader"></span>
          </div>
        ) : error ? (
          <p className="upcoming-empty">{error}</p>
        ) : events.length === 0 ? (
          <div className="upcoming-empty">
            <CalendarDays size={25} />
            <p>No upcoming events yet.</p>
            <small>Add your first event to see it here.</small>
          </div>
        ) : (
          events.map((event) => (
            <div className="upcoming-event" key={event.id}>
              <div className="event-icon">
                <CalendarDays size={18} />
              </div>

              <div className="event-details">
                <h4>{event.title}</h4>
                <p>{formatEventDate(event.event_date)}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}

export default UpcomingEvents;
