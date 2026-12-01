import { Link } from 'react-router-dom';

function CategoryCard({ category }) {
  const subcategories = category.subcategories || [];

  return (
    <article className="category-card">
      <Link to={`/products?category=${category.slug}`} className="category-image-box">
        <img
          src={category.image_url || '/images/hero-banner.jpg'}
          alt={category.name}
          loading="lazy"
        />
      </Link>
      <div className="category-body">
        <h3>
          <Link to={`/products?category=${category.slug}`}>{category.name}</Link>
        </h3>
        <p>{category.description}</p>

        {subcategories.length > 0 && (
          <div className="subcategory-pills">
            {subcategories.map((sub) => (
              <Link
                key={sub.id}
                to={`/products?category=${sub.slug}`}
                className="subcategory-pill"
              >
                {sub.name}
              </Link>
            ))}
          </div>
        )}

        <Link to={`/products?category=${category.slug}`} className="btn-outline btn-sm">
          Explore {category.name}
        </Link>
      </div>
    </article>
  );
}

export default CategoryCard;
