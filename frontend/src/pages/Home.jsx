import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import CategoryCard from '../components/CategoryCard';
import ProductCard from '../components/ProductCard';
import { fetchCategories, fetchProducts } from '../services/api';

const WHY_CHOOSE_ITEMS = [
  {
    number: '01',
    title: 'BIS 22K Hallmarked Gold',
    description: 'Every gold ornament is certified for hallmark purity and authentic weight.',
  },
  {
    number: '02',
    title: '925 Sterling Silver',
    description: 'Skin-safe, anti-tarnish sterling silver finished by master silversmiths.',
  },
  {
    number: '03',
    title: 'Certified Brilliant Diamonds',
    description: 'Ethically sourced diamonds graded for clarity, cut, and natural brilliance.',
  },
  {
    number: '04',
    title: 'Insured Luxury Delivery',
    description: 'Tamper-proof velvet packaging with insured nationwide doorstep shipping.',
  },
];

function Home({ onAddToCart, onToggleWishlist, wishlistIds = [] }) {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadHomeData() {
    setLoading(true);
    setError('');
    try {
      const [categoryData, productData] = await Promise.all([
        fetchCategories(true),
        fetchProducts(),
      ]);
      setCategories(categoryData);
      setProducts(productData);
    } catch (err) {
      setError(err.message || 'Unable to load jewellery collections from backend.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadHomeData();
  }, []);

  const goldProducts = products.filter((p) => p.metal_type === 'Gold').slice(0, 4);
  const silverProducts = products.filter((p) => p.metal_type === 'Silver').slice(0, 4);
  const diamondProducts = products.filter((p) => p.metal_type === 'Diamond').slice(0, 4);
  const featuredProducts = products.filter((p) => p.is_featured).slice(0, 4);
  const newArrivals = products.filter((p) => p.is_new_arrival).slice(0, 4);
  const bestSellers = products.filter((p) => p.is_best_seller).slice(0, 4);

  function renderProductGrid(items) {
    return (
      <div className="product-grid">
        {items.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            onAddToCart={onAddToCart}
            onToggleWishlist={onToggleWishlist}
            isWishlisted={wishlistIds.includes(product.id)}
          />
        ))}
      </div>
    );
  }

  return (
    <main>
      {/* Hero Banner */}
      <section className="hero-section">
        <div className="container hero-grid">
          <div>
            <span className="hero-eyebrow">Aurelia Fine Jewellery Atelier</span>
            <h1 className="hero-title">
              Heirlooms Crafted in Pure Gold, Silver &amp; Diamonds
            </h1>
            <p className="hero-description">
              Discover heritage 22K gold ornaments, minimalist 925 sterling silver,
              and radiant solitaire diamonds crafted for unforgettable moments.
            </p>
            <div className="hero-actions">
              <Link to="/products" className="btn-primary">
                Explore Collections
              </Link>
              <Link to="/products?metal=Gold" className="btn-outline">
                Shop Gold Ornaments
              </Link>
            </div>
          </div>

          <div className="hero-image-wrap">
            <img
              src="/images/hero-banner.jpg"
              alt="Aurelia Jewellery luxury gold and diamond bridal collection"
            />
          </div>
        </div>
      </section>

      {/* Loading / Error State */}
      {loading && (
        <section className="section">
          <div className="container">
            <div className="state-panel">
              <h3>Curating Aurelia Collections...</h3>
              <p style={{ marginTop: '8px', color: 'var(--color-muted)' }}>
                Loading gold, silver, and diamond pieces from MongoDB.
              </p>
            </div>
          </div>
        </section>
      )}

      {!loading && error && (
        <section className="section">
          <div className="container">
            <div className="state-panel error">
              <h3>Could Not Load Storefront Data</h3>
              <p style={{ margin: '10px 0 18px' }}>{error}</p>
              <button type="button" className="btn-primary" onClick={loadHomeData}>
                Retry Connection
              </button>
            </div>
          </div>
        </section>
      )}

      {!loading && !error && (
        <>
          {/* Three Main Categories */}
          <section className="section">
            <div className="container">
              <div className="section-header centered">
                <span className="section-eyebrow">Signature Collections</span>
                <h2 className="section-title">Shop by Category</h2>
                <p className="section-subtitle">
                  Explore our three signature precious metal and gemstone collections.
                </p>
              </div>

              <div className="category-grid">
                {categories.map((category) => (
                  <CategoryCard key={category.id} category={category} />
                ))}
              </div>
            </div>
          </section>

          {/* Featured Products */}
          <section className="section section-beige">
            <div className="container">
              <div className="section-header">
                <div>
                  <span className="section-eyebrow">Curated Atelier Picks</span>
                  <h2 className="section-title">Featured Jewellery</h2>
                </div>
                <Link to="/products" className="section-link">
                  View All Pieces &rarr;
                </Link>
              </div>

              {renderProductGrid(featuredProducts)}
            </div>
          </section>

          {/* Shop Gold Section */}
          <section className="section">
            <div className="container">
              <div className="section-header">
                <div>
                  <span className="section-eyebrow">22K Hallmarked Heritage</span>
                  <h2 className="section-title">Shop Gold Ornaments</h2>
                </div>
                <Link to="/products?metal=Gold" className="section-link">
                  Explore All Gold &rarr;
                </Link>
              </div>

              {renderProductGrid(goldProducts)}
            </div>
          </section>

          {/* Shop Silver Section */}
          <section className="section section-white">
            <div className="container">
              <div className="section-header">
                <div>
                  <span className="section-eyebrow">925 Sterling Craft</span>
                  <h2 className="section-title">Shop Silver Ornaments</h2>
                </div>
                <Link to="/products?metal=Silver" className="section-link">
                  Explore All Silver &rarr;
                </Link>
              </div>

              {renderProductGrid(silverProducts)}
            </div>
          </section>

          {/* Shop Diamond Section */}
          <section className="section">
            <div className="container">
              <div className="section-header">
                <div>
                  <span className="section-eyebrow">Certified Brilliance</span>
                  <h2 className="section-title">Shop Diamond Jewellery</h2>
                </div>
                <Link to="/products?metal=Diamond" className="section-link">
                  Explore All Diamonds &rarr;
                </Link>
              </div>

              {renderProductGrid(diamondProducts)}
            </div>
          </section>

          {/* Promotional Banner */}
          <section className="section" style={{ paddingTop: '16px', paddingBottom: '24px' }}>
            <div className="container">
              <div className="promo-banner">
                <div>
                  <span className="hero-eyebrow" style={{ color: 'var(--color-gold)' }}>
                    Bridal &amp; Solitaire Showcase
                  </span>
                  <h2>Timeless Diamond &amp; Heritage Sets</h2>
                  <p>
                    Every Aurelia signature piece arrives with certification of purity,
                    custom velvet presentation, and insured delivery.
                  </p>
                </div>
                <Link to="/products?metal=Diamond" className="btn-primary">
                  Shop Diamond Edit
                </Link>
              </div>
            </div>
          </section>

          {/* New Arrivals */}
          <section className="section">
            <div className="container">
              <div className="section-header">
                <div>
                  <span className="section-eyebrow">Fresh From the Atelier</span>
                  <h2 className="section-title">New Arrivals</h2>
                </div>
                <Link to="/products" className="section-link">
                  See Newest Designs &rarr;
                </Link>
              </div>

              {renderProductGrid(newArrivals)}
            </div>
          </section>

          {/* Best Sellers */}
          <section className="section section-beige">
            <div className="container">
              <div className="section-header">
                <div>
                  <span className="section-eyebrow">Most Cherished Designs</span>
                  <h2 className="section-title">Best Sellers</h2>
                </div>
                <Link to="/products" className="section-link">
                  Shop Customer Favorites &rarr;
                </Link>
              </div>

              {renderProductGrid(bestSellers)}
            </div>
          </section>

          {/* Why Choose Us */}
          <section className="section">
            <div className="container">
              <div className="section-header centered">
                <span className="section-eyebrow">The Aurelia Standard</span>
                <h2 className="section-title">Why Choose Us</h2>
              </div>

              <div className="trust-grid">
                {WHY_CHOOSE_ITEMS.map((item) => (
                  <div key={item.number} className="trust-card">
                    <span className="trust-number">{item.number}</span>
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </>
      )}
    </main>
  );
}

export default Home;
