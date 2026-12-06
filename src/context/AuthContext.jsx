import {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react';

const AuthContext = createContext(null);

// Send requests to the authentication API.
async function authRequest(endpoint, method = 'GET', body) {
  const response = await fetch(`/api/auth/${endpoint}`, {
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
    const error = new Error(
      data.error || 'Something went wrong.'
    );
    error.status = response.status;
    throw error;
  }

  return data;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  // Restore the user's session when the app loads.
  useEffect(() => {
    let active = true;

    async function checkSession() {
      try {
        const data = await authRequest('me');

        if (active) {
          setUser(data.user);
        }
      } catch (error) {
        if (active) {
          setUser(null);

          if (error.status !== 401) {
            setAuthError(error.message);
          }
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    checkSession();

    return () => {
      active = false;
    };
  }, []);

  // Create a new account.
  async function register(name, email, password) {
    const data = await authRequest('register', 'POST', {
      name,
      email,
      password,
    });

    setUser(data.user);
    setAuthError(null);
    return data.user;
  }

  // Log in to an existing account.
  async function login(email, password) {
    const data = await authRequest('login', 'POST', {
      email,
      password,
    });

    setUser(data.user);
    setAuthError(null);
    return data.user;
  }

  // Log out and clear the current user.
  async function logout() {
    await authRequest('logout', 'POST', {});
    setUser(null);
    setAuthError(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        authError,
        isAuthenticated: Boolean(user),
        register,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      'useAuth must be used within an AuthProvider'
    );
  }

  return context;
}