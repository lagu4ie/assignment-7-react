
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { FavoritesProvider } from '../context/FavoritesContext';
import Favorites from '../pages/Favorites';

const mockEvent = {
  id: 'concert-123',
  name: 'Favorite Test Concert',
  images: [{ url: 'https://example.com/event.jpg' }],
  dates: {
    start: { localDate: '2026-12-25' }
  },
  _embedded: {
    venues: [{ name: 'Test Stadium' }]
  }
};

function renderFavorites() {
  return render(
    <MemoryRouter>
      <FavoritesProvider>
        <Favorites />
      </FavoritesProvider>
    </MemoryRouter>
  );
}

describe('Favorites Page', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('shows an empty message when no events are saved', () => {
    renderFavorites();

    expect(
      screen.getByText(/you haven't saved any events yet/i)
    ).toBeInTheDocument();

    expect(
      screen.getByText(/you have 0 saved events/i)
    ).toBeInTheDocument();
  });

  it('displays previously saved events', () => {
    localStorage.setItem(
      'eventfinder_favorites',
      JSON.stringify([mockEvent])
    );

    renderFavorites();

    expect(
      screen.getByText('Favorite Test Concert')
    ).toBeInTheDocument();

    expect(
      screen.getByText(/you have 1 saved events/i)
    ).toBeInTheDocument();
  });
});
