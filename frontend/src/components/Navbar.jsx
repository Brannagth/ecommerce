import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useCart } from '../services/CartContext';
import './Navbar.css';

export default function Navbar() {
  const { count }       = useCart();
  const location        = useLocation();
  const [open, setOpen] = useState(false);

  const links = [
    { to: '/',      label: 'Home'    },
    { to: '/shop',  label: 'Shop'    },
    { to: '/about', label: 'About'   },
  ];

  return (
    <header className="navbar">
      <div className="navbar-inner">

        {/* Logo */}
        <Link to="/" className="navbar-logo">
          <svg className="logo-icon" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <polygon points="12,2 22,20 2,20"/>
          </svg>
          <span className="logo-peak">PEAK</span>
          <span className="logo-gear">GEAR</span>
        </Link>

        {/* Desktop nav */}
        <nav className="navbar-links">
          {links.map(l => (
            <Link key={l.to} to={l.to}
              className={`navbar-link ${location.pathname === l.to ? 'active' : ''}`}>
              {l.label}
            </Link>
          ))}
        </nav>

        {/* Actions */}
        <div className="navbar-actions">
          <Link to="/cart" className="navbar-cart" title="Cart">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/>
              <line x1="3" y1="6" x2="21" y2="6"/>
              <path d="M16 10a4 4 0 01-8 0"/>
            </svg>
            {count > 0 && <span className="cart-badge">{count}</span>}
          </Link>

          <Link to="/admin"
            className={`admin-btn ${location.pathname === '/admin' ? 'admin-btn-active' : ''}`}
            title="Admin panel">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 2a5 5 0 015 5 5 5 0 01-5 5 5 5 0 01-5-5 5 5 0 015-5M3 21c0-4 4-7 9-7s9 3 9 7"/>
            </svg>
            Admin
          </Link>

          <button className="hamburger" onClick={() => setOpen(!open)} aria-label="Menu">
            <span className={open ? 'bar open' : 'bar'} />
            <span className={open ? 'bar open' : 'bar'} />
            <span className={open ? 'bar open' : 'bar'} />
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <div className={`mobile-menu ${open ? 'open' : ''}`}>
        {links.map(l => (
          <Link key={l.to} to={l.to} className="mobile-link" onClick={() => setOpen(false)}>
            {l.label}
          </Link>
        ))}
        <Link to="/cart" className="mobile-link" onClick={() => setOpen(false)}>
          Cart {count > 0 && `(${count})`}
        </Link>
        <Link to="/admin" className="mobile-link mobile-admin" onClick={() => setOpen(false)}>
          Admin Panel
        </Link>
      </div>
    </header>
  );
}
