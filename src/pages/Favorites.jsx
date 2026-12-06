import { useFavorites } from '../context/FavoritesContext';
import EventCard from '../components/EventCard';
import './EventsList.css';

function Favorites() {
  const { favorites, loading, error } = useFavorites();

  return (
    <main className="events-page">
      <div className="page-header">
        <h1>My Favorite Events</h1>

        {!loading && !error && (
          <p>You have {favorites.length} saved events.</p>
        )}
      </div>

      {loading ? (
        <div className="loading" role="status">
          Loading your favorite events...
        </div>
      ) : error ? (
        <div className="error" role="alert">
          <p>{error}</p>
          <p>Please refresh the page to try again.</p>
        </div>
      ) : favorites.length === 0 ? (
        <div className="empty-favorites">
          <p>You haven't saved any events yet.</p>
          <p>Explore upcoming events and save your favorites!</p>
        </div>
      ) : (
        <div className="events-grid">
          {favorites.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      )}
    </main>
  );
}

export default Favorites;