import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

const CartContext = createContext(null);

const USER_ID_KEY = 'verdant-market-user-id';

function ensureUserId() {
  const existing = localStorage.getItem(USER_ID_KEY);
  if (existing) {
    return existing;
  }
  const generated = `guest-${Math.random().toString(36).slice(2, 10)}`;
  localStorage.setItem(USER_ID_KEY, generated);
  return generated;
}

export function CartProvider({ children }) {
  const [userId] = useState(ensureUserId);
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);

  const refreshCart = async () => {
    const response = await fetch(`/api/cart/${userId}`);
    const data = await response.json();
    setItems(data.items || []);
    setTotal(data.total || 0);
  };

  useEffect(() => {
    refreshCart();
  }, []);

  const addToCart = async (product, quantity = 1) => {
    await fetch(`/api/cart/${userId}/add`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        productId: product._id,
        name: product.name,
        price: product.price,
        imageUrl: product.imageUrl,
        quantity
      })
    });
    await refreshCart();
  };

  const updateQuantity = async (productId, quantity) => {
    await fetch(`/api/cart/${userId}/item/${productId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ quantity })
    });
    await refreshCart();
  };

  const removeItem = async (productId) => {
    await fetch(`/api/cart/${userId}/item/${productId}`, { method: 'DELETE' });
    await refreshCart();
  };

  const clearCart = async () => {
    await fetch(`/api/cart/${userId}/clear`, { method: 'DELETE' });
    setItems([]);
    setTotal(0);
  };

  const itemCount = useMemo(() => items.reduce((acc, item) => acc + item.quantity, 0), [items]);

  return (
    <CartContext.Provider
      value={{
        userId,
        items,
        total,
        itemCount,
        addToCart,
        updateQuantity,
        removeItem,
        clearCart,
        refreshCart
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used inside CartProvider');
  }
  return context;
}
