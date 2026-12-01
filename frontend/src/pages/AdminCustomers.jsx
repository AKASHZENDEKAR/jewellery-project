import { useEffect, useState } from 'react';
import AdminSidebar from '../components/AdminSidebar';
import { fetchAdminCustomers, formatPrice } from '../services/api';

function AdminCustomers() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadCustomers() {
    setLoading(true);
    setError('');
    try {
      const data = await fetchAdminCustomers(search);
      setCustomers(data);
    } catch (err) {
      setError(err.message || 'Unable to load customer directory.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCustomers();
  }, []);

  function handleSearchSubmit(event) {
    event.preventDefault();
    loadCustomers();
  }

  return (
    <main className="section">
      <div className="container admin-layout">
        <AdminSidebar />

        <section className="admin-main">
          <div className="section-header" style={{ marginBottom: '20px' }}>
            <div>
              <span className="section-eyebrow">Client Directory</span>
              <h1 className="section-title">Customers</h1>
            </div>
          </div>

          {error && <div className="alert-box alert-error">{error}</div>}

          <div className="catalog-toolbar" style={{ marginBottom: '20px' }}>
            <form className="catalog-search-form" onSubmit={handleSearchSubmit}>
              <input
                type="text"
                className="form-input"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search customer name, username, or email..."
              />
              <button type="submit" className="btn-primary btn-sm">
                Search
              </button>
            </form>
          </div>

          {loading ? (
            <div className="state-panel">Loading customers...</div>
          ) : customers.length === 0 ? (
            <div className="state-panel">No customers match your search.</div>
          ) : (
            <div className="admin-panel-card">
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Customer</th>
                      <th>Contact</th>
                      <th>Location</th>
                      <th>Orders</th>
                      <th>Total Spent</th>
                    </tr>
                  </thead>
                  <tbody>
                    {customers.map((cust) => (
                      <tr key={cust.id}>
                        <td>
                          <strong>
                            {[cust.first_name, cust.last_name].filter(Boolean).join(' ') || cust.username}
                          </strong>
                          <span className="admin-subtext">@{cust.username}</span>
                        </td>
                        <td>
                          <span>{cust.email}</span>
                          <span className="admin-subtext">{cust.phone || 'No phone'}</span>
                        </td>
                        <td>
                          {cust.city || cust.state
                            ? `${cust.city}${cust.city && cust.state ? ', ' : ''}${cust.state}`
                            : 'Not set'}
                        </td>
                        <td>{cust.order_count}</td>
                        <td><strong>{formatPrice(cust.total_spent)}</strong></td>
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

export default AdminCustomers;
