
import { useState, useEffect } from 'react';
import EventCard from '../components/EventCard';
import { getEvents } from '../services/ticketmaster';
import './EventsList.css';

function EventsList() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchEvents = async () => {
    setLoading(true);
    setError('');

    try {
      const data = await getEvents();
      setEvents(data);
    } catch (error) {
      console.error('Error fetching events:', error);
      setError('Unable to load events. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  if (loading) {
    return (
      <div className="loading" role="status">
        Loading events...
      </div>
    );
  }

  if (error) {
    return (
      <div className="events-error" role="alert">
        <h2>Something went wrong</h2>
        <p>{error}</p>
        <button onClick={fetchEvents} className="retry-button">
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="events-page">
      <div className="page-header">
        <h1>Upcoming Events</h1>
        <p>Showing {events.length} events in New York</p>
      </div>

      <div className="events-container">
        <aside className="sidebar">
          <div className="filter-section">
            <h2>Filters</h2>
            <p className="filter-note">
              Category filters coming soon!
            </p>
          </div>
        </aside>

        <main className="events-grid">
          {events.length === 0 ? (
            <p className="empty-events" role="status">
              No upcoming events found.
            </p>
          ) : (
            events.map(event => (
              <EventCard key={event.id} event={event} />
            ))
          )}
        </main>
      </div>
    </div>
  );
}

export default EventsList;
