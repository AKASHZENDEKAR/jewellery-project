import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { formatPrice, placeOrder, simulateOrderPayment } from '../services/api';

const PAYMENT_METHODS = [
  'Simulated Card (Test Mode)',
  'Simulated UPI (Test Mode)',
  'Simulated NetBanking (Test Mode)',
];

function Checkout({ user, cart, cartLoading = false, onOrderPlaced }) {
  const [formData, setFormData] = useState({
    full_name: '',
    phone: '',
    email: '',
    address: '',
    city: '',
    state: '',
    postal_code: '',
  });
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_METHODS[0]);
  const [paymentSimulation, setPaymentSimulation] = useState('success');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const navigate = useNavigate();
  const items = cart?.items || [];

  useEffect(() => {
    if (user) {
      const fullName = [user.first_name, user.last_name].filter(Boolean).join(' ').trim();
      setFormData((prev) => ({
        full_name: prev.full_name || fullName || user.username || '',
        phone: prev.phone || user.phone || '',
        email: prev.email || user.email || '',
        address: prev.address || user.address || '',
        city: prev.city || user.city || '',
        state: prev.state || user.state || '',
        postal_code: prev.postal_code || user.postal_code || '',
      }));
    }
  }, [user]);

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  function validateForm() {
    if (formData.full_name.trim().length < 2) return 'Please enter your full name.';
    const digits = formData.phone.replace(/\D/g, '');
    if (digits.length < 7 || digits.length > 15) {
      return 'Please enter a valid phone number (7 to 15 digits).';
    }
    if (!/\S+@\S+\.\S+/.test(formData.email.trim())) {
      return 'Please enter a valid email address.';
    }
    if (formData.address.trim().length < 5) return 'Please enter your street address.';
    if (!formData.city.trim()) return 'City is required.';
    if (!formData.state.trim()) return 'State is required.';
    if (formData.postal_code.trim().length < 4) return 'Please enter a valid postal code.';
    return '';
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    try {
      const orderRes = await placeOrder({
        full_name: formData.full_name.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim(),
        address: formData.address.trim(),
        city: formData.city.trim(),
        state: formData.state.trim(),
        postal_code: formData.postal_code.trim(),
      });

      let finalOrder = orderRes.order;
      if (paymentSimulation === 'success' || paymentSimulation === 'failed') {
        const payRes = await simulateOrderPayment(
          finalOrder.order_number,
          paymentSimulation,
          paymentMethod
        );
        finalOrder = payRes.order;
      }

      if (onOrderPlaced) {
        onOrderPlaced(finalOrder);
      }
      navigate(`/orders/${finalOrder.order_number}?confirmed=1`, { replace: true });
    } catch (err) {
      setError(err.message || 'Unable to place your order. Please verify your details.');
    } finally {
      setSubmitting(false);
    }
  }

  if (cartLoading) {
    return (
      <main className="section">
        <div className="container">
          <div className="state-panel">
            <h3>Preparing Checkout...</h3>
          </div>
        </div>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="section">
        <div className="container">
          <div className="state-panel">
            <h3>Your Cart is Empty</h3>
            <p style={{ margin: '10px 0 20px', color: 'var(--color-muted)' }}>
              Add gold, silver, or diamond pieces before proceeding to checkout.
            </p>
            <Link to="/products" className="btn-primary">
              Browse Jewellery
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
            <span className="section-eyebrow">Secure Checkout</span>
            <h1 className="section-title">Shipping &amp; Test Payment</h1>
          </div>
          <Link to="/cart" className="section-link">
            &larr; Back to Cart
          </Link>
        </div>

        <div className="cart-layout">
          <section className="detail-info-card">
            <h2 style={{ fontSize: '1.4rem', marginBottom: '18px' }}>
              Customer &amp; Delivery Information
            </h2>

            {error && <div className="alert-box alert-error">{error}</div>}

            <form onSubmit={handleSubmit} className="auth-form">
              <div className="form-group">
                <label htmlFor="chk-name">Full Name *</label>
                <input
                  id="chk-name"
                  name="full_name"
                  type="text"
                  className="form-input"
                  value={formData.full_name}
                  onChange={handleChange}
                  placeholder="Priya Sharma"
                  required
                />
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label htmlFor="chk-phone">Phone Number *</label>
                  <input
                    id="chk-phone"
                    name="phone"
                    type="text"
                    className="form-input"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="9820012345"
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="chk-email">Email Address *</label>
                  <input
                    id="chk-email"
                    name="email"
                    type="email"
                    className="form-input"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="priya@example.com"
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="chk-address">Delivery Address *</label>
                <textarea
                  id="chk-address"
                  name="address"
                  rows="3"
                  className="form-input"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="House/Flat No., Street, Landmark"
                  required
                />
              </div>

              <div className="form-row-3">
                <div className="form-group">
                  <label htmlFor="chk-city">City *</label>
                  <input
                    id="chk-city"
                    name="city"
                    type="text"
                    className="form-input"
                    value={formData.city}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="chk-state">State *</label>
                  <input
                    id="chk-state"
                    name="state"
                    type="text"
                    className="form-input"
                    value={formData.state}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="chk-postal">Postal Code *</label>
                  <input
                    id="chk-postal"
                    name="postal_code"
                    type="text"
                    className="form-input"
                    value={formData.postal_code}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              {/* Clearly Labeled Simulated Payment Box */}
              <div className="payment-sim-box">
                <div className="payment-sim-head">
                  <strong>Simulated Payment Gateway (Test Mode)</strong>
                  <span className="test-mode-badge">Test Mode Only</span>
                </div>
                <p style={{ fontSize: '0.84rem', color: 'var(--color-muted)', marginBottom: '12px' }}>
                  This is a simulated payment workflow for evaluation. No real money is charged.
                </p>

                <div className="form-row-2">
                  <div className="form-group">
                    <label htmlFor="chk-pay-method">Simulated Method</label>
                    <select
                      id="chk-pay-method"
                      className="form-select"
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                    >
                      {PAYMENT_METHODS.map((m) => (
                        <option key={m} value={m}>{m}</option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label htmlFor="chk-pay-outcome">Simulated Outcome</label>
                    <select
                      id="chk-pay-outcome"
                      className="form-select"
                      value={paymentSimulation}
                      onChange={(e) => setPaymentSimulation(e.target.value)}
                    >
                      <option value="success">Simulate Payment Success (Paid)</option>
                      <option value="failed">Simulate Payment Failure (Failed)</option>
                      <option value="pending">Leave Payment Pending (Pay Later)</option>
                    </select>
                  </div>
                </div>
              </div>

              <button type="submit" className="btn-primary" disabled={submitting}>
                {submitting ? 'Processing Order...' : `Place Order (${formatPrice(cart.total_amount)})`}
              </button>
            </form>
          </section>

          <aside className="cart-summary-card">
            <h2>Order Summary</h2>
            <div className="checkout-items-list">
              {items.map((item) => (
                <div key={item.id} className="checkout-mini-item">
                  <div>
                    <strong>{item.product.name}</strong>
                    <span>Qty: {item.quantity}</span>
                  </div>
                  <strong>{formatPrice(item.subtotal)}</strong>
                </div>
              ))}
            </div>

            <div className="summary-row" style={{ marginTop: '14px' }}>
              <span>Insured Shipping</span>
              <strong style={{ color: 'var(--color-success)' }}>Free</strong>
            </div>

            <div className="summary-total">
              <span>Total Amount</span>
              <strong>{formatPrice(cart.total_amount)}</strong>
            </div>

            <p className="summary-note">
              Order totals and product availability are verified on the server when placing your order.
            </p>
          </aside>
        </div>
      </div>
    </main>
  );
}

export default Checkout;
