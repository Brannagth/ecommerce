import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../services/CartContext';
import { useToast } from '../components/Toast';
import { ordersApi } from '../services/api';
import './Cart.css';

export default function Cart() {
  const { cart, removeItem, changeQty, clearCart, total, count, shipping } = useCart();
  const showToast = useToast();
  const navigate  = useNavigate();
  const [name,    setName]    = useState('');
  const [email,   setEmail]   = useState('');
  const [loading, setLoading] = useState(false);

  const handleCheckout = async () => {
    if (cart.length === 0) return;
    setLoading(true);
    try {
      await ordersApi.create({ items: cart, customer: name, email });
      clearCart();
      showToast('🎉 Order placed successfully!', 'success');
      navigate('/');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  if (cart.length === 0) return (
    <main className="cart-empty-page">
      <div className="cart-empty-content">
        <span>🛒</span>
        <h2>Your cart is empty</h2>
        <p>Add some gear from our store.</p>
        <Link to="/shop" className="btn-primary">Browse store →</Link>
      </div>
    </main>
  );

  return (
    <main className="cart-page">
      <div className="cart-header">
        <h1 className="cart-title">MY CART</h1>
        <span className="cart-item-count">{count} item{count !== 1 ? 's' : ''}</span>
      </div>

      <div className="cart-layout">
        {/* Items */}
        <div className="cart-items">
          {cart.map(item => (
            <div key={item.product_id} className="cart-item">
              <div className="cart-item-img">
                {item.image_url
                  ? <img src={item.image_url} alt={item.name} onError={e => { e.target.style.display='none'; }} />
                  : <span>{item.emoji || '📦'}</span>
                }
              </div>
              <div className="cart-item-info">
                <h3>{item.name}</h3>
                <p className="cart-item-price">${Number(item.price).toLocaleString('es-CL')} ea.</p>
              </div>
              <div className="qty-control">
                <button className="qty-btn" onClick={() => changeQty(item.product_id, -1)}>−</button>
                <span className="qty-val">{item.quantity}</span>
                <button className="qty-btn" onClick={() => changeQty(item.product_id, 1)}>+</button>
              </div>
              <div className="cart-item-subtotal">
                ${(item.price * item.quantity).toLocaleString('es-CL')}
              </div>
              <button className="remove-btn" onClick={() => { removeItem(item.product_id); showToast('Item removed'); }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="3,6 5,6 21,6"/><path d="M19,6l-1,14H6L5,6"/><path d="M10,11v6M14,11v6"/>
                </svg>
              </button>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="cart-summary">
          <h2>Resumen</h2>

          <div className="summary-rows">
            <div className="summary-row">
              <span>Subtotal</span>
              <span>${total.toLocaleString('es-CL')}</span>
            </div>
            <div className="summary-row">
              <span>Shipping</span>
              <span>{shipping === 0 ? <span className="free-tag">¡Free!</span> : `$${shipping.toLocaleString('es-CL')}`}</span>
            </div>
            {shipping > 0 && (
              <p className="free-hint">Add ${(50000 - total).toLocaleString('es-CL')} more for free shipping</p>
            )}
            <div className="summary-row total-row">
              <span>Total</span>
              <span>${(total + shipping).toLocaleString('es-CL')}</span>
            </div>
          </div>

          {/* Datos opcionales */}
          <div className="checkout-fields">
            <p className="fields-label">Contact info (optional)</p>
            <input
              type="text"
              placeholder="Your name"
              value={name}
              onChange={e => setName(e.target.value)}
            />
            <input
              type="email"
              placeholder="Your email"
              value={email}
              onChange={e => setEmail(e.target.value)}
            />
          </div>

          <button className="checkout-btn" onClick={handleCheckout} disabled={loading}>
            {loading ? <span className="spinner" /> : 'Finalizar compra →'}
          </button>

          <Link to="/shop" className="continue-link">← Seguir comprando</Link>
        </div>
      </div>
    </main>
  );
}
