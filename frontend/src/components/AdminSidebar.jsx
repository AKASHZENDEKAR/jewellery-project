import { Link, useLocation } from 'react-router-dom';

const ADMIN_LINKS = [
  { path: '/admin', label: 'Overview & Sales' },
  { path: '/admin/products', label: 'Products & Stock' },
  { path: '/admin/categories', label: 'Categories' },
  { path: '/admin/orders', label: 'Orders' },
  { path: '/admin/customers', label: 'Customers' },
];

function AdminSidebar() {
  const location = useLocation();

  return (
    <aside className="admin-sidebar">
      <div className="admin-sidebar-header">
        <span className="section-eyebrow" style={{ marginBottom: '4px' }}>
          Management
        </span>
        <h2>Admin Panel</h2>
      </div>

      <nav className="admin-nav" aria-label="Admin Navigation">
        {ADMIN_LINKS.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`admin-nav-link ${isActive ? 'active' : ''}`}
            >
              {item.label}
            </Link>
          );
        })}
        <Link to="/" className="admin-nav-link admin-back-link">
          &larr; Back to Storefront
        </Link>
      </nav>
    </aside>
  );
}

export default AdminSidebar;
