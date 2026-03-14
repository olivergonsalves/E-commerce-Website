import React, { useEffect, useState } from 'react';
import { useCart } from '../context/CartContext';

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();

  const highlights = [
    {
      title: 'Seasonal produce',
      text: 'A clean catalog of everyday staples and peak-season picks.'
    },
    {
      title: 'Packed with care',
      text: 'Produce is portioned for home kitchens, meal prep, and family orders.'
    },
    {
      title: 'Quick checkout',
      text: 'Cart, order placement, and history stay exactly where you expect them.'
    }
  ];

  useEffect(() => {
    async function loadProducts() {
      try {
        const response = await fetch('/api/products');
        const data = await response.json();
        setProducts(data);
      } finally {
        setLoading(false);
      }
    }
    loadProducts();
  }, []);

  if (loading) {
    return (
      <section className="state-panel">
        <p className="eyebrow">Preparing today&apos;s selection</p>
        <h1 className="page-title">Loading the produce catalog...</h1>
      </section>
    );
  }

  const categoryCount = new Set(products.map((product) => product.category)).size;

  return (
    <div className="home-layout">
      <section className="hero-panel">
        <div className="hero-copy">
          <p className="eyebrow">Modern produce delivery</p>
          <h1 className="hero-title">Fresh fruits and vegetables for calm, confident weekly ordering.</h1>
          <p className="hero-text">
            Verdant Market is designed for everyday produce shopping: clean browsing, dependable
            ordering, and a curated mix of fruit, greens, and kitchen staples.
          </p>
          <div className="hero-actions">
            <a href="#catalog" className="button-link">
              Shop today&apos;s harvest
            </a>
            <p className="hero-note">Eco-friendly styling, practical flows, and the same working checkout journey.</p>
          </div>
        </div>
        <aside className="hero-summary">
          <p className="summary-label">At a glance</p>
          <div className="hero-metrics">
            <div>
              <strong>{products.length}</strong>
              <span>produce picks</span>
            </div>
            <div>
              <strong>{categoryCount}</strong>
              <span>fresh categories</span>
            </div>
            <div>
              <strong>Same day</strong>
              <span>order packing</span>
            </div>
          </div>
        </aside>
      </section>

      <section className="feature-strip" aria-label="Store highlights">
        {highlights.map((highlight) => (
          <article key={highlight.title} className="feature-card">
            <h2>{highlight.title}</h2>
            <p>{highlight.text}</p>
          </article>
        ))}
      </section>

      <section className="products-section" id="catalog">
        <header className="catalog-header">
          <div>
            <p className="eyebrow">Shop the catalog</p>
            <h2 className="page-title">Fresh produce for home delivery</h2>
          </div>
          <p className="catalog-meta">Simple pricing, consistent stock visibility, and produce-focused demo data.</p>
        </header>

        <div className="grid">
          {products.map((product, index) => (
            <article
              key={product._id}
              className="card card-enter"
              style={{ animationDelay: `${index * 70}ms` }}
            >
              <img src={product.imageUrl} alt={product.name} className="product-image" />
              <div className="card-body">
                <span className="product-badge">{product.category}</span>
                <h3 className="product-title">{product.name}</h3>
                <p className="product-description">{product.description}</p>
                <p className="stock-text">{product.stock} ready for dispatch</p>
                <div className="card-footer">
                  <p className="price">${product.price.toFixed(2)}</p>
                  <button onClick={() => addToCart(product)} disabled={product.stock <= 0}>
                    {product.stock > 0 ? 'Add to basket' : 'Out of stock'}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
