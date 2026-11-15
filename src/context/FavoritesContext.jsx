
import { createContext, useContext, useState } from 'react';

const FavoritesContext = createContext(null);

export function FavoritesProvider({ children }) {
  const [favorites, setFavorites] = useState(() => {
    try {
      const saved = localStorage.getItem('eventfinder_favorites');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const addFavorite = (event) => {
    setFavorites((current) => {
      if (current.some((item) => item.id === event.id)) {
        return current;
      }

      const updated = [...current, event];
      localStorage.setItem('eventfinder_favorites', JSON.stringify(updated));
      return updated;
    });
  };

  const removeFavorite = (eventId) => {
    setFavorites((current) => {
      const updated = current.filter((event) => event.id !== eventId);
      localStorage.setItem('eventfinder_favorites', JSON.stringify(updated));
      return updated;
    });
  };

  const isFavorite = (eventId) => {
    return favorites.some((event) => event.id === eventId);
  };

  return (
    <FavoritesContext.Provider
      value={{ favorites, addFavorite, removeFavorite, isFavorite }}
    >
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  const context = useContext(FavoritesContext);

  if (!context) {
    throw new Error('useFavorites must be used inside FavoritesProvider');
  }

  return context;
}
