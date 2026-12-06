import {
  createContext,
  useContext,
  useEffect,
  useState,
  useRef,
} from 'react';
import { useAuth } from './AuthContext';

const FavoritesContext = createContext(null);

// Send requests to the favorites API.
async function favoritesRequest(endpoint = '', method = 'GET', body) {
  const response = await fetch(`/api/favorites${endpoint}`, {
    method,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
    ...(body !== undefined
      ? { body: JSON.stringify(body) }
      : {}),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Favorites request failed.');
  }

  return data;
}

export function FavoritesProvider({ children }) {
  const { user, loading: authLoading } = useAuth();
  const userId = user?.id;

  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const sessionRef = useRef(null);

  // Load favorites whenever the authenticated user changes.
  useEffect(() => {
    const session = {};
    sessionRef.current = session;

    setFavorites([]);
    setError(null);
    setLoading(true);

    if (authLoading || !userId) {
      setLoading(authLoading);
      return;
    }

    async function loadFavorites() {
      try {
        const data = await favoritesRequest();

        if (sessionRef.current === session) {
          setFavorites(data.favorites);
        }
      } catch (error) {
        if (sessionRef.current === session) {
          setError(error.message);
        }
      } finally {
        if (sessionRef.current === session) {
          setLoading(false);
        }
      }
    }

    loadFavorites();

    return () => {
      sessionRef.current = null;
    };
  }, [userId, authLoading]);

  // Save an event to PostgreSQL.
  async function addFavorite(event) {
    if (!userId) {
      throw new Error('Please log in to save events.');
    }

    const session = sessionRef.current;

    await favoritesRequest('/add', 'POST', { event });

    if (sessionRef.current === session) {
      setFavorites((current) => {
        if (current.some((item) => item.id === event.id)) {
          return current;
        }

        return [event, ...current];
      });
    }
  }

  // Remove an event from PostgreSQL.
  async function removeFavorite(eventId) {
    if (!userId) {
      throw new Error('Please log in to remove events.');
    }

    const session = sessionRef.current;

    await favoritesRequest('/remove', 'POST', { eventId });

    if (sessionRef.current === session) {
      setFavorites((current) =>
        current.filter((event) => event.id !== eventId)
      );
    }
  }

  function isFavorite(eventId) {
    return favorites.some((event) => event.id === eventId);
  }

  return (
    <FavoritesContext.Provider
      value={{
        favorites,
        addFavorite,
        removeFavorite,
        isFavorite,
        loading,
        error,
      }}
    >
      {children}
    </FavoritesContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useFavorites() {
  const context = useContext(FavoritesContext);

  if (!context) {
    throw new Error(
      'useFavorites must be used inside FavoritesProvider'
    );
  }

  return context;
}