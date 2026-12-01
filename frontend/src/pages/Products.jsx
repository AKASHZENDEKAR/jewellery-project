import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { fetchCategories, fetchProducts } from '../services/api';

function Products({ onAddToCart, onToggleWishlist, wishlistIds = [] }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const metal = searchParams.get('metal') || '';
  const category = searchParams.get('category') || '';
  const search = searchParams.get('search') || '';
  const sort = searchParams.get('sort') || 'newest';

  const [searchInput, setSearchInput] = useState(search);

  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  // Load main categories and their subcategories once for filter dropdown
  useEffect(() => {
    async function loadCategories() {
      try {
        const data = await fetchCategories(true);
        setCategories(data);
      } catch (err) {
        // Keep page functional even if category list fails independently
        console.error('Failed to load category options:', err);
      }
    }
    loadCategories();
  }, []);

  async function loadProducts() {
    setLoading(true);
    setError('');
    try {
      const data = await fetchProducts({ metal, category, search, sort });
      setProducts(data);
    } catch (err) {
      setError(err.message || 'Unable to fetch jewellery products.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProducts();
  }, [metal, category, search, sort]);

  function updateFilter(key, value) {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    // Selecting a specific category overrides metal tab to avoid empty mismatch
    if (key === 'category' && value) {
      next.delete('metal');
    }
    if (key === 'metal' && value) {
      next.delete('category');
    }
    setSearchParams(next);
  }

  function handleSearchSubmit(event) {
    event.preventDefault();
    updateFilter('search', searchInput.trim());
  }

  function clearAllFilters() {
    setSearchInput('');
    setSearchParams({});
  }

  let heading = 'All Fine Jewellery Collections';
  if (metal) heading = `${metal} Jewellery Collection`;
  else if (category) heading = category.replace(/-/g, ' ');
  else if (search) heading = `Search: "${search}"`;

  const hasActiveFilters = Boolean(metal || category || search || sort !== 'newest');

  return (
    <main className="section">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="section-eyebrow">Aurelia Jewellery Catalog</span>
            <h1 className="section-title" style={{ textTransform: 'capitalize' }}>
              {heading}
            </h1>
          </div>
          {!loading && !error && (
            <span className="result-count">
              Showing {products.length} {products.length === 1 ? 'piece' : 'pieces'}
            </span>
          )}
        </div>

        {/* Search, Category Filter & Sorting Toolbar */}
        <section className="catalog-toolbar" aria-label="Filter and sort jewellery">
          <div className="filter-pills">
            {['', 'Gold', 'Silver', 'Diamond'].map((item) => {
              const label = item || 'All Metals';
              const isActive = metal === item && !category;
              return (
                <button
                  key={label}
                  type="button"
                  className={`filter-pill ${isActive ? 'active' : ''}`}
                  onClick={() => updateFilter('metal', item)}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <div className="catalog-controls">
            <form className="catalog-search-form" onSubmit={handleSearchSubmit}>
              <input
                type="text"
                className="form-input"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search by name, SKU, metal..."
                aria-label="Search products"
              />
              <button type="submit" className="btn-primary btn-sm">
                Search
              </button>
            </form>

            <select
              className="form-select"
              value={category}
              onChange={(e) => updateFilter('category', e.target.value)}
              aria-label="Filter by category"
            >
              <option value="">All Categories</option>
              {categories.map((mainCat) => (
                <optgroup key={mainCat.id} label={mainCat.name}>
                  <option value={mainCat.slug}>All {mainCat.name}</option>
                  {(mainCat.subcategories || []).map((sub) => (
                    <option key={sub.id} value={sub.slug}>
                      {sub.name}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>

            <select
              className="form-select"
              value={sort}
              onChange={(e) => updateFilter('sort', e.target.value)}
              aria-label="Sort products"
            >
              <option value="newest">Sort: Newest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                className="btn-outline btn-sm"
                onClick={clearAllFilters}
              >
                Reset
              </button>
            )}
          </div>
        </section>

        {loading && (
          <div className="state-panel">
            <h3>Loading Jewellery Collection...</h3>
            <p style={{ marginTop: '8px', color: 'var(--color-muted)' }}>
              Fetching handcrafted pieces from MongoDB.
            </p>
          </div>
        )}

        {!loading && error && (
          <div className="state-panel error">
            <h3>Unable to Load Products</h3>
            <p style={{ margin: '10px 0 18px' }}>{error}</p>
            <button type="button" className="btn-primary" onClick={loadProducts}>
              Retry
            </button>
          </div>
        )}

        {!loading && !error && products.length === 0 && (
          <div className="state-panel">
            <h3>No Matching Jewellery Found</h3>
            <p style={{ margin: '10px 0 18px', color: 'var(--color-muted)' }}>
              Try clearing your search or choosing another category.
            </p>
            <button type="button" className="btn-primary" onClick={clearAllFilters}>
              Show All Jewellery
            </button>
          </div>
        )}

        {!loading && !error && products.length > 0 && (
          <div className="product-grid">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAddToCart={onAddToCart}
                onToggleWishlist={onToggleWishlist}
                isWishlisted={wishlistIds.includes(product.id)}
              />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

export default Products;
