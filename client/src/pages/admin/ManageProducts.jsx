import { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, X, Save, ImagePlus } from 'lucide-react';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const EMPTY = { name: '', description: '', price: '', originalPrice: '', category: 'Electronics', brand: '', stock: '', images: [''], featured: false, tags: '' };
const CATEGORIES = ['Electronics', 'Clothing', 'Books', 'Home & Garden', 'Sports', 'Beauty', 'Toys', 'Automotive', 'Food', 'Other'];

export default function ManageProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');

  const fetchProducts = async () => {
    setLoading(true);
    try { const { data } = await api.get('/products', { params: { limit: 50 } }); setProducts(data.products); }
    catch { toast.error('Failed to load products'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchProducts(); }, []);

  const openCreate = () => { setForm(EMPTY); setEditing(null); setModal(true); };
  const openEdit = (p) => {
    setForm({ ...p, images: p.images.length ? p.images : [''], tags: (p.tags || []).join(', '), originalPrice: p.originalPrice || '' });
    setEditing(p._id);
    setModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        originalPrice: Number(form.originalPrice) || 0,
        stock: Number(form.stock),
        images: form.images.filter(Boolean),
        tags: form.tags ? form.tags.split(',').map(t => t.trim()) : [],
      };
      if (editing) await api.put(`/products/${editing}`, payload);
      else await api.post('/products', payload);
      toast.success(editing ? 'Product updated!' : 'Product created!');
      setModal(false);
      fetchProducts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete "${name}"?`)) return;
    try { await api.delete(`/products/${id}`); toast.success('Product deleted'); setProducts(prev => prev.filter(p => p._id !== id)); }
    catch { toast.error('Delete failed'); }
  };

  const filtered = products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="admin-page">
      <div className="admin-header">
        <h1>Manage Products</h1>
        <button className="btn-primary" onClick={openCreate} id="create-product-btn"><Plus size={18} /> Add Product</button>
      </div>

      <div className="admin-card">
        <div className="table-controls">
          <input className="table-search" placeholder="Search products..." value={search} onChange={e => setSearch(e.target.value)} id="product-search" />
          <span className="table-count">{filtered.length} products</span>
        </div>

        {loading ? <div className="spinner-wrap"><div className="spinner large" /></div> : (
          <div className="table-wrap">
            <table className="admin-table" id="products-table">
              <thead>
                <tr><th>Image</th><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th>Rating</th><th>Featured</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {filtered.map(p => (
                  <tr key={p._id}>
                    <td><img src={p.images[0] || 'https://via.placeholder.com/50'} alt={p.name} className="table-product-img" /></td>
                    <td className="product-name-cell">{p.name}</td>
                    <td><span className="category-pill">{p.category}</span></td>
                    <td>${p.price}</td>
                    <td><span className={`stock-badge ${p.stock === 0 ? 'out' : p.stock < 5 ? 'low' : 'ok'}`}>{p.stock}</span></td>
                    <td>⭐ {p.rating?.toFixed(1)}</td>
                    <td>{p.featured ? '✅' : '—'}</td>
                    <td>
                      <div className="action-btns">
                        <button className="edit-btn" onClick={() => openEdit(p)} id={`edit-${p._id}`}><Pencil size={15} /></button>
                        <button className="delete-btn" onClick={() => handleDelete(p._id, p.name)} id={`delete-${p._id}`}><Trash2 size={15} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal */}
      {modal && (
        <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) setModal(false); }}>
          <div className="modal-content" id="product-modal">
            <div className="modal-header">
              <h2>{editing ? 'Edit Product' : 'New Product'}</h2>
              <button className="modal-close" onClick={() => setModal(false)} id="modal-close-btn"><X size={22} /></button>
            </div>
            <form onSubmit={handleSave} className="modal-form">
              <div className="form-row">
                <div className="form-group"><label>Name *</label><input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required id="prod-name" /></div>
                <div className="form-group"><label>Brand</label><input value={form.brand} onChange={e => setForm({ ...form, brand: e.target.value })} id="prod-brand" /></div>
              </div>
              <div className="form-group"><label>Description *</label><textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={3} required id="prod-desc" /></div>
              <div className="form-row">
                <div className="form-group"><label>Price ($) *</label><input type="number" min="0" step="0.01" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} required id="prod-price" /></div>
                <div className="form-group"><label>Original Price ($)</label><input type="number" min="0" step="0.01" value={form.originalPrice} onChange={e => setForm({ ...form, originalPrice: e.target.value })} id="prod-orig-price" /></div>
                <div className="form-group"><label>Stock *</label><input type="number" min="0" value={form.stock} onChange={e => setForm({ ...form, stock: e.target.value })} required id="prod-stock" /></div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Category *</label>
                  <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} id="prod-category">
                    {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div className="form-group"><label>Tags (comma-separated)</label><input value={form.tags} onChange={e => setForm({ ...form, tags: e.target.value })} placeholder="electronics, wireless" id="prod-tags" /></div>
              </div>
              <div className="form-group">
                <label>Image URL</label>
                <input value={form.images[0]} onChange={e => setForm({ ...form, images: [e.target.value] })} placeholder="https://..." id="prod-image" />
              </div>
              <label className="checkbox-label">
                <input type="checkbox" checked={form.featured} onChange={e => setForm({ ...form, featured: e.target.checked })} id="prod-featured" />
                Featured Product
              </label>
              <div className="modal-footer">
                <button type="button" className="btn-ghost" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn-primary" disabled={saving} id="save-product-btn">
                  {saving ? <span className="spinner" /> : <><Save size={16} /> {editing ? 'Update' : 'Create'}</>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
