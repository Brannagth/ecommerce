import { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [cart, setCart] = useState(() => {
    try { return JSON.parse(localStorage.getItem('nmbanim_cart') || '[]'); }
    catch { return []; }
  });

  useEffect(() => {
    localStorage.setItem('nmbanim_cart', JSON.stringify(cart));
  }, [cart]);

  const addItem = (product) => {
    setCart(prev => {
      const existing = prev.find(i => i.product_id === product.id);
      if (existing) return prev.map(i => i.product_id === product.id ? { ...i, quantity: i.quantity + 1 } : i);
      return [...prev, { product_id: product.id, name: product.name, price: product.price, emoji: product.emoji, image_url: product.image_url, quantity: 1 }];
    });
  };

  const removeItem = (productId) => setCart(prev => prev.filter(i => i.product_id !== productId));

  const changeQty = (productId, delta) => {
    setCart(prev => {
      const updated = prev.map(i => i.product_id === productId ? { ...i, quantity: i.quantity + delta } : i);
      return updated.filter(i => i.quantity > 0);
    });
  };

  const clearCart = () => setCart([]);

  const total    = cart.reduce((s, i) => s + i.price * i.quantity, 0);
  const count    = cart.reduce((s, i) => s + i.quantity, 0);
  const shipping = total > 50000 ? 0 : 3990;

  return (
    <CartContext.Provider value={{ cart, addItem, removeItem, changeQty, clearCart, total, count, shipping }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
