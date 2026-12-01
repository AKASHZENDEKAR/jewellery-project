import { Link } from 'react-router-dom';
import { formatPrice } from '../services/api';

function CartItem({ item, onUpdateQuantity, onRemove, busy = false }) {
  const { product, quantity, subtotal } = item;

  return (
    <article className="cart-item-card">
      <Link to={`/products/${product.slug}`} className="cart-item-img">
        <img
          src={product.image_url || '/images/hero-banner.jpg'}
          alt={product.name}
        />
      </Link>

      <div className="cart-item-info">
        <div className="product-meta">
          {product.category_name || product.metal_type} &bull; {product.sku}
        </div>
        <h3>
          <Link to={`/products/${product.slug}`}>{product.name}</Link>
        </h3>
        <p className="cart-unit-price">
          Unit Price: <strong>{formatPrice(product.price)}</strong>
        </p>

        <div className="cart-item-controls">
          <div className="qty-selector">
            <button
              type="button"
              disabled={busy}
              onClick={() => onUpdateQuantity(item.id, quantity - 1)}
              aria-label="Decrease quantity"
            >
              -
            </button>
            <span>{quantity}</span>
            <button
              type="button"
              disabled={busy || quantity >= product.stock}
              onClick={() => onUpdateQuantity(item.id, quantity + 1)}
              aria-label="Increase quantity"
            >
              +
            </button>
          </div>

          <button
            type="button"
            className="btn-outline btn-sm"
            disabled={busy}
            onClick={() => onRemove(item.id)}
          >
            Remove
          </button>
        </div>
      </div>

      <div className="cart-item-subtotal">
        <span>Subtotal</span>
        <strong>{formatPrice(subtotal)}</strong>
      </div>
    </article>
  );
}

export default CartItem;
