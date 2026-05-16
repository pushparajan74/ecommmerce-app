import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Star, ShoppingBag, Shield, Truck, HeartHandshake, ChevronRight } from 'lucide-react';
import api from '../api/axios';
import ProductCard from '../components/ProductCard';

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/products/featured').then(r => setFeatured(r.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const categories = [
    { name: 'Electronics', icon: '💻', color: '#6366f1' },
    { name: 'Clothing', icon: '👕', color: '#ec4899' },
    { name: 'Books', icon: '📚', color: '#f59e0b' },
    { name: 'Home & Garden', icon: '🏡', color: '#10b981' },
    { name: 'Sports', icon: '⚽', color: '#3b82f6' },
    { name: 'Beauty', icon: '💄', color: '#f43f5e' },
  ];

  return (
    <div className="home-page">
      {/* Hero */}
      <section className="hero">
        <div className="hero-content">
          <div className="hero-badge">✨ New Arrivals Every Week</div>
          <h1 className="hero-title">
            Shop the Future,<br />
            <span className="gradient-text">Delivered Today</span>
          </h1>
          <p className="hero-subtitle">Discover thousands of premium products at unbeatable prices. Fast shipping, easy returns, and world-class customer service.</p>
          <div className="hero-actions">
            <button className="btn-hero-primary" onClick={() => navigate('/products')} id="hero-shop-now">
              Shop Now <ArrowRight size={20} />
            </button>
            <Link to="/register" className="btn-hero-ghost" id="hero-join">Join Free</Link>
          </div>
          <div className="hero-stats">
            <div className="stat"><strong>50K+</strong><span>Products</span></div>
            <div className="stat-divider" />
            <div className="stat"><strong>200K+</strong><span>Customers</span></div>
            <div className="stat-divider" />
            <div className="stat"><strong>4.9★</strong><span>Rating</span></div>
          </div>
        </div>
        <div className="hero-visual">
          <div className="hero-blob" />
          <div className="floating-card card-1">
            <span>🎁</span>
            <div><strong>Free Shipping</strong><p>Orders over $100</p></div>
          </div>
          <div className="floating-card card-2">
            <span>⚡</span>
            <div><strong>Flash Sale</strong><p>Up to 60% OFF</p></div>
          </div>
          <div className="floating-card card-3">
            <span>🔒</span>
            <div><strong>Secure Pay</strong><p>100% Protected</p></div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="section">
        <div className="section-header">
          <h2 className="section-title">Shop by Category</h2>
          <Link to="/products" className="see-all">See All <ChevronRight size={16} /></Link>
        </div>
        <div className="categories-grid">
          {categories.map(cat => (
            <button key={cat.name} className="category-card" onClick={() => navigate(`/products?category=${cat.name}`)} id={`cat-${cat.name.toLowerCase().replace(/\s/g,'-')}`} style={{ '--cat-color': cat.color }}>
              <span className="cat-icon">{cat.icon}</span>
              <span className="cat-name">{cat.name}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="section">
        <div className="section-header">
          <h2 className="section-title">Featured Products</h2>
          <Link to="/products" className="see-all">View All <ChevronRight size={16} /></Link>
        </div>
        {loading ? (
          <div className="products-grid">
            {[...Array(4)].map((_, i) => <div key={i} className="skeleton-card" />)}
          </div>
        ) : (
          <div className="products-grid">
            {featured.map(p => <ProductCard key={p._id} product={p} />)}
          </div>
        )}
      </section>

      {/* Features */}
      <section className="features-section">
        <div className="feature-card">
          <div className="feature-icon"><Truck size={28} /></div>
          <h3>Free Shipping</h3>
          <p>On all orders over $100. Fast, reliable delivery to your door.</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon"><Shield size={28} /></div>
          <h3>Secure Payments</h3>
          <p>Your payment information is always safe and encrypted.</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon"><HeartHandshake size={28} /></div>
          <h3>24/7 Support</h3>
          <p>Our team is always ready to assist you anytime.</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon"><ShoppingBag size={28} /></div>
          <h3>Easy Returns</h3>
          <p>30-day hassle-free return policy on all products.</p>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="cta-banner">
        <h2>Ready to Start Shopping?</h2>
        <p>Join over 200,000 happy customers. Create your account today.</p>
        <button className="btn-cta" onClick={() => navigate('/register')} id="cta-get-started">Get Started Free</button>
      </section>
    </div>
  );
}
