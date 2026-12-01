import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AdminSidebar from '../components/AdminSidebar';
import { fetchAdminOrders, formatPrice, updateAdminOrderStatus } from '../services/api';

const ORDER_STATUSES = [
  'Pending',
  'Confirmed',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
];

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function loadOrders() {
    setLoading(true);
    setError('');
    try {
      const data = await fetchAdminOrders({ status: statusFilter, search });
      setOrders(data);
    } catch (err) {
      setError(err.message || 'Unable to load customer orders.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOrders();
  }, [statusFilter]);

  function handleSearchSubmit(event) {
    event.preventDefault();
    loadOrders();
  }

  async function handleStatusChange(orderNumber, nextStatus) {
    setMessage('');
    setError('');
    try {
      const res = await updateAdminOrderStatus(orderNumber, nextStatus);
      setOrders((prev) =>
        prev.map((o) => (o.order_number === orderNumber ? res.order : o))
      );
      setMessage(res.message || `Updated ${orderNumber} to ${nextStatus}.`);
    } catch (err) {
      setError(err.message || 'Unable to update order status.');
    }
  }

  return (
    <main className="section">
      <div className="container admin-layout">
        <AdminSidebar />

        <section className="admin-main">
          <div className="section-header" style={{ marginBottom: '20px' }}>
            <div>
              <span className="section-eyebrow">Fulfillment &amp; Tracking</span>
              <h1 className="section-title">Manage Orders</h1>
            </div>
          </div>

          {message && <div className="alert-box alert-success">{message}</div>}
          {error && <div className="alert-box alert-error">{error}</div>}

          <div className="catalog-toolbar" style={{ marginBottom: '20px' }}>
            <div className="catalog-controls">
              <form className="catalog-search-form" onSubmit={handleSearchSubmit}>
                <input
                  type="text"
                  className="form-input"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search order #, customer name, email..."
                />
                <button type="submit" className="btn-primary btn-sm">
                  Search
                </button>
              </form>

              <select
                className="form-select"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="">All Statuses</option>
                {ORDER_STATUSES.map((st) => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
            </div>
          </div>

          {loading ? (
            <div className="state-panel">Loading orders...</div>
          ) : orders.length === 0 ? (
            <div className="state-panel">
              <h3>No Orders Found</h3>
              <p style={{ marginTop: '8px', color: 'var(--color-muted)' }}>
                Customer orders will appear here once placed.
              </p>
            </div>
          ) : (
            <div className="admin-panel-card">
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Order #</th>
                      <th>Customer</th>
                      <th>Items &amp; Total</th>
                      <th>Payment</th>
                      <th>Order Status</th>
                      <th>Details</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((ord) => (
                      <tr key={ord.id}>
                        <td>
                          <strong>{ord.order_number}</strong>
                          <span className="admin-subtext">
                            {new Date(ord.created_at).toLocaleDateString('en-IN')}
                          </span>
                        </td>
                        <td>
                          <strong>{ord.full_name}</strong>
                          <span className="admin-subtext">
                            {ord.email} &bull; {ord.phone}
                          </span>
                          <span className="admin-subtext">
                            {ord.city}, {ord.state}
                          </span>
                        </td>
                        <td>
                          <strong>{formatPrice(ord.total_amount)}</strong>
                          <span className="admin-subtext">
                            {(ord.items || []).length} item(s)
                          </span>
                        </td>
                        <td>
                          <span className={`status-pill pay-${ord.payment_status.toLowerCase()}`}>
                            {ord.payment_status}
                          </span>
                        </td>
                        <td>
                          <select
                            className="form-select"
                            value={ord.order_status}
                            onChange={(e) => handleStatusChange(ord.order_number, e.target.value)}
                            aria-label={`Update status for ${ord.order_number}`}
                          >
                            {ORDER_STATUSES.map((st) => (
                              <option key={st} value={st}>{st}</option>
                            ))}
                          </select>
                        </td>
                        <td>
                          <Link
                            to={`/orders/${ord.order_number}`}
                            className="btn-outline btn-sm"
                          >
                            View
                          </Link>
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

export default AdminOrders;
