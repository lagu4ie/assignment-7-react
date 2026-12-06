
import { Link } from 'react-router-dom';
import { useFavorites } from '../context/FavoritesContext';
import './EventCard.css';


/**
 * Displays a Ticketmaster event and allows users
 * to add or remove it from their favorites.
 *
 * @param {Object} props
 * @param {Object} props.event - Ticketmaster event object
 * @param {string} props.event.id - Unique event ID
 * @param {string} props.event.name - Event name
 * @param {Array<{url: string}>} [props.event.images]
 * @param {Object} [props.event.dates]
 * @param {Object} [props.event._embedded]
 */
function EventCard({ event }) {

  const { addFavorite, removeFavorite, isFavorite } = useFavorites();

  const venue = event._embedded?.venues?.[0];
  const saved = isFavorite(event.id);

  const handleFavorite = () => {
    if (saved) {
      removeFavorite(event.id);
    } else {
      addFavorite(event);
    }
  };

  return (
    <div className="event-card">
      <img
        src={event.images?.[0]?.url || ''}
        alt={event.name}
        className="event-image"
      />

      <div className="event-info">
        <h3 className="event-title">{event.name}</h3>

        <p className="event-date">
          📅 {event.dates?.start?.localDate || 'Date TBA'}
        </p>

        <p className="event-venue">
          📍 {venue?.name || 'Venue TBA'}
        </p>

        <Link
          to={`/events/${event.id}`}
          className="view-button"
        >
          View Details
        </Link>

        <button
          type="button"
          onClick={handleFavorite}
          className="favorite-button"
          aria-pressed={saved}
          aria-label={saved ? `Remove ${event.name} from favorites` : `Add ${event.name} to favorites`}
        >
          {saved ? '♥ Saved' : '♡ Save'}
        </button>
      </div>
    </div>
  );
}

export default EventCard;
