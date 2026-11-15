
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { FavoritesProvider } from '../context/FavoritesContext';
import EventCard from '../components/EventCard';

const mockEvent = {
  id: 'test-123',
  name: 'Test Concert',
  images: [
    { url: 'https://example.com/concert.jpg' }
  ],
  dates: {
    start: {
      localDate: '2026-12-15'
    }
  },
  _embedded: {
    venues: [
      { name: 'Test Arena' }
    ]
  }
};

describe('EventCard', () => {
  it('displays event information correctly', () => {
    render(
      <MemoryRouter>
        <FavoritesProvider>
          <EventCard event={mockEvent} />
        </FavoritesProvider>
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
      screen.getByRole('link', { name: /view details/i })
    ).toHaveAttribute('href', '/events/test-123');

    expect(
      screen.getByRole('button', { name: /add test concert to favorites/i })
    ).toBeInTheDocument();
  });
});
