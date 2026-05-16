import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, User, LogOut, Package, Settings, Search } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useCartStore } from '../store/cartStore';

export default function Navbar() {
  const { isAuthenticated, isAdmin, user, logout } = useAuthStore();
  const { items } = useCartStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const cartCount = items.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <nav className="navbar">
      <div className="nav-container">
        <Link to="/" className="nav-logo">
          <Package size={24} color="#89b4fa" />
          <span>ShopSphere</span>
        </Link>
        
        <div className="nav-search">
          <input type="text" placeholder="Search products..." id="nav-search-input" />
          <button className="search-btn"><Search size={18} /></button>
        </div>

        <div className="nav-links">
          <Link to="/products" className="nav-link" id="nav-products">Products</Link>
          
          <Link to="/cart" className="nav-link cart-link" id="nav-cart">
            <ShoppingCart size={20} />
            {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
          </Link>

          {isAuthenticated() ? (
            <div className="nav-dropdown">
              <button className="nav-profile-btn" id="nav-profile-btn">
                <User size={20} /> <span>{user?.name}</span>
              </button>
              <div className="dropdown-menu">
                {isAdmin() && (
                  <Link to="/admin" className="dropdown-item" id="nav-admin">
                    <Settings size={16} /> Admin Dashboard
                  </Link>
                )}
                <Link to="/orders" className="dropdown-item" id="nav-orders">
                  <Package size={16} /> My Orders
                </Link>
                <button onClick={handleLogout} className="dropdown-item text-red" id="nav-logout">
                  <LogOut size={16} /> Logout
                </button>
              </div>
            </div>
          ) : (
            <div className="nav-auth">
              <Link to="/login" className="btn-ghost" id="nav-login">Login</Link>
              <Link to="/register" className="btn-primary" id="nav-register">Sign Up</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
