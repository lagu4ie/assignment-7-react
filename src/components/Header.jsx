import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Header.css';

function Header() {
  const { user, isAuthenticated, loading, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    try {
      await logout();
      navigate('/login', { replace: true });
    } catch {
      alert('Unable to log out. Please try again.');
    }
  }

  return (
    <header className="header">
      <div className="header-container">
        <h1 className="logo">EventFinder</h1>

        <nav className="nav">
          <NavLink to="/" end className="nav-link">
            Home
          </NavLink>

          <NavLink to="/events" className="nav-link">
            Events
          </NavLink>

          <NavLink to="/favorites" className="nav-link">
            &#9825; Favorites
          </NavLink>

          {!loading && (
            <div className="auth-nav">
              {isAuthenticated ? (
                <>
                  <span className="user-greeting">
                    Hi, {user?.name}
                  </span>

                  <button
                    className="logout-button"
                    onClick={handleLogout}
                  >
                    Log Out
                  </button>
                </>
              ) : (
                <>
                  <NavLink to="/login" className="nav-link">
                    Log In
                  </NavLink>

                  <NavLink to="/register" className="register-link">
                    Register
                  </NavLink>
                </>
              )}
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}

export default Header;