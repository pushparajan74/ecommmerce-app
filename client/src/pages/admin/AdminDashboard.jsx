import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Users, Package, ShoppingBag, DollarSign } from 'lucide-react';
import api from '../../api/axios';
import toast from 'react-hot-toast';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await api.get('/orders/stats');
        setStats(data);
      } catch (err) {
        toast.error('Failed to load dashboard stats');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <div className="page-loader"><span className="spinner"></span></div>;

  return (
    <div className="admin-dashboard">
      <h1 className="page-title">Admin Dashboard</h1>
      
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon bg-blue"><ShoppingBag /></div>
          <div className="stat-info">
            <h3>Total Orders</h3>
            <p>{stats?.totalOrders || 0}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon bg-green"><DollarSign /></div>
          <div className="stat-info">
            <h3>Total Revenue</h3>
            <p>${(stats?.totalRevenue || 0).toFixed(2)}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon bg-purple"><Package /></div>
          <div className="stat-info">
            <h3>Products</h3>
            <p>Manage Catalog</p>
          </div>
          <Link to="/admin/products" className="stat-link">View</Link>
        </div>
      </div>

      <div className="dashboard-content">
        <h2>Recent Orders</h2>
        <div className="table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>User</th>
                <th>Date</th>
                <th>Total</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {stats?.recentOrders?.map(order => (
                <tr key={order._id}>
                  <td>{order._id.substring(order._id.length - 8)}</td>
                  <td>{order.user?.name || 'Unknown'}</td>
                  <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                  <td>${order.totalPrice.toFixed(2)}</td>
                  <td><span className={`status-badge status-${order.status.toLowerCase()}`}>{order.status}</span></td>
                </tr>
              ))}
              {!stats?.recentOrders?.length && (
                <tr><td colSpan="5" className="text-center">No recent orders</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
