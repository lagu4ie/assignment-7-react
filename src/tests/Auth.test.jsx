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
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  MemoryRouter,
  Routes,
  Route,
} from 'react-router-dom';
import {
  AuthProvider,
  useAuth,
} from '../context/AuthContext';
import Login from '../pages/Login';
import Register from '../pages/Register';

const mockUser = {
  id: 'user-123',
  name: 'Test User',
  email: 'test@example.com',
};

let currentUser;

function mockResponse(data, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => data,
  };
}

function AuthStatus() {
  const { user, loading, logout } = useAuth();

  if (loading) {
    return <p>Loading session...</p>;
  }

  return (
    <div>
      <p>
        {user
          ? `Logged in as ${user.name}`
          : 'Not authenticated'}
      </p>

      {user && (
        <button onClick={logout}>
          Log Out
        </button>
      )}
    </div>
  );
}

function renderAuth(path = '/') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<AuthStatus />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>
  );
}

describe('Authentication', () => {
  beforeEach(() => {
    currentUser = null;

    vi.stubGlobal(
      'fetch',
      vi.fn(async (url, options = {}) => {
        if (url === '/api/auth/me') {
          return currentUser
            ? mockResponse({ user: currentUser })
            : mockResponse(
                { error: 'Authentication required.' },
                401
              );
        }

        if (url === '/api/auth/login') {
          const { email, password } = JSON.parse(options.body);

          if (
            email === mockUser.email &&
            password === 'TestPassword123!'
          ) {
            currentUser = mockUser;

            return mockResponse({
              user: currentUser,
            });
          }

          return mockResponse(
            { error: 'Invalid email or password.' },
            401
          );
        }

        if (url === '/api/auth/register') {
          const { name, email } = JSON.parse(options.body);

          currentUser = {
            id: 'new-user-123',
            name,
            email,
          };

          return mockResponse(
            { user: currentUser },
            201
          );
        }

        if (url === '/api/auth/logout') {
          currentUser = null;

          return mockResponse({
            message: 'Logged out successfully.',
          });
        }

        return mockResponse(
          { error: 'Not found.' },
          404
        );
      })
    );
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('restores an existing user session', async () => {
    currentUser = mockUser;

    renderAuth();

    expect(
      await screen.findByText('Logged in as Test User')
    ).toBeInTheDocument();
  });

  it('shows unauthenticated status without a session', async () => {
    renderAuth();

    expect(
      await screen.findByText('Not authenticated')
    ).toBeInTheDocument();
  });

  it('logs in with valid credentials', async () => {
    const user = userEvent.setup();

    renderAuth('/login');

    await user.type(
      screen.getByLabelText('Email'),
      'test@example.com'
    );

    await user.type(
      screen.getByLabelText('Password', { exact: true }),
      'TestPassword123!'
    );

    await user.click(
      screen.getByRole('button', { name: 'Log In' })
    );

    expect(
      await screen.findByText('Logged in as Test User')
    ).toBeInTheDocument();

    expect(fetch).toHaveBeenCalledWith(
      '/api/auth/login',
      expect.objectContaining({
        method: 'POST',
        credentials: 'include',
        body: JSON.stringify({
          email: 'test@example.com',
          password: 'TestPassword123!',
        }),
      })
    );
  });

  it('displays an error for invalid credentials', async () => {
    const user = userEvent.setup();

    renderAuth('/login');

    await user.type(
      screen.getByLabelText('Email'),
      'test@example.com'
    );

    await user.type(
      screen.getByLabelText('Password', { exact: true }),
      'WrongPassword'
    );

    await user.click(
      screen.getByRole('button', { name: 'Log In' })
    );

    expect(
      await screen.findByRole('alert')
    ).toHaveTextContent('Invalid email or password.');
  });

  it('registers a new account successfully', async () => {
    const user = userEvent.setup();

    renderAuth('/register');

    await user.type(
      screen.getByLabelText('Full Name'),
      'New User'
    );

    await user.type(
      screen.getByLabelText('Email'),
      'new@example.com'
    );

    await user.type(
      screen.getByLabelText('Password', { exact: true }),
      'NewPassword123!'
    );

    await user.type(
      screen.getByLabelText('Confirm Password'),
      'NewPassword123!'
    );

    await user.click(
      screen.getByRole('button', { name: 'Register' })
    );

    expect(
      await screen.findByText('Logged in as New User')
    ).toBeInTheDocument();
  });

  it('rejects mismatched registration passwords', async () => {
    const user = userEvent.setup();

    renderAuth('/register');

    await user.type(
      screen.getByLabelText('Full Name'),
      'New User'
    );

    await user.type(
      screen.getByLabelText('Email'),
      'new@example.com'
    );

    await user.type(
      screen.getByLabelText('Password', { exact: true }),
      'NewPassword123!'
    );

    await user.type(
      screen.getByLabelText('Confirm Password'),
      'DifferentPassword123!'
    );

    await user.click(
      screen.getByRole('button', { name: 'Register' })
    );

    expect(
      await screen.findByRole('alert')
    ).toHaveTextContent('Passwords do not match.');

    expect(fetch).not.toHaveBeenCalledWith(
      '/api/auth/register',
      expect.anything()
    );
  });

  it('logs out and clears the authenticated user', async () => {
    currentUser = mockUser;

    const user = userEvent.setup();

    renderAuth();

    await screen.findByText('Logged in as Test User');

    await user.click(
      screen.getByRole('button', { name: 'Log Out' })
    );

    expect(
      await screen.findByText('Not authenticated')
    ).toBeInTheDocument();

    expect(fetch).toHaveBeenCalledWith(
      '/api/auth/logout',
      expect.objectContaining({
        method: 'POST',
        credentials: 'include',
        body: JSON.stringify({}),
      })
    );
  });
});