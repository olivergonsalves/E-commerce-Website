import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';

export default function CartPage() {
  const { items, total, updateQuantity, removeItem } = useCart();
  const navigate = useNavigate();
  const itemTotal = items.reduce((sum, item) => sum + item.quantity, 0);

  if (items.length === 0) {
    return (
      <section className="state-panel">
        <p className="eyebrow">Basket empty</p>
        <h1 className="page-title">Your produce basket is ready when you are.</h1>
        <p className="supporting-text">Add fruits, greens, and vegetables from the homepage to begin your order.</p>
        <Link to="/" className="text-link">
          Browse fresh picks
        </Link>
      </section>
    );
  }

  return (
    <section className="page-shell">
      <header className="section-header">
        <div>
          <p className="eyebrow">Review your order</p>
          <h1 className="page-title">Basket</h1>
        </div>
        <p className="summary-chip">{itemTotal} items selected</p>
      </header>

      <div className="cart-layout">
        <div className="stack">
          {items.map((item) => (
            <article className="cart-row" key={item.productId}>
              <img src={item.imageUrl} alt={item.name} className="cart-image" />
              <div className="cart-main">
                <div>
                  <p className="cart-name">{item.name}</p>
                  <p className="muted">Unit price ${item.price.toFixed(2)}</p>
                </div>
                <div className="qty-controls">
                  <button onClick={() => updateQuantity(item.productId, item.quantity - 1)} aria-label={`Decrease ${item.name}`}>
                    -
                  </button>
                  <span>{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.productId, item.quantity + 1)} aria-label={`Increase ${item.name}`}>
                    +
                  </button>
                </div>
              </div>
              <div className="cart-actions">
                <p className="line-total">${(item.price * item.quantity).toFixed(2)}</p>
                <button className="secondary-button" onClick={() => removeItem(item.productId)}>
                  Remove
                </button>
              </div>
            </article>
          ))}
        </div>

        <aside className="summary-card">
          <p className="summary-label">Order summary</p>
          <h2>Ready for checkout</h2>
          <div className="summary-rows">
            <div>
              <span>Items</span>
              <strong>{itemTotal}</strong>
            </div>
            <div>
              <span>Total</span>
              <strong>${total.toFixed(2)}</strong>
            </div>
          </div>
          <p className="supporting-text">Your current basket stays in Redis-backed cart storage until checkout clears it.</p>
          <button onClick={() => navigate('/checkout')}>Continue to checkout</button>
          <Link to="/" className="text-link">
            Add more produce
          </Link>
        </aside>
      </div>
    </section>
  );
}
