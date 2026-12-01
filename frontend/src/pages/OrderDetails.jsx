import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { fetchOrderDetail, formatPrice, simulateOrderPayment } from '../services/api';

const PAYMENT_METHODS = [
  'Simulated Card (Test Mode)',
  'Simulated UPI (Test Mode)',
  'Simulated NetBanking (Test Mode)',
];

function OrderDetails() {
  const { orderNumber } = useParams();
  const [searchParams] = useSearchParams();
  const isConfirmed = searchParams.get('confirmed') === '1';

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState(PAYMENT_METHODS[0]);
  const [paymentFeedback, setPaymentFeedback] = useState('');
  const [error, setError] = useState('');

  async function loadOrder() {
    setLoading(true);
    setError('');
    try {
      const data = await fetchOrderDetail(orderNumber);
      setOrder(data);
    } catch (err) {
      setError(err.message || 'Could not load order details.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOrder();
  }, [orderNumber]);

  async function handleSimulatePayment(outcome) {
    setPaying(true);
    setError('');
    setPaymentFeedback('');
    try {
      const res = await simulateOrderPayment(orderNumber, outcome, selectedMethod);
      setOrder(res.order);
      setPaymentFeedback(res.message);
    } catch (err) {
      setError(err.message || 'Simulated payment request failed.');
    } finally {
      setPaying(false);
    }
  }

  if (loading) {
    return (
      <main className="section">
        <div className="container">
          <div className="state-panel">
            <h3>Loading Order Details...</h3>
          </div>
        </div>
      </main>
    );
  }

  if (error && !order) {
    return (
      <main className="section">
        <div className="container">
          <div className="state-panel error">
            <h3>Order Not Found</h3>
            <p style={{ margin: '10px 0 18px' }}>{error}</p>
            <Link to="/orders" className="btn-primary">
              Back to My Orders
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="section">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="section-eyebrow">Order Confirmation &amp; Summary</span>
            <h1 className="section-title">{order.order_number}</h1>
          </div>
          <Link to="/orders" className="section-link">
            &larr; All My Orders
          </Link>
        </div>

        {isConfirmed && order.payment_status === 'Paid' && (
          <div className="alert-box alert-success" style={{ marginBottom: '20px' }}>
            <strong>Order Confirmed &amp; Paid (Test Mode)!</strong> Thank you for shopping with Aurelia Jewellery.
          </div>
        )}

        {isConfirmed && order.payment_status === 'Pending' && (
          <div className="alert-box alert-success" style={{ marginBottom: '20px' }}>
            <strong>Order Placed!</strong> Complete the simulated test payment on the right to confirm your order.
          </div>
        )}

        {order.payment_status === 'Failed' && (
          <div className="alert-box alert-error" style={{ marginBottom: '20px' }}>
            <strong>Simulated Payment Failed.</strong> Use the test payment panel on the right to retry payment.
          </div>
        )}

        {paymentFeedback && (
          <div
            className={`alert-box ${order.payment_status === 'Paid' ? 'alert-success' : 'alert-error'}`}
            style={{ marginBottom: '20px' }}
          >
            {paymentFeedback}
          </div>
        )}

        {error && <div className="alert-box alert-error" style={{ marginBottom: '20px' }}>{error}</div>}

        <div className="cart-layout">
          <section className="detail-info-card">
            <div className="order-badges" style={{ marginBottom: '20px' }}>
              <span className={`status-pill status-${order.order_status.toLowerCase()}`}>
                Order Status: {order.order_status}
              </span>
              <span className={`status-pill pay-${order.payment_status.toLowerCase()}`}>
                Payment Status: {order.payment_status}
              </span>
            </div>

            <h2 style={{ fontSize: '1.3rem', marginBottom: '14px' }}>Ordered Jewellery</h2>
            <div className="order-items-table">
              {(order.items || []).map((item) => (
                <div key={item.id} className="order-line-row">
                  <div className="order-line-left">
                    {item.image_url && (
                      <img src={item.image_url} alt={item.product_name} className="order-line-img" />
                    )}
                    <div>
                      <strong>
                        {item.product_slug ? (
                          <Link to={`/products/${item.product_slug}`}>{item.product_name}</Link>
                        ) : (
                          item.product_name
                        )}
                      </strong>
                      <p style={{ fontSize: '0.84rem', color: 'var(--color-muted)' }}>
                        Price Snapshot: {formatPrice(item.price_snapshot)} &times; {item.quantity}
                      </p>
                    </div>
                  </div>
                  <strong>{formatPrice(item.subtotal)}</strong>
                </div>
              ))}
            </div>
          </section>

          <aside className="cart-summary-card">
            <h2>Delivery &amp; Payment</h2>
            <p className="profile-meta-line">
              <strong>Recipient:</strong> {order.full_name}
            </p>
            <p className="profile-meta-line">
              <strong>Phone:</strong> {order.phone}
            </p>
            <p className="profile-meta-line">
              <strong>Email:</strong> {order.email}
            </p>
            <p className="profile-meta-line">
              <strong>Address:</strong> {order.address}, {order.city}, {order.state} - {order.postal_code}
            </p>

            <div className="summary-total">
              <span>Order Total</span>
              <strong>{formatPrice(order.total_amount)}</strong>
            </div>

            {order.payment && (
              <div style={{ marginTop: '14px', fontSize: '0.86rem', color: 'var(--color-muted)' }}>
                <p><strong>Payment Method:</strong> {order.payment.method}</p>
                {order.payment.transaction_id && (
                  <p><strong>Transaction ID:</strong> {order.payment.transaction_id}</p>
                )}
              </div>
            )}

            {order.payment_status !== 'Paid' && order.order_status !== 'Cancelled' && (
              <div className="payment-sim-box" style={{ marginTop: '18px' }}>
                <div className="payment-sim-head">
                  <strong>Simulated Payment</strong>
                  <span className="test-mode-badge">Test Mode</span>
                </div>
                <div className="form-group" style={{ marginBottom: '12px' }}>
                  <label htmlFor="ord-pay-method">Method</label>
                  <select
                    id="ord-pay-method"
                    className="form-select"
                    value={selectedMethod}
                    onChange={(e) => setSelectedMethod(e.target.value)}
                  >
                    {PAYMENT_METHODS.map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>
                <div className="product-actions-stack">
                  <button
                    type="button"
                    className="btn-primary btn-sm"
                    disabled={paying}
                    onClick={() => handleSimulatePayment('success')}
                  >
                    {paying ? 'Processing...' : 'Simulate Payment Success'}
                  </button>
                  <button
                    type="button"
                    className="btn-danger btn-sm"
                    disabled={paying}
                    onClick={() => handleSimulatePayment('failed')}
                  >
                    Simulate Payment Failure
                  </button>
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>
    </main>
  );
}

export default OrderDetails;
