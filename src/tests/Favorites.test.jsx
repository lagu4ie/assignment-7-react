import {
  describe,
  it,
  expect,
  afterEach,
  vi,
} from 'vitest';
import {
  render,
  screen,
  cleanup,
} from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import { FavoritesProvider } from '../context/FavoritesContext';
import Favorites from '../pages/Favorites';

const mockUser = {
  id: 'user-123',
  name: 'Test User',
  email: 'test@example.com',
};

const mockEvent = {
  id: 'concert-123',
  name: 'Favorite Test Concert',
  images: [{ url: 'https://example.com/event.jpg' }],
  dates: {
    start: { localDate: '2026-12-25' },
  },
  _embedded: {
    venues: [{ name: 'Test Stadium' }],
  },
};

function mockResponse(data, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => data,
  };
}

function renderFavorites(events = [], shouldFail = false) {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url) => {
      if (url === '/api/auth/me') {
        return mockResponse({ user: mockUser });
      }

      if (url === '/api/favorites') {
        if (shouldFail) {
          return mockResponse(
            { error: 'Unable to load favorites.' },
            500
          );
        }

        return mockResponse({ favorites: events });
      }

      return mockResponse({ error: 'Not found' }, 404);
    })
  );

  return render(
    <MemoryRouter>
      <AuthProvider>
        <FavoritesProvider>
          <Favorites />
        </FavoritesProvider>
      </AuthProvider>
    </MemoryRouter>
  );
}

describe('Favorites Page', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('shows an empty message when no events are saved', async () => {
    renderFavorites();

    expect(
      await screen.findByText(/you haven't saved any events yet/i)
    ).toBeInTheDocument();

    expect(
      screen.getByText(/you have 0 saved events/i)
    ).toBeInTheDocument();
  });

  it('displays previously saved events from the API', async () => {
    renderFavorites([mockEvent]);

    expect(
      await screen.findByText('Favorite Test Concert')
    ).toBeInTheDocument();

    expect(
      screen.getByText(/you have 1 saved events/i)
    ).toBeInTheDocument();
  });

  it('displays a loading message', async () => {
    renderFavorites();

    expect(
      screen.getByRole('status')
    ).toHaveTextContent('Loading your favorite events...');

    await screen.findByText(/you haven't saved any events yet/i);
  });

  it('displays an error when the API request fails', async () => {
    renderFavorites([], true);

    expect(
      await screen.findByRole('alert')
    ).toHaveTextContent('Unable to load favorites.');
  });
});