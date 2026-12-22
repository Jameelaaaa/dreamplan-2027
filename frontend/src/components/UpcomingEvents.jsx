// import { useEffect, useState } from "react";
// import { CalendarDays } from "lucide-react";
// import API from "../api/axios";
// import "./UpcomingEvents.css";

// function formatEventDate(dateString) {
//   const date = new Date(`${dateString}T00:00:00`);

//   return date.toLocaleDateString("en-IN", {
//     day: "numeric",
//     month: "long",
//     year: "numeric",
//   });
// }

// function UpcomingEvents() {
//   const [events, setEvents] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");

//   useEffect(() => {
//     async function fetchEvents() {
//       try {
//         const response = await API.get("/events/upcoming");
//         setEvents(response.data);
//       } catch (err) {
//         setError(
//           err.response?.data?.detail || "Unable to load upcoming events.",
//         );
//       } finally {
//         setLoading(false);
//       }
//     }

//     fetchEvents();
//   }, []);

//   return (
//     <section className="upcoming-card">
//       <div className="upcoming-heading">
//         <div>
//           <span className="card-subtitle">SAVE THE DATE</span>
//           <h3>Upcoming Events</h3>
//         </div>

//         <div className="upcoming-icon">
//           <CalendarDays size={20} />
//         </div>
//       </div>

//       <div className="upcoming-list">
//         {loading ? (
//           <div
//             className="upcoming-loader-container"
//             role="status"
//             aria-label="Loading events"
//           >
//             <span className="upcoming-loader"></span>
//           </div>
//         ) : error ? (
//           <p className="upcoming-empty">{error}</p>
//         ) : events.length === 0 ? (
//           <div className="upcoming-empty">
//             <CalendarDays size={25} />
//             <p>No upcoming events yet.</p>
//             <small>Add your first event to see it here.</small>
//           </div>
//         ) : (
//           events.map((event) => (
//             <div className="upcoming-event" key={event.id}>
//               <div className="event-icon event-lavender">
//                 <CalendarDays size={18} />
//               </div>

//               <div className="event-details">
//                 <h4>{event.title}</h4>
//                 <p>{formatEventDate(event.event_date)}</p>
//               </div>
//             </div>
//           ))
//         )}
//       </div>
//     </section>
//   );
// }

// export default UpcomingEvents;

import { CalendarDays } from "lucide-react";
import API from "../api/axios";
import { useCachedFetch } from "../hooks/useCachedFetch";
import "./UpcomingEvents.css";

function formatEventDate(dateString) {
  const date = new Date(`${dateString}T00:00:00`);

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

const fetchUpcomingEvents = () =>
  API.get("/events/upcoming").then((response) => response.data);

function UpcomingEvents() {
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
              <div className="event-icon event-lavender">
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
