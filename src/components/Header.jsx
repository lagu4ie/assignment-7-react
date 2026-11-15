
import { NavLink } from 'react-router-dom';
import './Header.css';

function Header() {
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
            ♡ Favorites
          </NavLink>
        </nav>
      </div>
    </header>
  );
}

export default Header;
