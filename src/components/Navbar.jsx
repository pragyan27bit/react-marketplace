import { useState, useRef, useCallback, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Menu, X, Plus, User, LayoutDashboard, LogOut, Sun, Moon, Heart, ShoppingBag } from 'lucide-react';
import { useAuth } from '../context/useAuth';
import { useTheme } from '../context/useTheme';
import { logOut } from '../services/authService';
import toast from 'react-hot-toast';
import './Navbar.css';

const Navbar = () => {
  const MotionDiv = motion.div;
  const { currentUser, userProfile, isAuthenticated } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const profileRef = useRef(null);

  const handleSearch = useCallback((e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  }, [searchQuery, navigate]);

  const handleLogout = useCallback(async () => {
    try {
      await logOut();
      toast.success('Logged out successfully');
      setProfileOpen(false);
      navigate('/');
    } catch {
      toast.error('Failed to log out');
    }
  }, [navigate]);

  const avatarUrl = useMemo(() => {
    return userProfile?.photoURL || currentUser?.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(currentUser?.displayName || 'U')}&background=6366f1&color=fff&size=128`;
  }, [userProfile, currentUser]);

  const displayName = useMemo(() => {
    return userProfile?.name || currentUser?.displayName || 'User';
  }, [userProfile, currentUser]);

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand">
          <ShoppingBag size={28} />
          <span>MarketHub</span>
        </Link>

        <form className="navbar-search" onSubmit={handleSearch}>
          <Search size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Search products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            id="navbar-search-input"
          />
        </form>

        <div className="navbar-actions">
          <button
            className="theme-toggle-btn"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            id="theme-toggle-btn"
          >
            {isDark ? <Sun size={20} /> : <Moon size={20} />}
          </button>

          {isAuthenticated ? (
            <>
              <Link to="/create" className="btn-create" id="create-listing-btn">
                <Plus size={18} />
                <span>Sell</span>
              </Link>

              <div className="profile-menu-wrapper" ref={profileRef}>
                <button
                  className="profile-trigger"
                  onClick={() => setProfileOpen(!profileOpen)}
                  id="profile-menu-trigger"
                >
                  <img src={avatarUrl} alt={displayName} className="nav-avatar" />
                  <span className="nav-username">{displayName}</span>
                </button>

                <AnimatePresence>
                  {profileOpen && (
                    <MotionDiv
                      className="profile-dropdown"
                      initial={{ opacity: 0, y: -10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -10, scale: 0.95 }}
                      transition={{ duration: 0.15 }}
                    >
                      <div className="dropdown-header">
                        <img src={avatarUrl} alt={displayName} />
                        <div>
                          <p className="dropdown-name">{displayName}</p>
                          <p className="dropdown-email">{currentUser?.email}</p>
                        </div>
                      </div>
                      <div className="dropdown-divider" />
                      <Link to="/profile" className="dropdown-item" onClick={() => setProfileOpen(false)} id="nav-profile-link">
                        <User size={16} />
                        Profile
                      </Link>
                      <Link to="/dashboard" className="dropdown-item" onClick={() => setProfileOpen(false)} id="nav-dashboard-link">
                        <LayoutDashboard size={16} />
                        Dashboard
                      </Link>
                      <Link to="/profile?tab=wishlist" className="dropdown-item" onClick={() => setProfileOpen(false)} id="nav-wishlist-link">
                        <Heart size={16} />
                        Wishlist
                      </Link>
                      <div className="dropdown-divider" />
                      <button className="dropdown-item logout-item" onClick={handleLogout} id="nav-logout-btn">
                        <LogOut size={16} />
                        Logout
                      </button>
                    </MotionDiv>
                  )}
                </AnimatePresence>
              </div>
            </>
          ) : (
            <div className="auth-buttons">
              <Link to="/login" className="btn-login" id="nav-login-btn">Login</Link>
              <Link to="/signup" className="btn-signup" id="nav-signup-btn">Sign Up</Link>
            </div>
          )}

          <button
            className="mobile-menu-btn"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
            id="mobile-menu-btn"
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <MotionDiv
            className="mobile-menu"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <form className="mobile-search" onSubmit={handleSearch}>
              <Search size={18} />
              <input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </form>
            {isAuthenticated ? (
              <>
                <Link to="/create" className="mobile-link" onClick={() => setMenuOpen(false)}>
                  <Plus size={18} /> Sell Product
                </Link>
                <Link to="/profile" className="mobile-link" onClick={() => setMenuOpen(false)}>
                  <User size={18} /> Profile
                </Link>
                <Link to="/dashboard" className="mobile-link" onClick={() => setMenuOpen(false)}>
                  <LayoutDashboard size={18} /> Dashboard
                </Link>
                <button className="mobile-link logout-mobile" onClick={handleLogout}>
                  <LogOut size={18} /> Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="mobile-link" onClick={() => setMenuOpen(false)}>Login</Link>
                <Link to="/signup" className="mobile-link" onClick={() => setMenuOpen(false)}>Sign Up</Link>
              </>
            )}
          </MotionDiv>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
