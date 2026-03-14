import React from 'react';
import { Link, useParams } from 'react-router-dom';

export default function ConfirmationPage() {
  const { orderId } = useParams();

  return (
    <section className="confirmation-card">
      <p className="eyebrow">Order received</p>
      <h1 className="page-title">Your produce order has been confirmed.</h1>
      <p className="supporting-text">
        The order-service recorded your purchase and the basket has been cleared for your next visit.
      </p>
      <div className="confirmation-code">Order #{orderId}</div>
      <div className="action-row">
        <Link to="/" className="text-link">
          Continue shopping
        </Link>
        <Link to="/orders" className="text-link">
          View order history
        </Link>
      </div>
    </section>
  );
}
