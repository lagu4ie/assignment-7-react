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
  cleanup,
  waitFor,
} from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import { FavoritesProvider } from '../context/FavoritesContext';
import EventCard from '../components/EventCard';

const mockEvent = {
  id: 'test-123',
  name: 'Test Concert',
  images: [
    { url: 'https://example.com/concert.jpg' },
  ],
  dates: {
    start: {
      localDate: '2026-12-15',
    },
  },
  _embedded: {
    venues: [
      { name: 'Test Arena' },
    ],
  },
};

describe('EventCard', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url) => {
        if (url === '/api/auth/me') {
          return {
            ok: true,
            status: 200,
            json: async () => ({
              user: {
                id: 'user-123',
                name: 'Test User',
                email: 'test@example.com',
              },
            }),
          };
        }

        if (url === '/api/favorites') {
          return {
            ok: true,
            status: 200,
            json: async () => ({
              favorites: [],
            }),
          };
        }

        return {
          ok: false,
          status: 404,
          json: async () => ({
            error: 'Not found',
          }),
        };
      })
    );
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('displays event information correctly', async () => {
    render(
      <MemoryRouter>
        <AuthProvider>
          <FavoritesProvider>
            <EventCard event={mockEvent} />
          </FavoritesProvider>
        </AuthProvider>
      </MemoryRouter>
    );

    expect(
      screen.getByText('Test Concert')
    ).toBeInTheDocument();

    expect(
      screen.getByText(/2026-12-15/)
    ).toBeInTheDocument();

    expect(
      screen.getByText(/Test Arena/)
    ).toBeInTheDocument();

    expect(
      screen.getByRole('link', {
        name: /view details/i,
      })
    ).toHaveAttribute('href', '/events/test-123');

    await waitFor(() => {
      expect(
        screen.getByRole('button', {
          name: /add test concert to favorites/i,
        })
      ).toBeEnabled();
    });
  });
});