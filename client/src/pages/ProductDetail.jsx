import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useCartStore } from '../store/cartStore';
import { Star, ShoppingCart, ArrowLeft, Package, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const { addToCart } = useCartStore();

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const { data } = await api.get(`/products/${id}`);
        setProduct(data);
      } catch (err) {
        toast.error('Product not found');
        navigate('/products');
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id, navigate]);

  if (loading) return <div className="page-loader"><span className="spinner"></span></div>;
  if (!product) return null;

  const handleAddToCart = () => {
    addToCart(product, qty);
    toast.success('Added to cart');
  };

  return (
    <div className="product-detail-page">
      <button className="btn-back" onClick={() => navigate(-1)}><ArrowLeft size={20} /> Back</button>
      
      <div className="product-detail-container">
        <div className="product-image-section">
          <img src={product.images?.[0] || 'https://via.placeholder.com/500'} alt={product.name} className="main-image" />
        </div>
        
        <div className="product-info-section">
          <div className="product-category">{product.category}</div>
          <h1 className="product-name">{product.name}</h1>
          
          <div className="product-meta">
            <div className="product-rating">
              {[...Array(5)].map((_, i) => (
                <Star key={i} size={18} fill={i < Math.floor(product.rating) ? '#f9cb28' : 'none'} color={i < Math.floor(product.rating) ? '#f9cb28' : '#585b70'} />
              ))}
              <span>({product.numReviews} reviews)</span>
            </div>
            <span className="product-brand">Brand: {product.brand}</span>
          </div>
          
          <div className="product-price-box">
            <span className="product-price">${product.price.toFixed(2)}</span>
            {product.originalPrice > product.price && (
              <span className="product-original-price">${product.originalPrice.toFixed(2)}</span>
            )}
          </div>
          
          <p className="product-description">{product.description}</p>
          
          <div className="product-features">
            <div className="feature"><Package size={20} /> <span>Fast Delivery</span></div>
            <div className="feature"><ShieldCheck size={20} /> <span>Secure Payment</span></div>
          </div>
          
          <div className="product-action-box">
            <div className="stock-status">
              Status: <span className={product.stock > 0 ? 'text-green' : 'text-red'}>
                {product.stock > 0 ? `In Stock (${product.stock})` : 'Out of Stock'}
              </span>
            </div>
            
            {product.stock > 0 && (
              <div className="add-to-cart-wrap">
                <div className="qty-selector">
                  <button onClick={() => setQty(Math.max(1, qty - 1))}>-</button>
                  <input type="number" value={qty} readOnly />
                  <button onClick={() => setQty(Math.min(product.stock, qty + 1))}>+</button>
                </div>
                <button className="btn-primary flex-1" onClick={handleAddToCart} id="add-to-cart-btn">
                  <ShoppingCart size={20} /> Add to Cart
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
