import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { fetchProductDetail, fetchProducts, formatPrice } from '../services/api';

function ProductDetails({ onAddToCart, onToggleWishlist, wishlistIds = [] }) {
  const { slug } = useParams();
  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [selectedImage, setSelectedImage] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadDetail() {
    setLoading(true);
    setError('');
    setQuantity(1);
    try {
      const data = await fetchProductDetail(slug);
      setProduct(data);
      const images =
        data.gallery_images && data.gallery_images.length > 0
          ? data.gallery_images
          : [data.image_url || '/images/hero-banner.jpg'];
      setSelectedImage(images[0]);

      // Fetch similar pieces in the same metal category
      const similar = await fetchProducts({ metal: data.metal_type });
      setRelatedProducts(similar.filter((item) => item.id !== data.id).slice(0, 4));
    } catch (err) {
      setError(err.message || 'Could not load product details.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDetail();
  }, [slug]);

  function decreaseQty() {
    setQuantity((prev) => (prev > 1 ? prev - 1 : 1));
  }

  function increaseQty() {
    if (!product) return;
    setQuantity((prev) => (prev < product.stock ? prev + 1 : prev));
  }

  if (loading) {
    return (
      <main className="section">
        <div className="container">
          <div className="state-panel">
            <h3>Loading Jewellery Details...</h3>
          </div>
        </div>
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="section">
        <div className="container">
          <div className="state-panel error">
            <h3>Product Not Available</h3>
            <p style={{ margin: '10px 0 18px' }}>{error || 'Piece not found.'}</p>
            <Link to="/products" className="btn-primary">
              Back to Collections
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const galleryImages =
    product.gallery_images && product.gallery_images.length > 0
      ? product.gallery_images
      : [product.image_url || '/images/hero-banner.jpg'];
  const inStock = product.stock > 0;

  const isWishlisted = wishlistIds.includes(product.id);

  return (
    <main className="section">
      <div className="container">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <Link to="/products">Collections</Link>
          <span>/</span>
          <Link to={`/products?category=${product.category_slug}`}>
            {product.category_name}
          </Link>
          <span>/</span>
          <span>{product.name}</span>
        </nav>

        <section className="detail-layout">
          {/* Multiple-Image Gallery */}
          <div className="detail-gallery">
            <div className="detail-main-img">
              <img src={selectedImage} alt={product.name} />
            </div>

            {galleryImages.length > 1 && (
              <div className="detail-thumbs">
                {galleryImages.map((imgUrl, index) => (
                  <button
                    key={`${imgUrl}-${index}`}
                    type="button"
                    className={`detail-thumb ${selectedImage === imgUrl ? 'active' : ''}`}
                    onClick={() => setSelectedImage(imgUrl)}
                    aria-label={`View image ${index + 1}`}
                  >
                    <img src={imgUrl} alt={`${product.name} view ${index + 1}`} />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Details Panel */}
          <div className="detail-info-card">
            <span className="section-eyebrow">
              {product.parent_category_name} &bull; {product.category_name}
            </span>
            <h1 className="detail-title">{product.name}</h1>

            <div className="detail-price-row">
              <span className="detail-price">{formatPrice(product.price)}</span>
              <span className={`stock-pill ${inStock ? 'in' : 'out'}`}>
                {inStock
                  ? product.stock <= 5
                    ? `Only ${product.stock} left in stock`
                    : `In Stock (${product.stock} available)`
                  : 'Out of Stock'}
              </span>
            </div>

            <p className="detail-description">{product.description}</p>

            <div className="detail-specs">
              <div>
                <span>Metal / Line</span>
                <strong>{product.metal_type}</strong>
              </div>
              <div>
                <span>Category</span>
                <strong>
                  <Link to={`/products?category=${product.category_slug}`}>
                    {product.category_name}
                  </Link>
                </strong>
              </div>
              <div>
                <span>SKU</span>
                <strong>{product.sku}</strong>
              </div>
            </div>

            {/* Quantity Selector */}
            <div className="detail-qty-row">
              <span className="qty-label">Quantity</span>
              <div className="qty-selector">
                <button
                  type="button"
                  onClick={decreaseQty}
                  disabled={!inStock || quantity <= 1}
                  aria-label="Decrease quantity"
                >
                  -
                </button>
                <span>{inStock ? quantity : 0}</span>
                <button
                  type="button"
                  onClick={increaseQty}
                  disabled={!inStock || quantity >= product.stock}
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>
              <span className="qty-subtotal">
                Subtotal: <strong>{formatPrice(product.price * (inStock ? quantity : 0))}</strong>
              </span>
            </div>

            <div className="hero-actions" style={{ marginTop: '20px' }}>
              <button
                type="button"
                className="btn-primary"
                disabled={!inStock}
                onClick={() => onAddToCart && onAddToCart(product, quantity)}
              >
                {inStock ? 'Add to Cart' : 'Out of Stock'}
              </button>
              <button
                type="button"
                className={`btn-outline ${isWishlisted ? 'wishlist-active-btn' : ''}`}
                onClick={() => onToggleWishlist && onToggleWishlist(product)}
              >
                {isWishlisted ? '♥ Saved in Wishlist' : '♡ Add to Wishlist'}
              </button>
            </div>
          </div>
        </section>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="section" style={{ paddingBottom: '12px' }}>
            <div className="section-header">
              <div>
                <span className="section-eyebrow">Curated Pairing</span>
                <h2 className="section-title">Similar {product.metal_type} Pieces</h2>
              </div>
              <Link to={`/products?metal=${product.metal_type}`} className="section-link">
                View All {product.metal_type} &rarr;
              </Link>
            </div>

            <div className="product-grid">
              {relatedProducts.map((item) => (
                <ProductCard
                  key={item.id}
                  product={item}
                  onAddToCart={onAddToCart}
                  onToggleWishlist={onToggleWishlist}
                  isWishlisted={wishlistIds.includes(item.id)}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}

export default ProductDetails;
