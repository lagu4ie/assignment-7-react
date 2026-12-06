import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useFavorites } from '../context/FavoritesContext';
import { useAuth } from '../context/AuthContext';
import './EventCard.css';

/**
 * Displays a Ticketmaster event and allows authenticated
 * users to save or remove it from their favorites.
 */
function EventCard({ event }) {
  const { user, loading: authLoading } = useAuth();

  const {
    addFavorite,
    removeFavorite,
    isFavorite,
    loading,
  } = useFavorites();

  const navigate = useNavigate();
  const location = useLocation();

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const venue = event._embedded?.venues?.[0];
  const saved = isFavorite(event.id);

  async function handleFavorite() {
    if (!user) {
      navigate('/login', {
        state: { from: location },
      });
      return;
    }

    setSaving(true);
    setError(null);

    try {
      if (saved) {
        await removeFavorite(event.id);
      } else {
        await addFavorite(event);
      }
    } catch (error) {
      setError(error.message);
    } finally {
      setSaving(false);
    }
  }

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
          disabled={saving || loading || authLoading}
          aria-pressed={saved}
          aria-label={
            saved
              ? `Remove ${event.name} from favorites`
              : `Add ${event.name} to favorites`
          }
        >
          {saving ? 'Please wait...' : saved ? '♥ Saved' : '♡ Save'}
        </button>

        {error && (
          <p className="favorite-error" role="alert">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}

export default EventCard;