import { Link, Navigate, useLocation } from 'react-router-dom';

function ProtectedRoute({ user, authLoading, requireAdmin = false, children }) {
  const location = useLocation();

  if (authLoading) {
    return (
      <main className="section">
        <div className="container">
          <div className="state-panel">
            <h3>Verifying Session...</h3>
          </div>
        </div>
      </main>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (requireAdmin && !user.is_staff) {
    return (
      <main className="section">
        <div className="container">
          <div className="state-panel error">
            <h3>Admin Access Required</h3>
            <p style={{ margin: '10px 0 18px' }}>
              Your account does not have administrator permissions.
            </p>
            <Link to="/" className="btn-primary">
              Return to Homepage
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return children;
}

export default ProtectedRoute;
