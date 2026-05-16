import { Link } from 'react-router-dom';
import { ShoppingCart, Star, Zap } from 'lucide-react';
import { useCartStore } from '../store/cartStore';
import toast from 'react-hot-toast';

export default function ProductCard({ product }) {
  const addItem = useCartStore(s => s.addItem);
  const discount = product.originalPrice > product.price
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  const handleAddToCart = (e) => {
    e.preventDefault();
    if (product.stock === 0) return toast.error('Out of stock');
    addItem(product);
    toast.success(`${product.name} added to cart!`);
  };

  return (
    <Link to={`/products/${product._id}`} className="product-card" id={`product-${product._id}`}>
      <div className="product-img-wrap">
        <img src={product.images[0] || 'https://via.placeholder.com/400x300'} alt={product.name} className="product-img" />
        {discount > 0 && <span className="badge-discount">-{discount}%</span>}
        {product.featured && <span className="badge-featured"><Zap size={12} /> Featured</span>}
        {product.stock === 0 && <div className="out-of-stock-overlay">Out of Stock</div>}
      </div>
      <div className="product-info">
        <span className="product-category">{product.category}</span>
        <h3 className="product-name">{product.name}</h3>
        <div className="product-rating">
          <Star size={14} fill="#fbbf24" color="#fbbf24" />
          <span>{product.rating?.toFixed(1) || '0.0'}</span>
          <span className="rating-count">({product.numReviews || 0})</span>
        </div>
        <div className="product-footer">
          <div className="product-prices">
            <span className="price-current">${product.price}</span>
            {product.originalPrice > product.price && (
              <span className="price-original">${product.originalPrice}</span>
            )}
          </div>
          <button className="add-to-cart-btn" onClick={handleAddToCart} disabled={product.stock === 0} id={`add-cart-${product._id}`}>
            <ShoppingCart size={16} />
          </button>
        </div>
      </div>
    </Link>
  );
}
