import { useEffect, useState } from 'react';
import AdminSidebar from '../components/AdminSidebar';
import {
  createAdminCategory,
  deleteAdminCategory,
  fetchAdminCategories,
  updateAdminCategory,
} from '../services/api';

function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [name, setName] = useState('');
  const [parent, setParent] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function loadCategories() {
    setLoading(true);
    setError('');
    try {
      const data = await fetchAdminCategories();
      setCategories(data);
    } catch (err) {
      setError(err.message || 'Unable to load categories.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCategories();
  }, []);

  function resetForm() {
    setEditingId(null);
    setName('');
    setParent('');
    setDescription('');
  }

  function startEdit(cat) {
    setEditingId(cat.id);
    setName(cat.name || '');
    setParent(cat.parent ? String(cat.parent) : '');
    setDescription(cat.description || '');
    setMessage('');
    setError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setMessage('');
    if (!name.trim()) {
      setError('Category name is required.');
      return;
    }

    const payload = {
      name: name.trim(),
      parent: parent ? Number(parent) : null,
      description: description.trim(),
    };

    setSaving(true);
    try {
      const res = editingId
        ? await updateAdminCategory(editingId, payload)
        : await createAdminCategory(payload);
      setMessage(res.message || 'Category saved.');
      resetForm();
      await loadCategories();
    } catch (err) {
      setError(err.message || 'Could not save category.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(cat) {
    if (!window.confirm(`Delete category "${cat.name}"?`)) {
      return;
    }
    setError('');
    setMessage('');
    try {
      const res = await deleteAdminCategory(cat.id);
      setMessage(res.message || 'Category deleted.');
      await loadCategories();
    } catch (err) {
      setError(err.message || 'Unable to delete category.');
    }
  }

  const mainCategories = categories.filter((c) => !c.parent);

  return (
    <main className="section">
      <div className="container admin-layout">
        <AdminSidebar />

        <section className="admin-main">
          <div className="section-header" style={{ marginBottom: '20px' }}>
            <div>
              <span className="section-eyebrow">Catalog Structure</span>
              <h1 className="section-title">Manage Categories</h1>
            </div>
          </div>

          {message && <div className="alert-box alert-success">{message}</div>}
          {error && <div className="alert-box alert-error">{error}</div>}

          <div className="admin-panel-card" style={{ marginBottom: '24px' }}>
            <div className="admin-card-head">
              <h2>{editingId ? 'Edit Category' : 'Add Category or Subcategory'}</h2>
              {editingId && (
                <button type="button" className="btn-outline btn-sm" onClick={resetForm}>
                  Cancel Edit
                </button>
              )}
            </div>

            <form onSubmit={handleSubmit} className="auth-form">
              <div className="form-row-2">
                <div className="form-group">
                  <label htmlFor="cat-name">Category Name *</label>
                  <input
                    id="cat-name"
                    type="text"
                    className="form-input"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Gold Bangles"
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="cat-parent">Parent Segment (Optional)</label>
                  <select
                    id="cat-parent"
                    className="form-select"
                    value={parent}
                    onChange={(e) => setParent(e.target.value)}
                  >
                    <option value="">Main Category (Top Level)</option>
                    {mainCategories.map((mc) => (
                      <option key={mc.id} value={mc.id} disabled={mc.id === editingId}>
                        {mc.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="cat-desc">Description</label>
                <input
                  id="cat-desc"
                  type="text"
                  className="form-input"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Short description shown on category showcase"
                />
              </div>

              <div>
                <button type="submit" className="btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : editingId ? 'Update Category' : 'Create Category'}
                </button>
              </div>
            </form>
          </div>

          {loading ? (
            <div className="state-panel">Loading categories...</div>
          ) : (
            <div className="admin-panel-card">
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Parent Segment</th>
                      <th>Slug</th>
                      <th>Products</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {categories.map((cat) => (
                      <tr key={cat.id}>
                        <td><strong>{cat.name}</strong></td>
                        <td>{cat.parent_name || 'Main Category'}</td>
                        <td>{cat.slug}</td>
                        <td>{cat.product_count}</td>
                        <td>
                          <div className="admin-row-actions">
                            <button
                              type="button"
                              className="btn-outline btn-sm"
                              onClick={() => startEdit(cat)}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              className="btn-danger btn-sm"
                              onClick={() => handleDelete(cat)}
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

export default AdminCategories;
