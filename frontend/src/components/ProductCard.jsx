import { Link } from 'react-router-dom';
import { formatPrice } from '../services/api';

function ProductCard({
  product,
  onAddToCart,
  onToggleWishlist,
  isWishlisted = false,
}) {
  const inStock = product.stock > 0;
  let badgeText = product.metal_type;
  if (product.is_best_seller) badgeText = 'Best Seller';
  else if (product.is_new_arrival) badgeText = 'New Arrival';

  return (
    <article className="product-card">
      <Link to={`/products/${product.slug}`} className="product-img-wrap">
        <img
          src={product.image_url || '/images/hero-banner.jpg'}
          alt={product.name}
          loading="lazy"
        />
        <span className="product-badge">{badgeText}</span>
      </Link>

      <div className="product-body">
        <div className="product-meta">
          {product.category_name || product.metal_type}
        </div>
        <h3 className="product-title">
          <Link to={`/products/${product.slug}`}>{product.name}</Link>
        </h3>
        <p className="product-desc">{product.description}</p>

        <div className="product-price-row">
          <span className="product-price">{formatPrice(product.price)}</span>
          <span className={`stock-tag ${inStock ? 'stock-in' : 'stock-out'}`}>
            {inStock ? `${product.stock} in stock` : 'Out of stock'}
          </span>
        </div>

        <div className="product-actions-row">
          <button
            type="button"
            className="btn-primary btn-sm"
            disabled={!inStock}
            onClick={() => onAddToCart && onAddToCart(product, 1)}
          >
            {inStock ? 'Add to Cart' : 'Sold Out'}
          </button>
          <button
            type="button"
            className={`wishlist-btn ${isWishlisted ? 'active' : ''}`}
            onClick={() => onToggleWishlist && onToggleWishlist(product)}
            aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          >
            {isWishlisted ? '♥ Saved' : '♡ Save'}
          </button>
        </div>
      </div>
    </article>
  );
}

export default ProductCard;
