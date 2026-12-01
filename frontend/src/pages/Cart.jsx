import { Link } from 'react-router-dom';
import CartItem from '../components/CartItem';
import { formatPrice } from '../services/api';

function Cart({
  cart,
  loading = false,
  busy = false,
  onUpdateQuantity,
  onRemoveItem,
}) {
  const items = cart?.items || [];

  return (
    <main className="section">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="section-eyebrow">Your Luxury Bag</span>
            <h1 className="section-title">Shopping Cart</h1>
          </div>
          <Link to="/products" className="section-link">
            Continue Shopping &rarr;
          </Link>
        </div>

        {loading && (
          <div className="state-panel">
            <h3>Loading Your Shopping Cart...</h3>
          </div>
        )}

        {!loading && items.length === 0 && (
          <div className="state-panel">
            <h3>Your Cart is Empty</h3>
            <p style={{ margin: '10px 0 20px', color: 'var(--color-muted)' }}>
              Explore our curated gold, sterling silver, and certified diamond collections.
            </p>
            <Link to="/products" className="btn-primary">
              Continue Shopping
            </Link>
          </div>
        )}

        {!loading && items.length > 0 && (
          <div className="cart-layout">
            <section className="cart-items-list">
              {items.map((item) => (
                <CartItem
                  key={item.id}
                  item={item}
                  busy={busy}
                  onUpdateQuantity={onUpdateQuantity}
                  onRemove={onRemoveItem}
                />
              ))}
            </section>

            <aside className="cart-summary-card">
              <h2>Order Summary</h2>
              <div className="summary-row">
                <span>Total Items</span>
                <strong>{cart.total_items}</strong>
              </div>
              <div className="summary-row">
                <span>Insured Delivery</span>
                <strong style={{ color: 'var(--color-success)' }}>Complimentary</strong>
              </div>
              <div className="summary-total">
                <span>Total Amount</span>
                <strong>{formatPrice(cart.total_amount)}</strong>
              </div>

              <p className="summary-note">
                Prices and subtotals are verified securely on the server.
              </p>

              <Link
                to="/checkout"
                className="btn-primary"
                style={{ width: '100%', marginTop: '14px' }}
              >
                Proceed to Checkout
              </Link>
              <Link
                to="/products"
                className="btn-outline"
                style={{ width: '100%', marginTop: '10px' }}
              >
                Continue Shopping
              </Link>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}

export default Cart;
