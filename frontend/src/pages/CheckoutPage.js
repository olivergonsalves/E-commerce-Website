import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';

export default function CheckoutPage() {
  const [form, setForm] = useState({ name: '', email: '', shipping_address: '' });
  const [submitting, setSubmitting] = useState(false);
  const { items, clearCart, total, userId } = useCart();
  const navigate = useNavigate();

  const onChange = (event) => {
    setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }));
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    if (items.length === 0) {
      return;
    }

    setSubmitting(true);
    const payload = {
      user_id: userId,
      name: form.name,
      email: form.email,
      shipping_address: form.shipping_address,
      status: 'pending',
      items
    };

    const response = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      setSubmitting(false);
      return;
    }

    const order = await response.json();
    await clearCart();
    navigate(`/confirmation/${order.id}`);
  };

  if (items.length === 0) {
    return (
      <section className="state-panel">
        <p className="eyebrow">Checkout unavailable</p>
        <h1 className="page-title">Your basket is empty.</h1>
        <p className="supporting-text">Add produce to your basket before placing a delivery order.</p>
        <Link to="/" className="text-link">
          Return to the catalog
        </Link>
      </section>
    );
  }

  return (
    <section className="page-shell">
      <header className="section-header">
        <div>
          <p className="eyebrow">Final step</p>
          <h1 className="page-title">Checkout</h1>
        </div>
        <p className="summary-chip">{items.length} line items</p>
      </header>

      <div className="checkout-layout">
        <form onSubmit={onSubmit} className="checkout-form panel">
          <label className="field-label">
            Full name
            <input name="name" value={form.name} onChange={onChange} required />
          </label>
          <label className="field-label">
            Email
            <input name="email" type="email" value={form.email} onChange={onChange} required />
          </label>
          <label className="field-label">
            Delivery address
            <textarea name="shipping_address" value={form.shipping_address} onChange={onChange} required />
          </label>
          <button type="submit" disabled={submitting || items.length === 0}>
            {submitting ? 'Placing order...' : 'Place order'}
          </button>
        </form>

        <aside className="summary-card">
          <p className="summary-label">Delivery summary</p>
          <h2>Fresh produce on the way</h2>
          <div className="mini-order-list">
            {items.map((item) => (
              <div key={item.productId} className="mini-order-row">
                <span>{item.name}</span>
                <span>
                  {item.quantity} x ${item.price.toFixed(2)}
                </span>
              </div>
            ))}
          </div>
          <div className="summary-rows">
            <div>
              <span>Total</span>
              <strong>${total.toFixed(2)}</strong>
            </div>
          </div>
          <p className="supporting-text">Orders post to the existing order-service and then clear the Redis cart after success.</p>
        </aside>
      </div>
    </section>
  );
}
