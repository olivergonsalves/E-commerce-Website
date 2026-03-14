import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { itemCount } = useCart();

  return (
    <header className="navbar">
      <Link to="/" className="brand" aria-label="Verdant Market homepage">
        <span className="brand-mark">VM</span>
        <span className="brand-copy">
          <span className="brand-name">Verdant Market</span>
          <span className="brand-tagline">Fresh fruits and vegetables</span>
        </span>
      </Link>
      <nav className="nav-links">
        <Link to="/orders" className="nav-pill">
          Orders
        </Link>
        <Link to="/cart" className="nav-pill nav-pill-strong">
          Basket <span className="nav-count">{itemCount}</span>
        </Link>
      </nav>
    </header>
  );
}
