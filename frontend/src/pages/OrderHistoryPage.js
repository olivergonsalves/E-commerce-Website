import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';

export default function OrderHistoryPage() {
  const { userId } = useCart();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadOrders() {
      const response = await fetch('/api/orders');
      const data = await response.json();
      const userOrders = (data || []).filter((order) => String(order.user_id) === String(userId));
      setOrders(userOrders);
      setLoading(false);
    }

    loadOrders();
  }, [userId]);

  if (loading) {
    return (
      <section className="state-panel">
        <p className="eyebrow">Loading orders</p>
        <h1 className="page-title">Fetching your delivery history...</h1>
      </section>
    );
  }

  return (
    <section className="page-shell">
      <header className="section-header">
        <div>
          <p className="eyebrow">Past purchases</p>
          <h1 className="page-title">Order history</h1>
        </div>
        <p className="summary-chip">{orders.length} orders found</p>
      </header>
      {orders.length === 0 ? (
        <div className="state-panel">
          <p className="supporting-text">No produce orders have been placed yet.</p>
          <Link to="/" className="text-link">
            Start shopping
          </Link>
        </div>
      ) : (
        <div className="order-list">
          {orders.map((order) => {
            const total = (order.items || []).reduce(
              (sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 0),
              0
            );

            return (
              <article key={order.id} className="order-card">
                <div className="order-card-header">
                  <h3>Order #{order.id}</h3>
                  <span className="order-status">{order.status}</span>
                </div>
                <p className="muted">Placed: {new Date(order.created_at).toLocaleString()}</p>
                <div className="order-items">
                  {(order.items || []).map((item) => (
                    <div key={`${order.id}-${item.productId}`} className="order-item-row">
                      <span>{item.name}</span>
                      <span>
                        {item.quantity} x ${Number(item.price).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
                <p className="order-total">Total: ${total.toFixed(2)}</p>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
