import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { updateUserProfile } from '../services/api';

function Profile({ user, onProfileUpdated, onLogout }) {
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    postal_code: '',
  });
  const [saving, setSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (user) {
      setFormData({
        first_name: user.first_name || '',
        last_name: user.last_name || '',
        email: user.email || '',
        phone: user.phone || '',
        address: user.address || '',
        city: user.city || '',
        state: user.state || '',
        postal_code: user.postal_code || '',
      });
    }
  }, [user]);

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setSuccessMessage('');
    setErrorMessage('');
    try {
      const data = await updateUserProfile(formData);
      onProfileUpdated(data.user);
      setSuccessMessage('Your profile details have been saved.');
    } catch (err) {
      setErrorMessage(err.message || 'Unable to update profile.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="section">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="section-eyebrow">Aurelia Member Profile</span>
            <h1 className="section-title">
              Hello, {user.first_name || user.username}
            </h1>
          </div>
          <button type="button" className="btn-outline btn-sm" onClick={onLogout}>
            Log Out
          </button>
        </div>

        <div className="profile-layout">
          <aside className="profile-summary-card">
            <h3>Account Summary</h3>
            <p className="profile-meta-line">
              <strong>Username:</strong> {user.username}
            </p>
            <p className="profile-meta-line">
              <strong>Email:</strong> {user.email || 'Not set'}
            </p>
            <p className="profile-meta-line">
              <strong>Account Role:</strong>{' '}
              <span className="role-pill">
                {user.is_staff ? 'Administrator' : 'Customer'}
              </span>
            </p>

            <div className="profile-quick-links">
              <Link to="/products" className="btn-primary btn-sm">
                Browse Collections
              </Link>
              <Link to="/wishlist" className="btn-outline btn-sm">
                View Wishlist
              </Link>
              <Link to="/cart" className="btn-outline btn-sm">
                Shopping Cart
              </Link>
              <Link to="/orders" className="btn-outline btn-sm">
                My Orders
              </Link>
              {user.is_staff && (
                <Link to="/admin" className="btn-dark btn-sm">
                  Admin Dashboard
                </Link>
              )}
            </div>
          </aside>

          <section className="detail-info-card">
            <h2 style={{ fontSize: '1.45rem', marginBottom: '16px' }}>
              Personal &amp; Delivery Details
            </h2>

            {successMessage && (
              <div className="alert-box alert-success">{successMessage}</div>
            )}
            {errorMessage && (
              <div className="alert-box alert-error">{errorMessage}</div>
            )}

            <form onSubmit={handleSubmit} className="auth-form">
              <div className="form-row-2">
                <div className="form-group">
                  <label htmlFor="prof-first">First Name</label>
                  <input
                    id="prof-first"
                    name="first_name"
                    type="text"
                    className="form-input"
                    value={formData.first_name}
                    onChange={handleChange}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="prof-last">Last Name</label>
                  <input
                    id="prof-last"
                    name="last_name"
                    type="text"
                    className="form-input"
                    value={formData.last_name}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label htmlFor="prof-email">Email Address</label>
                  <input
                    id="prof-email"
                    name="email"
                    type="email"
                    className="form-input"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="prof-phone">Phone Number</label>
                  <input
                    id="prof-phone"
                    name="phone"
                    type="text"
                    className="form-input"
                    value={formData.phone}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="prof-address">Street Address</label>
                <textarea
                  id="prof-address"
                  name="address"
                  rows="2"
                  className="form-input"
                  value={formData.address}
                  onChange={handleChange}
                />
              </div>

              <div className="form-row-3">
                <div className="form-group">
                  <label htmlFor="prof-city">City</label>
                  <input
                    id="prof-city"
                    name="city"
                    type="text"
                    className="form-input"
                    value={formData.city}
                    onChange={handleChange}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="prof-state">State</label>
                  <input
                    id="prof-state"
                    name="state"
                    type="text"
                    className="form-input"
                    value={formData.state}
                    onChange={handleChange}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="prof-postal">Postal Code</label>
                  <input
                    id="prof-postal"
                    name="postal_code"
                    type="text"
                    className="form-input"
                    value={formData.postal_code}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <button type="submit" className="btn-primary" disabled={saving}>
                {saving ? 'Saving Changes...' : 'Save Profile'}
              </button>
            </form>
          </section>
        </div>
      </div>
    </main>
  );
}

export default Profile;
