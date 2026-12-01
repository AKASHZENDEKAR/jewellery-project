import { useState } from 'react';
import { Link } from 'react-router-dom';
import SearchBar from './SearchBar';

function Navbar({ cartCount = 0, user = null, onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false);

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <header className="navbar">
      <div className="announcement-bar">
        Hallmarked 22K Gold &bull; Certified Diamonds &bull; 925 Sterling Silver
      </div>
      <div className="container navbar-inner">
        <Link to="/" className="brand-logo" onClick={closeMenu}>
          <span className="brand-title">AURELIA</span>
          <span className="brand-sub">Fine Jewellery</span>
        </Link>

        <button
          type="button"
          className="mobile-menu-btn"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-expanded={menuOpen}
        >
          {menuOpen ? 'Close' : 'Menu'}
        </button>

        <nav className={`nav-links ${menuOpen ? 'open' : ''}`} aria-label="Main Navigation">
          <Link to="/" className="nav-link" onClick={closeMenu}>Home</Link>
          <Link to="/products?metal=Gold" className="nav-link" onClick={closeMenu}>Gold</Link>
          <Link to="/products?metal=Silver" className="nav-link" onClick={closeMenu}>Silver</Link>
          <Link to="/products?metal=Diamond" className="nav-link" onClick={closeMenu}>Diamond</Link>
          <Link to="/products" className="nav-link" onClick={closeMenu}>Collections</Link>
        </nav>

        <div className={`nav-actions ${menuOpen ? 'open' : ''}`}>
          <SearchBar />
          <Link to="/wishlist" className="nav-icon-link" onClick={closeMenu}>
            Wishlist
          </Link>

          {user ? (
            <>
              <Link to="/orders" className="nav-icon-link" onClick={closeMenu}>
                Orders
              </Link>
              <Link to="/profile" className="nav-icon-link" onClick={closeMenu}>
                {user.first_name || user.username}
              </Link>
              {user.is_staff && (
                <Link to="/admin" className="nav-icon-link" onClick={closeMenu}>
                  Admin
                </Link>
              )}
              <button
                type="button"
                className="nav-logout-btn"
                onClick={() => {
                  closeMenu();
                  onLogout();
                }}
              >
                Logout
              </button>
            </>
          ) : (
            <Link to="/login" className="nav-icon-link" onClick={closeMenu}>
              Account
            </Link>
          )}

          <Link to="/cart" className="nav-icon-link" onClick={closeMenu}>
            Cart
            <span className="cart-badge">{cartCount}</span>
          </Link>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
