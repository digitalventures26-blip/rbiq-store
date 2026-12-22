import { Link, Navigate, Outlet, useLocation } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import PageLoader from '../components/common/PageLoader';

// Hides the admin screens from non-admins. The real protection is on the server:
// every /api/admin request is checked against the role stored in MongoDB.
export default function AdminRoute() {
  const { user, loading, accountLoading, isAdmin } = useAuth();
  const location = useLocation();

  if (loading || accountLoading) return <PageLoader />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (!isAdmin) {
    return (
      <div className="container-page flex flex-col items-center py-24 text-center">
        <h1 className="text-2xl font-bold">No permission</h1>
        <p className="mt-2 text-slate-500">This area is for store administrators only.</p>
        <Link to="/" className="btn-primary mt-6">Back to the store</Link>
      </div>
    );
  }
  return <Outlet />;
}