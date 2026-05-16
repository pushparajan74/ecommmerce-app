import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X, ChevronDown } from 'lucide-react';
import api from '../api/axios';
import ProductCard from '../components/ProductCard';

const CATEGORIES = ['All', 'Electronics', 'Clothing', 'Books', 'Home & Garden', 'Sports', 'Beauty', 'Toys', 'Automotive', 'Food', 'Other'];
const SORTS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Top Rated' },
];

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [filterOpen, setFilterOpen] = useState(false);

  const [filters, setFilters] = useState({
    keyword: searchParams.get('keyword') || '',
    category: searchParams.get('category') || 'All',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    sort: searchParams.get('sort') || 'newest',
    page: Number(searchParams.get('page')) || 1,
  });

  useEffect(() => {
    fetchProducts();
  }, [filters]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = { ...filters };
      if (params.category === 'All') delete params.category;
      if (!params.keyword) delete params.keyword;
      if (!params.minPrice) delete params.minPrice;
      if (!params.maxPrice) delete params.maxPrice;
      const { data } = await api.get('/products', { params });
      setProducts(data.products);
      setTotal(data.total);
      setPages(data.pages);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const updateFilter = (key, value) => {
    const newFilters = { ...filters, [key]: value, page: 1 };
    setFilters(newFilters);
    const params = {};
    Object.entries(newFilters).forEach(([k, v]) => { if (v && v !== 'All') params[k] = v; });
    setSearchParams(params);
  };

  const clearFilters = () => {
    const reset = { keyword: '', category: 'All', minPrice: '', maxPrice: '', sort: 'newest', page: 1 };
    setFilters(reset);
    setSearchParams({});
  };

  const hasActiveFilters = filters.keyword || filters.category !== 'All' || filters.minPrice || filters.maxPrice;

  return (
    <div className="products-page">
      {/* Top bar */}
      <div className="products-topbar">
        <div>
          <h1 className="page-title">All Products</h1>
          <p className="page-subtitle">{loading ? '...' : `${total} products found`}</p>
        </div>
        <div className="topbar-actions">
          <div className="search-bar">
            <Search size={18} className="search-icon" />
            <input
              id="products-search"
              type="text"
              placeholder="Search products..."
              value={filters.keyword}
              onChange={e => updateFilter('keyword', e.target.value)}
            />
            {filters.keyword && <button onClick={() => updateFilter('keyword', '')} className="search-clear"><X size={16} /></button>}
          </div>
          <select className="sort-select" id="products-sort" value={filters.sort} onChange={e => updateFilter('sort', e.target.value)}>
            {SORTS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
          <button className={`filter-toggle ${filterOpen ? 'active' : ''}`} onClick={() => setFilterOpen(!filterOpen)} id="filter-toggle-btn">
            <SlidersHorizontal size={18} /> Filters
          </button>
        </div>
      </div>

      <div className="products-layout">
        {/* Sidebar Filters */}
        <aside className={`filters-sidebar ${filterOpen ? 'open' : ''}`} id="filters-sidebar">
          <div className="filters-header">
            <h3>Filters</h3>
            {hasActiveFilters && <button className="clear-filters" onClick={clearFilters} id="clear-filters-btn">Clear All</button>}
          </div>

          <div className="filter-section">
            <h4>Category</h4>
            <div className="category-list">
              {CATEGORIES.map(cat => (
                <button
                  key={cat}
                  className={`cat-filter-btn ${filters.category === cat ? 'active' : ''}`}
                  onClick={() => updateFilter('category', cat)}
                  id={`filter-cat-${cat.toLowerCase().replace(/\s/g,'-')}`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="filter-section">
            <h4>Price Range</h4>
            <div className="price-inputs">
              <input type="number" placeholder="Min $" value={filters.minPrice} onChange={e => updateFilter('minPrice', e.target.value)} id="filter-min-price" />
              <span>-</span>
              <input type="number" placeholder="Max $" value={filters.maxPrice} onChange={e => updateFilter('maxPrice', e.target.value)} id="filter-max-price" />
            </div>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="products-main">
          {loading ? (
            <div className="products-grid">
              {[...Array(8)].map((_, i) => <div key={i} className="skeleton-card" />)}
            </div>
          ) : products.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon">🔍</span>
              <h3>No products found</h3>
              <p>Try adjusting your filters or search term</p>
              <button onClick={clearFilters} className="btn-primary">Clear Filters</button>
            </div>
          ) : (
            <>
              <div className="products-grid">
                {products.map(p => <ProductCard key={p._id} product={p} />)}
              </div>
              {pages > 1 && (
                <div className="pagination">
                  {[...Array(pages)].map((_, i) => (
                    <button
                      key={i}
                      className={`page-btn ${filters.page === i + 1 ? 'active' : ''}`}
                      onClick={() => updateFilter('page', i + 1)}
                      id={`page-btn-${i+1}`}
                    >{i + 1}</button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
