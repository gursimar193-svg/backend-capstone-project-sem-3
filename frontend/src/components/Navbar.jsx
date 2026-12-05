import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Ticket, CalendarDays, Heart, LayoutDashboard, LogOut, Menu, X, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    showToast('You have been logged out.', 'info');
    setMenuOpen(false);
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand" onClick={() => setMenuOpen(false)}>
          <span className="brand-mark">
            <Ticket size={19} />
          </span>
          <span>Pulse Event</span>
        </Link>

        <nav className={`nav-links ${menuOpen ? 'open' : ''}`}>
          <NavLink to="/" end className="nav-link" onClick={() => setMenuOpen(false)}>
            <CalendarDays size={16} /> Explore Events
          </NavLink>

          {user && (
            <>
              <NavLink to="/my-tickets" className="nav-link" onClick={() => setMenuOpen(false)}>
                <Ticket size={16} /> My Tickets
              </NavLink>
              <NavLink to="/saved" className="nav-link" onClick={() => setMenuOpen(false)}>
                <Heart size={16} /> Saved
              </NavLink>
            </>
          )}

          {user?.role === 'organizer' && (
            <NavLink to="/organizer" className="nav-link" onClick={() => setMenuOpen(false)}>
              <LayoutDashboard size={16} /> Organizer Studio
            </NavLink>
          )}
        </nav>

        <div className="nav-actions">
          {user ? (
            <>
              <Link to="/profile" className="user-pill" title="Manage Profile">
                <User size={15} />
                <span>{user.name.split(' ')[0]}</span>
                <span className="role-chip">{user.role}</span>
              </Link>
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleLogout}>
                <LogOut size={15} /> Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-secondary btn-sm">
                Log In
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Sign Up
              </Link>
            </>
          )}

          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Toggle Menu"
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
