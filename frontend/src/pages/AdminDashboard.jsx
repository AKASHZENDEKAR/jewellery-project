import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AdminSidebar from '../components/AdminSidebar';
import { fetchAdminStats, formatPrice } from '../services/api';

function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadStats() {
    setLoading(true);
    setError('');
    try {
      const data = await fetchAdminStats();
      setStats(data);
    } catch (err) {
      setError(err.message || 'Unable to load admin statistics.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadStats();
  }, []);

  const maxMetalSale = stats
    ? Math.max(
        stats.sales_by_metal.Gold || 0,
        stats.sales_by_metal.Silver || 0,
        stats.sales_by_metal.Diamond || 0,
        1
      )
    : 1;

  return (
    <main className="section">
      <div className="container admin-layout">
        <AdminSidebar />

        <section className="admin-main">
          <div className="section-header" style={{ marginBottom: '24px' }}>
            <div>
              <span className="section-eyebrow">Aurelia Executive Overview</span>
              <h1 className="section-title">Admin Dashboard</h1>
            </div>
            <Link to="/admin/products" className="btn-primary btn-sm">
              + Manage Products
            </Link>
          </div>

          {loading && <div className="state-panel">Loading dashboard metrics...</div>}

          {!loading && error && (
            <div className="state-panel error">
              <p>{error}</p>
              <button type="button" className="btn-primary btn-sm" onClick={loadStats}>
                Retry
              </button>
            </div>
          )}

          {!loading && !error && stats && (
            <>
              <div className="admin-stat-grid">
                <div className="admin-stat-card">
                  <span>Total Products</span>
                  <strong>{stats.total_products}</strong>
                  <small>{stats.total_categories} categories active</small>
                </div>
                <div className="admin-stat-card">
                  <span>Total Customers</span>
                  <strong>{stats.total_customers}</strong>
                  <small>Registered accounts</small>
                </div>
                <div className="admin-stat-card">
                  <span>Total Orders</span>
                  <strong>{stats.total_orders}</strong>
                  <small>{stats.orders_by_status?.Pending || 0} pending fulfillment</small>
                </div>
                <div className="admin-stat-card">
                  <span>Total Sales</span>
                  <strong>{formatPrice(stats.total_sales)}</strong>
                  <small>Paid: {formatPrice(stats.paid_sales)}</small>
                </div>
              </div>

              {/* Sales Overview by Metal Segment */}
              <div className="admin-panel-card">
                <h2>Sales Overview by Segment</h2>
                <div className="sales-bars">
                  {['Gold', 'Silver', 'Diamond'].map((metal) => {
                    const amount = stats.sales_by_metal[metal] || 0;
                    const widthPercent = Math.round((amount / maxMetalSale) * 100);
                    return (
                      <div key={metal} className="sales-bar-row">
                        <div className="sales-bar-label">
                          <span>{metal} Collection</span>
                          <strong>{formatPrice(amount)}</strong>
                        </div>
                        <div className="sales-bar-track">
                          <div
                            className="sales-bar-fill"
                            style={{ width: `${amount > 0 ? Math.max(widthPercent, 4) : 0}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="order-badges" style={{ marginTop: '18px' }}>
                  {Object.entries(stats.orders_by_status || {}).map(([label, count]) => (
                    <span key={label} className={`status-pill status-${label.toLowerCase()}`}>
                      {label}: {count}
                    </span>
                  ))}
                </div>
              </div>

              {/* Low Stock & Recent Orders */}
              <div className="admin-two-col">
                <div className="admin-panel-card">
                  <div className="admin-card-head">
                    <h2>Low Stock Watch (&le; 5)</h2>
                    <Link to="/admin/products" className="section-link">Edit Stock</Link>
                  </div>
                  {(stats.low_stock_products || []).length === 0 ? (
                    <p style={{ color: 'var(--color-muted)', fontSize: '0.9rem' }}>
                      All jewellery pieces have healthy stock levels.
                    </p>
                  ) : (
                    <div className="admin-table-wrap">
                      <table className="admin-table">
                        <thead>
                          <tr>
                            <th>Product</th>
                            <th>SKU</th>
                            <th>Stock</th>
                          </tr>
                        </thead>
                        <tbody>
                          {stats.low_stock_products.map((p) => (
                            <tr key={p.id}>
                              <td>{p.name}</td>
                              <td>{p.sku}</td>
                              <td>
                                <span className={p.stock === 0 ? 'stock-out' : 'stock-in'}>
                                  {p.stock} left
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                <div className="admin-panel-card">
                  <div className="admin-card-head">
                    <h2>Recent Orders</h2>
                    <Link to="/admin/orders" className="section-link">View All</Link>
                  </div>
                  {(stats.recent_orders || []).length === 0 ? (
                    <p style={{ color: 'var(--color-muted)', fontSize: '0.9rem' }}>
                      No customer orders placed yet.
                    </p>
                  ) : (
                    <div className="admin-table-wrap">
                      <table className="admin-table">
                        <thead>
                          <tr>
                            <th>Order #</th>
                            <th>Customer</th>
                            <th>Total</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {stats.recent_orders.map((ord) => (
                            <tr key={ord.id}>
                              <td>
                                <Link to={`/orders/${ord.order_number}`} style={{ fontWeight: 600 }}>
                                  {ord.order_number}
                                </Link>
                              </td>
                              <td>{ord.full_name}</td>
                              <td>{formatPrice(ord.total_amount)}</td>
                              <td>
                                <span className={`status-pill status-${ord.order_status.toLowerCase()}`}>
                                  {ord.order_status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </section>
      </div>
    </main>
  );
}

export default AdminDashboard;
