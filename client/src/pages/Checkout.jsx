import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCartStore } from '../store/cartStore';
import { useAuthStore } from '../store/authStore';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { CreditCard, MapPin, CheckCircle } from 'lucide-react';

const STEPS = ['Shipping', 'Payment', 'Review'];

export default function Checkout() {
  const [step, setStep] = useState(0);
  const [placing, setPlacing] = useState(false);
  const [orderId, setOrderId] = useState(null);
  const { items, totalPrice, clearCart } = useCartStore();
  const { user } = useAuthStore();
  const navigate = useNavigate();

  const [shipping, setShipping] = useState({
    street: user?.address?.street || '',
    city: user?.address?.city || '',
    state: user?.address?.state || '',
    zip: user?.address?.zip || '',
    country: user?.address?.country || 'United States',
  });
  const [payment, setPayment] = useState('Credit Card');

  const shippingCost = totalPrice() > 100 ? 0 : 9.99;
  const tax = parseFloat((totalPrice() * 0.1).toFixed(2));
  const total = parseFloat((totalPrice() + shippingCost + tax).toFixed(2));

  const handleShipping = (e) => {
    e.preventDefault();
    const { street, city, state, zip, country } = shipping;
    if (!street || !city || !state || !zip || !country) return toast.error('Please fill all address fields');
    setStep(1);
  };

  const placeOrder = async () => {
    setPlacing(true);
    try {
      const orderItems = items.map(i => ({ product: i._id, name: i.name, image: i.images?.[0] || '', price: i.price, quantity: i.quantity }));
      const { data } = await api.post('/orders', { orderItems, shippingAddress: shipping, paymentMethod: payment });
      // Simulate payment
      await api.put(`/orders/${data._id}/pay`, { id: `PAY-${Date.now()}`, status: 'COMPLETED', updateTime: new Date().toISOString(), emailAddress: user.email });
      clearCart();
      setOrderId(data._id);
      setStep(3);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Order failed');
    } finally {
      setPlacing(false);
    }
  };

  if (step === 3) return (
    <div className="order-success">
      <div className="success-icon"><CheckCircle size={72} color="#10b981" /></div>
      <h1>Order Placed Successfully!</h1>
      <p>Thank you for your order. You'll receive a confirmation shortly.</p>
      <p className="order-id">Order ID: <strong>{orderId}</strong></p>
      <div className="success-actions">
        <button className="btn-primary" onClick={() => navigate('/orders')} id="view-orders-btn">View My Orders</button>
        <button className="btn-ghost" onClick={() => navigate('/products')} id="continue-shopping-success">Continue Shopping</button>
      </div>
    </div>
  );

  return (
    <div className="checkout-page">
      <h1 className="checkout-title">Checkout</h1>

      {/* Steps */}
      <div className="checkout-steps">
        {STEPS.map((s, i) => (
          <div key={s} className={`step ${i === step ? 'active' : i < step ? 'done' : ''}`}>
            <div className="step-circle">{i < step ? '✓' : i + 1}</div>
            <span>{s}</span>
            {i < STEPS.length - 1 && <div className="step-line" />}
          </div>
        ))}
      </div>

      <div className="checkout-layout">
        <div className="checkout-main">
          {step === 0 && (
            <form onSubmit={handleShipping} className="checkout-section" id="shipping-form">
              <h2><MapPin size={20} /> Shipping Address</h2>
              <div className="form-group">
                <label htmlFor="street">Street Address</label>
                <input id="street" value={shipping.street} onChange={e => setShipping({ ...shipping, street: e.target.value })} placeholder="123 Main St" required />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="city">City</label>
                  <input id="city" value={shipping.city} onChange={e => setShipping({ ...shipping, city: e.target.value })} placeholder="New York" required />
                </div>
                <div className="form-group">
                  <label htmlFor="state">State</label>
                  <input id="state" value={shipping.state} onChange={e => setShipping({ ...shipping, state: e.target.value })} placeholder="NY" required />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="zip">ZIP Code</label>
                  <input id="zip" value={shipping.zip} onChange={e => setShipping({ ...shipping, zip: e.target.value })} placeholder="10001" required />
                </div>
                <div className="form-group">
                  <label htmlFor="country">Country</label>
                  <input id="country" value={shipping.country} onChange={e => setShipping({ ...shipping, country: e.target.value })} placeholder="United States" required />
                </div>
              </div>
              <button type="submit" className="btn-submit" id="shipping-next-btn">Continue to Payment</button>
            </form>
          )}

          {step === 1 && (
            <div className="checkout-section" id="payment-section">
              <h2><CreditCard size={20} /> Payment Method</h2>
              {['Credit Card', 'Debit Card', 'PayPal', 'Cash on Delivery'].map(m => (
                <label key={m} className={`payment-option ${payment === m ? 'selected' : ''}`} id={`pay-${m.toLowerCase().replace(/\s/g,'-')}`}>
                  <input type="radio" name="payment" value={m} checked={payment === m} onChange={() => setPayment(m)} />
                  <span>{m}</span>
                </label>
              ))}
              {(payment === 'Credit Card' || payment === 'Debit Card') && (
                <div className="card-fields">
                  <div className="form-group">
                    <label>Card Number</label>
                    <input placeholder="4242 4242 4242 4242" id="card-number" />
                  </div>
                  <div className="form-row">
                    <div className="form-group"><label>Expiry</label><input placeholder="MM/YY" id="card-expiry" /></div>
                    <div className="form-group"><label>CVV</label><input placeholder="123" id="card-cvv" type="password" /></div>
                  </div>
                </div>
              )}
              <div className="checkout-nav">
                <button className="btn-ghost" onClick={() => setStep(0)} id="back-to-shipping">Back</button>
                <button className="btn-submit" onClick={() => setStep(2)} id="payment-next-btn">Review Order</button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="checkout-section" id="review-section">
              <h2>Review Your Order</h2>
              <div className="review-address">
                <h4>Shipping to:</h4>
                <p>{shipping.street}, {shipping.city}, {shipping.state} {shipping.zip}, {shipping.country}</p>
              </div>
              <div className="review-payment"><h4>Payment:</h4><p>{payment}</p></div>
              <div className="review-items">
                {items.map(item => (
                  <div key={item._id} className="review-item">
                    <img src={item.images?.[0] || ''} alt={item.name} />
                    <span>{item.name}</span>
                    <span>x{item.quantity}</span>
                    <span>${(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <div className="checkout-nav">
                <button className="btn-ghost" onClick={() => setStep(1)} id="back-to-payment">Back</button>
                <button className="btn-submit" onClick={placeOrder} disabled={placing} id="place-order-btn">
                  {placing ? <span className="spinner" /> : `Place Order — $${total}`}
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="checkout-summary">
          <h3>Order Summary</h3>
          {items.map(item => (
            <div key={item._id} className="summary-item">
              <span>{item.name} x{item.quantity}</span>
              <span>${(item.price * item.quantity).toFixed(2)}</span>
            </div>
          ))}
          <div className="summary-divider" />
          <div className="summary-row"><span>Subtotal</span><span>${totalPrice().toFixed(2)}</span></div>
          <div className="summary-row"><span>Shipping</span><span>{shippingCost === 0 ? 'FREE' : `$${shippingCost}`}</span></div>
          <div className="summary-row"><span>Tax</span><span>${tax}</span></div>
          <div className="summary-row total"><span>Total</span><span>${total}</span></div>
        </div>
      </div>
    </div>
  );
}
