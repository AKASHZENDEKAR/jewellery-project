import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchOrders, formatPrice } from '../services/api';

function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadOrders() {
    setLoading(true);
    setError('');
    try {
      const data = await fetchOrders();
      setOrders(data);
    } catch (err) {
      setError(err.message || 'Unable to load order history.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOrders();
  }, []);

  return (
    <main className="section">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="section-eyebrow">Your Purchase History</span>
            <h1 className="section-title">My Orders</h1>
          </div>
          <Link to="/products" className="section-link">
            Continue Shopping &rarr;
          </Link>
        </div>

        {loading && (
          <div className="state-panel">
            <h3>Loading Your Orders...</h3>
          </div>
        )}

        {!loading && error && (
          <div className="state-panel error">
            <h3>Could Not Load Orders</h3>
            <p style={{ margin: '10px 0 18px' }}>{error}</p>
            <button type="button" className="btn-primary" onClick={loadOrders}>
              Retry
            </button>
          </div>
        )}

        {!loading && !error && orders.length === 0 && (
          <div className="state-panel">
            <h3>No Orders Placed Yet</h3>
            <p style={{ margin: '10px 0 20px', color: 'var(--color-muted)' }}>
              Explore our gold, silver, and diamond collections to place your first order.
            </p>
            <Link to="/products" className="btn-primary">
              Explore Collections
            </Link>
          </div>
        )}

        {!loading && !error && orders.length > 0 && (
          <div className="orders-list">
            {orders.map((order) => (
              <article key={order.id} className="order-card">
                <div className="order-card-top">
                  <div>
                    <span className="section-eyebrow" style={{ marginBottom: '4px' }}>
                      Order Number
                    </span>
                    <h2 style={{ fontSize: '1.25rem' }}>{order.order_number}</h2>
                    <p style={{ fontSize: '0.85rem', color: 'var(--color-muted)' }}>
                      Placed on {new Date(order.created_at).toLocaleDateString('en-IN', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </p>
                  </div>

                  <div className="order-badges">
                    <span className={`status-pill status-${order.order_status.toLowerCase()}`}>
                      Order: {order.order_status}
                    </span>
                    <span className={`status-pill pay-${order.payment_status.toLowerCase()}`}>
                      Payment: {order.payment_status}
                    </span>
                  </div>
                </div>

                <div className="order-card-bottom">
                  <div>
                    <span style={{ fontSize: '0.88rem', color: 'var(--color-muted)' }}>
                      {(order.items || []).length}{' '}
                      {(order.items || []).length === 1 ? 'item' : 'items'} &bull; Deliver to{' '}
                      {order.city}, {order.state}
                    </span>
                  </div>
                  <div className="order-card-right">
                    <strong style={{ fontSize: '1.1rem' }}>
                      {formatPrice(order.total_amount)}
                    </strong>
                    <Link
                      to={`/orders/${order.order_number}`}
                      className="btn-primary btn-sm"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

export default Orders;
