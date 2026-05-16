import { useState, useEffect } from 'react';
import { Check, Truck, XCircle, Package } from 'lucide-react';
import api from '../../api/axios';
import toast from 'react-hot-toast';

export default function ManageOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    try {
      const { data } = await api.get('/orders');
      setOrders(data.orders || []);
    } catch (err) {
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/orders/${id}/status`, { status });
      toast.success(`Order marked as ${status}`);
      fetchOrders();
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  if (loading) return <div className="page-loader"><span className="spinner"></span></div>;

  return (
    <div className="admin-page">
      <h1 className="page-title">Manage Orders</h1>
      
      <div className="table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>User</th>
              <th>Date</th>
              <th>Total</th>
              <th>Paid</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {orders.map(order => (
              <tr key={order._id}>
                <td>{order._id.substring(order._id.length - 8)}</td>
                <td>
                  <div>{order.user?.name}</div>
                  <div className="text-sm text-gray">{order.user?.email}</div>
                </td>
                <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                <td>${order.totalPrice.toFixed(2)}</td>
                <td>{order.isPaid ? '✅' : '❌'}</td>
                <td>
                  <span className={`status-badge status-${order.status.toLowerCase()}`}>
                    {order.status}
                  </span>
                </td>
                <td>
                  <div className="action-btns">
                    {order.status === 'pending' && (
                      <button className="btn-small bg-blue" onClick={() => updateStatus(order._id, 'processing')} title="Mark Processing">
                        <Package size={14} />
                      </button>
                    )}
                    {order.status === 'processing' && (
                      <button className="btn-small bg-purple" onClick={() => updateStatus(order._id, 'shipped')} title="Mark Shipped">
                        <Truck size={14} />
                      </button>
                    )}
                    {order.status === 'shipped' && (
                      <button className="btn-small bg-green" onClick={() => updateStatus(order._id, 'delivered')} title="Mark Delivered">
                        <Check size={14} />
                      </button>
                    )}
                    {!['cancelled', 'delivered'].includes(order.status) && (
                      <button className="btn-small bg-red" onClick={() => updateStatus(order._id, 'cancelled')} title="Cancel Order">
                        <XCircle size={14} />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {orders.length === 0 && (
              <tr><td colSpan="7" className="text-center">No orders found</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
