import { Link } from 'react-router-dom';
import { formatPrice } from '../services/api';

function Wishlist({
  wishlist = [],
  loading = false,
  busy = false,
  onRemoveWishlist,
  onMoveToCart,
}) {
  return (
    <main className="section">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="section-eyebrow">Saved Treasures</span>
            <h1 className="section-title">Your Wishlist</h1>
          </div>
          <Link to="/products" className="section-link">
            Explore More Jewellery &rarr;
          </Link>
        </div>

        {loading && (
          <div className="state-panel">
            <h3>Loading Saved Jewellery...</h3>
          </div>
        )}

        {!loading && wishlist.length === 0 && (
          <div className="state-panel">
            <h3>Your Wishlist is Empty</h3>
            <p style={{ margin: '10px 0 20px', color: 'var(--color-muted)' }}>
              Save your favourite gold, silver, or diamond pieces to revisit anytime.
            </p>
            <Link to="/products" className="btn-primary">
              Browse Collections
            </Link>
          </div>
        )}

        {!loading && wishlist.length > 0 && (
          <div className="product-grid">
            {wishlist.map((entry) => {
              const product = entry.product;
              const inStock = product.stock > 0;
              return (
                <article key={entry.id} className="product-card">
                  <Link to={`/products/${product.slug}`} className="product-img-wrap">
                    <img
                      src={product.image_url || '/images/hero-banner.jpg'}
                      alt={product.name}
                    />
                    <span className="product-badge">{product.metal_type}</span>
                  </Link>

                  <div className="product-body">
                    <div className="product-meta">{product.category_name}</div>
                    <h3 className="product-title">
                      <Link to={`/products/${product.slug}`}>{product.name}</Link>
                    </h3>
                    <div className="product-price-row">
                      <span className="product-price">{formatPrice(product.price)}</span>
                      <span className={`stock-tag ${inStock ? 'stock-in' : 'stock-out'}`}>
                        {inStock ? `${product.stock} in stock` : 'Out of stock'}
                      </span>
                    </div>

                    <div className="product-actions-stack">
                      <button
                        type="button"
                        className="btn-primary btn-sm"
                        disabled={!inStock || busy}
                        onClick={() => onMoveToCart(product)}
                      >
                        {inStock ? 'Add to Cart' : 'Out of Stock'}
                      </button>
                      <button
                        type="button"
                        className="btn-outline btn-sm"
                        disabled={busy}
                        onClick={() => onRemoveWishlist(product)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}

export default Wishlist;
