import {
  describe,
  it,
  expect,
  beforeEach,
  afterEach,
  vi,
} from 'vitest';
import {
  render,
  screen,
  waitFor,
  cleanup,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import { FavoritesProvider } from '../context/FavoritesContext';
import EventCard from '../components/EventCard';

const mockUser = {
  id: 'user-123',
  name: 'Test User',
  email: 'test@example.com',
};

const mockEvent = {
  id: 'favorite-123',
  name: 'Favorite Test Concert',
  images: [{ url: 'https://example.com/event.jpg' }],
  dates: {
    start: { localDate: '2026-12-20' },
  },
  _embedded: {
    venues: [{ name: 'Test Stadium' }],
  },
};

let savedFavorites;

function mockResponse(data, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => data,
  };
}

function renderEventCard() {
  return render(
    <MemoryRouter>
      <AuthProvider>
        <FavoritesProvider>
          <EventCard event={mockEvent} />
        </FavoritesProvider>
      </AuthProvider>
    </MemoryRouter>
  );
}

describe('Favorites Context', () => {
  beforeEach(() => {
    savedFavorites = [];

    vi.stubGlobal(
      'fetch',
      vi.fn(async (url, options = {}) => {
        if (url === '/api/auth/me') {
          return mockResponse({ user: mockUser });
        }

        if (url === '/api/favorites') {
          return mockResponse({
            favorites: [...savedFavorites],
          });
        }

        if (url === '/api/favorites/add') {
          const { event } = JSON.parse(options.body);

          if (!savedFavorites.some((item) => item.id === event.id)) {
            savedFavorites.push(event);
          }

          return mockResponse({
            message: 'Event saved successfully.',
          });
        }

        if (url === '/api/favorites/remove') {
          const { eventId } = JSON.parse(options.body);

          savedFavorites = savedFavorites.filter(
            (event) => event.id !== eventId
          );

          return mockResponse({
            message: 'Event removed successfully.',
          });
        }

        return mockResponse({ error: 'Not found' }, 404);
      })
    );
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('allows authenticated users to save an event', async () => {
    const user = userEvent.setup();

    renderEventCard();

    const saveButton = screen.getByRole('button', {
      name: /add favorite test concert to favorites/i,
    });

    await waitFor(() => {
      expect(saveButton).toBeEnabled();
    });

    await user.click(saveButton);

    expect(
      await screen.findByRole('button', {
        name: /remove favorite test concert from favorites/i,
      })
    ).toBeInTheDocument();

    expect(savedFavorites).toHaveLength(1);
    expect(savedFavorites[0].id).toBe('favorite-123');

    expect(fetch).toHaveBeenCalledWith(
      '/api/favorites/add',
      expect.objectContaining({
        method: 'POST',
        credentials: 'include',
        body: JSON.stringify({ event: mockEvent }),
      })
    );
  });

  it('allows authenticated users to remove a saved event', async () => {
    savedFavorites = [mockEvent];

    const user = userEvent.setup();

    renderEventCard();

    const removeButton = await screen.findByRole('button', {
      name: /remove favorite test concert from favorites/i,
    });

    await waitFor(() => {
      expect(removeButton).toBeEnabled();
    });

    await user.click(removeButton);

    expect(
      await screen.findByRole('button', {
        name: /add favorite test concert to favorites/i,
      })
    ).toBeInTheDocument();

    expect(savedFavorites).toEqual([]);

    expect(fetch).toHaveBeenCalledWith(
      '/api/favorites/remove',
      expect.objectContaining({
        method: 'POST',
        credentials: 'include',
        body: JSON.stringify({
          eventId: mockEvent.id,
        }),
      })
    );
  });
});