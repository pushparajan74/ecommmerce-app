import { Link, useNavigate } from 'react-router-dom';
import { useCartStore } from '../store/cartStore';
import { Trash2, Plus, Minus, ArrowRight, ShoppingBag } from 'lucide-react';

export default function Cart() {
  const { items, updateQuantity, removeFromCart, totalPrice } = useCartStore();
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <div className="cart-empty">
        <ShoppingBag size={64} color="#585b70" />
        <h2>Your cart is empty</h2>
        <p>Looks like you haven't added anything yet.</p>
        <Link to="/products" className="btn-primary" id="start-shopping-btn">Start Shopping</Link>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <h1 className="cart-title">Shopping Cart</h1>
      <div className="cart-layout">
        <div className="cart-items">
          {items.map((item) => (
            <div key={item._id} className="cart-item">
              <img src={item.images?.[0] || 'https://via.placeholder.com/150'} alt={item.name} className="cart-item-image" />
              <div className="cart-item-details">
                <Link to={`/products/${item._id}`} className="cart-item-name">{item.name}</Link>
                <span className="cart-item-price">${item.price.toFixed(2)}</span>
              </div>
              <div className="cart-item-actions">
                <div className="qty-controls">
                  <button onClick={() => updateQuantity(item._id, Math.max(1, item.quantity - 1))} className="qty-btn"><Minus size={16} /></button>
                  <span className="qty-value">{item.quantity}</span>
                  <button onClick={() => updateQuantity(item._id, item.quantity + 1)} className="qty-btn" disabled={item.quantity >= item.stock}><Plus size={16} /></button>
                </div>
                <button onClick={() => removeFromCart(item._id)} className="remove-btn" title="Remove item">
                  <Trash2 size={20} />
                </button>
              </div>
            </div>
          ))}
        </div>
        
        <div className="cart-summary">
          <h3>Order Summary</h3>
          <div className="summary-row">
            <span>Subtotal ({items.reduce((a, c) => a + c.quantity, 0)} items)</span>
            <span>${totalPrice().toFixed(2)}</span>
          </div>
          <div className="summary-row">
            <span>Shipping</span>
            <span>Calculated at checkout</span>
          </div>
          <div className="summary-divider" />
          <div className="summary-row total">
            <span>Estimated Total</span>
            <span>${totalPrice().toFixed(2)}</span>
          </div>
          <button className="btn-submit checkout-btn" onClick={() => navigate('/checkout')} id="proceed-checkout-btn">
            Proceed to Checkout <ArrowRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
