import { useEffect, useState } from 'react';
import AdminSidebar from '../components/AdminSidebar';
import {
  createAdminProduct,
  deleteAdminProduct,
  fetchAdminCategories,
  fetchAdminProducts,
  formatPrice,
  updateAdminProduct,
} from '../services/api';

const EMPTY_FORM = {
  name: '',
  sku: '',
  category: '',
  metal_type: 'Gold',
  price: '',
  stock: '5',
  description: '',
  extra_images: '',
  is_featured: false,
  is_new_arrival: false,
  is_best_seller: false,
};

function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [metalFilter, setMetalFilter] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function loadData() {
    setLoading(true);
    setError('');
    try {
      const [prodData, catData] = await Promise.all([
        fetchAdminProducts({ search, metal: metalFilter }),
        fetchAdminCategories(),
      ]);
      setProducts(prodData);
      setCategories(catData);
    } catch (err) {
      setError(err.message || 'Unable to load admin products.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, [metalFilter]);

  function handleSearchSubmit(event) {
    event.preventDefault();
    loadData();
  }

  function openCreateForm() {
    const defaultCat = categories.find((c) => c.parent !== null) || categories[0];
    setEditingId(null);
    setFormData({
      ...EMPTY_FORM,
      category: defaultCat ? String(defaultCat.id) : '',
    });
    setImageFile(null);
    setShowForm(true);
    setMessage('');
    setError('');
  }

  function openEditForm(product) {
    setEditingId(product.id);
    setFormData({
      name: product.name || '',
      sku: product.sku || '',
      category: String(product.category || ''),
      metal_type: product.metal_type || 'Gold',
      price: String(product.price || ''),
      stock: String(product.stock ?? 0),
      description: product.description || '',
      extra_images: (product.gallery_images || []).slice(1).join(','),
      is_featured: Boolean(product.is_featured),
      is_new_arrival: Boolean(product.is_new_arrival),
      is_best_seller: Boolean(product.is_best_seller),
    });
    setImageFile(null);
    setShowForm(true);
    setMessage('');
    setError('');
  }

  function handleChange(event) {
    const { name, value, type, checked } = event.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setMessage('');

    if (!formData.name.trim() || !formData.category || !formData.price || !formData.description.trim()) {
      setError('Name, category, price, and description are required.');
      return;
    }

    const payload = new FormData();
    payload.append('name', formData.name.trim());
    if (formData.sku.trim()) payload.append('sku', formData.sku.trim());
    payload.append('category', formData.category);
    payload.append('metal_type', formData.metal_type);
    payload.append('price', formData.price);
    payload.append('stock', formData.stock || '0');
    payload.append('description', formData.description.trim());
    payload.append('extra_images', formData.extra_images.trim());
    payload.append('is_featured', String(formData.is_featured));
    payload.append('is_new_arrival', String(formData.is_new_arrival));
    payload.append('is_best_seller', String(formData.is_best_seller));
    if (imageFile) {
      payload.append('image', imageFile);
    }

    setSaving(true);
    try {
      const res = editingId
        ? await updateAdminProduct(editingId, payload)
        : await createAdminProduct(payload);
      setMessage(res.message || 'Product saved successfully.');
      setShowForm(false);
      setEditingId(null);
      await loadData();
    } catch (err) {
      setError(err.message || 'Failed to save product.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(product) {
    if (!window.confirm(`Delete "${product.name}"? This cannot be undone.`)) {
      return;
    }
    setError('');
    setMessage('');
    try {
      const res = await deleteAdminProduct(product.id);
      setMessage(res.message || 'Product deleted.');
      await loadData();
    } catch (err) {
      setError(err.message || 'Failed to delete product.');
    }
  }

  return (
    <main className="section">
      <div className="container admin-layout">
        <AdminSidebar />

        <section className="admin-main">
          <div className="section-header" style={{ marginBottom: '20px' }}>
            <div>
              <span className="section-eyebrow">Inventory &amp; Pricing</span>
              <h1 className="section-title">Manage Products</h1>
            </div>
            <button type="button" className="btn-primary btn-sm" onClick={openCreateForm}>
              + Add New Product
            </button>
          </div>

          {message && <div className="alert-box alert-success">{message}</div>}
          {error && <div className="alert-box alert-error">{error}</div>}

          {showForm && (
            <div className="admin-panel-card" style={{ marginBottom: '24px' }}>
              <div className="admin-card-head">
                <h2>{editingId ? 'Edit Product' : 'Add New Jewellery Piece'}</h2>
                <button
                  type="button"
                  className="btn-outline btn-sm"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>
              </div>

              <form onSubmit={handleSubmit} className="auth-form">
                <div className="form-row-2">
                  <div className="form-group">
                    <label htmlFor="prod-name">Product Name *</label>
                    <input
                      id="prod-name"
                      name="name"
                      type="text"
                      className="form-input"
                      value={formData.name}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="prod-sku">SKU (auto-generated if blank)</label>
                    <input
                      id="prod-sku"
                      name="sku"
                      type="text"
                      className="form-input"
                      value={formData.sku}
                      onChange={handleChange}
                      placeholder="AUR-GLD-010"
                    />
                  </div>
                </div>

                <div className="form-row-3">
                  <div className="form-group">
                    <label htmlFor="prod-cat">Category *</label>
                    <select
                      id="prod-cat"
                      name="category"
                      className="form-select"
                      value={formData.category}
                      onChange={handleChange}
                      required
                    >
                      <option value="">Select category</option>
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.parent_name ? `${cat.parent_name} > ${cat.name}` : cat.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label htmlFor="prod-metal">Metal Segment *</label>
                    <select
                      id="prod-metal"
                      name="metal_type"
                      className="form-select"
                      value={formData.metal_type}
                      onChange={handleChange}
                    >
                      <option value="Gold">Gold</option>
                      <option value="Silver">Silver</option>
                      <option value="Diamond">Diamond</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label htmlFor="prod-price">Price (INR) *</label>
                    <input
                      id="prod-price"
                      name="price"
                      type="number"
                      step="0.01"
                      min="1"
                      className="form-input"
                      value={formData.price}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="form-row-2">
                  <div className="form-group">
                    <label htmlFor="prod-stock">Stock Quantity *</label>
                    <input
                      id="prod-stock"
                      name="stock"
                      type="number"
                      min="0"
                      className="form-input"
                      value={formData.stock}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="prod-image">Upload Product Image (JPG/PNG/WEBP, max 5MB)</label>
                    <input
                      id="prod-image"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="form-input"
                      onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="prod-desc">Description *</label>
                  <textarea
                    id="prod-desc"
                    name="description"
                    rows="3"
                    className="form-input"
                    value={formData.description}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="admin-checkbox-row">
                  <label>
                    <input
                      type="checkbox"
                      name="is_featured"
                      checked={formData.is_featured}
                      onChange={handleChange}
                    />
                    Featured
                  </label>
                  <label>
                    <input
                      type="checkbox"
                      name="is_new_arrival"
                      checked={formData.is_new_arrival}
                      onChange={handleChange}
                    />
                    New Arrival
                  </label>
                  <label>
                    <input
                      type="checkbox"
                      name="is_best_seller"
                      checked={formData.is_best_seller}
                      onChange={handleChange}
                    />
                    Best Seller
                  </label>
                </div>

                <div>
                  <button type="submit" className="btn-primary" disabled={saving}>
                    {saving ? 'Saving...' : editingId ? 'Update Product' : 'Create Product'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Search & Metal Filter */}
          <div className="catalog-toolbar" style={{ marginBottom: '20px' }}>
            <div className="catalog-controls">
              <form className="catalog-search-form" onSubmit={handleSearchSubmit}>
                <input
                  type="text"
                  className="form-input"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search product name or SKU..."
                />
                <button type="submit" className="btn-primary btn-sm">
                  Search
                </button>
              </form>

              <select
                className="form-select"
                value={metalFilter}
                onChange={(e) => setMetalFilter(e.target.value)}
              >
                <option value="">All Segments</option>
                <option value="Gold">Gold</option>
                <option value="Silver">Silver</option>
                <option value="Diamond">Diamond</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="state-panel">Loading products...</div>
          ) : (
            <div className="admin-panel-card">
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Piece</th>
                      <th>Category</th>
                      <th>Price</th>
                      <th>Stock</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((p) => (
                      <tr key={p.id}>
                        <td>
                          <div className="admin-prod-cell">
                            <img
                              src={p.image_url || '/images/hero-banner.jpg'}
                              alt={p.name}
                              className="admin-thumb"
                            />
                            <div>
                              <strong>{p.name}</strong>
                              <span className="admin-subtext">{p.sku}</span>
                            </div>
                          </div>
                        </td>
                        <td>{p.category_name}</td>
                        <td>{formatPrice(p.price)}</td>
                        <td>
                          <span className={p.stock > 0 ? 'stock-in' : 'stock-out'}>
                            {p.stock}
                          </span>
                        </td>
                        <td>
                          <div className="admin-row-actions">
                            <button
                              type="button"
                              className="btn-outline btn-sm"
                              onClick={() => openEditForm(p)}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              className="btn-danger btn-sm"
                              onClick={() => handleDelete(p)}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

export default AdminProducts;
