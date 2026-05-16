import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { Package, ExternalLink } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const { data } = await api.get('/orders/my');
        setOrders(data);
      } catch (err) {
        toast.error('Failed to load orders');
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  if (loading) return <div className="page-loader"><span className="spinner"></span></div>;

  if (orders.length === 0) {
    return (
      <div className="orders-empty">
        <Package size={64} color="#585b70" />
        <h2>No orders found</h2>
        <p>You haven't placed any orders yet.</p>
        <Link to="/products" className="btn-primary">Start Shopping</Link>
      </div>
    );
  }

  return (
    <div className="orders-page">
      <h1 className="page-title">My Orders</h1>
      <div className="orders-list">
        {orders.map(order => (
          <div key={order._id} className="order-card">
            <div className="order-header">
              <div className="order-info">
                <span className="order-id">Order #{order._id.substring(order._id.length - 8)}</span>
                <span className="order-date">{new Date(order.createdAt).toLocaleDateString()}</span>
              </div>
              <div className="order-status-wrap">
                <span className={`status-badge status-${order.status.toLowerCase()}`}>{order.status}</span>
                <span className={`status-badge ${order.isPaid ? 'status-paid' : 'status-unpaid'}`}>
                  {order.isPaid ? 'Paid' : 'Unpaid'}
                </span>
              </div>
            </div>
            
            <div className="order-body">
              <div className="order-items-preview">
                {order.orderItems.map((item, idx) => (
                  <div key={idx} className="order-item-mini">
                    <img src={item.image || 'https://via.placeholder.com/50'} alt={item.name} />
                    <div className="item-mini-details">
                      <span className="item-mini-name">{item.name}</span>
                      <span className="item-mini-qty">Qty: {item.quantity}</span>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="order-footer">
                <div className="order-total">
                  <span>Total Amount</span>
                  <strong>${order.totalPrice.toFixed(2)}</strong>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
