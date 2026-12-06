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
import {
  MemoryRouter,
  Routes,
  Route,
} from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import ProtectedRoute from '../components/ProtectedRoute';

const mockUser = {
  id: 'user-123',
  name: 'Test User',
  email: 'test@example.com',
};

function renderProtectedRoute(authenticated) {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => {
      if (authenticated) {
        return {
          ok: true,
          status: 200,
          json: async () => ({
            user: mockUser,
          }),
        };
      }

      return {
        ok: false,
        status: 401,
        json: async () => ({
          error: 'Authentication required.',
        }),
      };
    })
  );

  return render(
    <MemoryRouter initialEntries={['/favorites']}>
      <AuthProvider>
        <Routes>
          <Route
            path="/login"
            element={<h1>Login Page</h1>}
          />

          <Route
            path="/favorites"
            element={
              <ProtectedRoute>
                <h1>Protected Favorites Page</h1>
              </ProtectedRoute>
            }
          />
        </Routes>
      </AuthProvider>
    </MemoryRouter>
  );
}

describe('Protected Route', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('redirects unauthenticated users to login', async () => {
    renderProtectedRoute(false);

    expect(
      await screen.findByText('Login Page')
    ).toBeInTheDocument();

    expect(
      screen.queryByText('Protected Favorites Page')
    ).not.toBeInTheDocument();
  });

  it('allows authenticated users to access protected pages', async () => {
    renderProtectedRoute(true);

    expect(
      await screen.findByText('Protected Favorites Page')
    ).toBeInTheDocument();

    expect(
      screen.queryByText('Login Page')
    ).not.toBeInTheDocument();
  });
});