import { Navigate, Outlet, useLocation } from 'react-router-dom';

export default function ProtectedRoute({ user, loading }) {
  const location = useLocation();

  if (loading) return <div className="public-loading">सेशन जाँचा जा रहा है…</div>;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  return <Outlet />;
}
