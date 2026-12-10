import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function ProtectedRoute({ children, requireProvider = false }) {
  const { isAuthenticated, isProvider, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface-muted">
        <div className="rounded-lg border border-slate-200 bg-white px-6 py-4 text-sm font-medium text-ink-secondary">
          Verifying session...
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requireProvider && !isProvider) {
    return <Navigate to="/dashboard/profile" replace />;
  }

  return children;
}