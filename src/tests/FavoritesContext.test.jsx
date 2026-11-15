
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { FavoritesProvider } from '../context/FavoritesContext';
import EventCard from '../components/EventCard';

const mockEvent = {
  id: 'favorite-123',
  name: 'Favorite Test Concert',
  images: [{ url: 'https://example.com/event.jpg' }],
  dates: {
    start: { localDate: '2026-12-20' }
  },
  _embedded: {
    venues: [{ name: 'Test Stadium' }]
  }
};

describe('Favorites Context', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('allows users to save an event', async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter>
        <FavoritesProvider>
          <EventCard event={mockEvent} />
        </FavoritesProvider>
      </MemoryRouter>
    );

    await user.click(
      screen.getByRole('button', {
        name: /add favorite test concert to favorites/i
      })
    );

    expect(
      screen.getByRole('button', {
        name: /remove favorite test concert from favorites/i
      })
    ).toBeInTheDocument();

    const saved = JSON.parse(
      localStorage.getItem('eventfinder_favorites')
    );

    expect(saved).toHaveLength(1);
    expect(saved[0].id).toBe('favorite-123');
  });

  it('allows users to remove a saved event', async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter>
        <FavoritesProvider>
          <EventCard event={mockEvent} />
        </FavoritesProvider>
      </MemoryRouter>
    );

    await user.click(
      screen.getByRole('button', {
        name: /add favorite test concert to favorites/i
      })
    );

    await user.click(
      screen.getByRole('button', {
        name: /remove favorite test concert from favorites/i
      })
    );

    expect(
      screen.getByRole('button', {
        name: /add favorite test concert to favorites/i
      })
    ).toBeInTheDocument();

    expect(
      JSON.parse(localStorage.getItem('eventfinder_favorites'))
    ).toEqual([]);
  });
});
