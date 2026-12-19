import { Navigate, useLocation, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { Loader2 } from 'lucide-react';

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center space-y-3 py-16">
        <Loader2 className="w-8 h-8 text-[#6655C8] animate-spin" />
        <p className="text-xs font-semibold text-[#747287]">Verifying session...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    const targetPath = `${location.pathname}${location.search || ''}`;
    return (
      <Navigate
        to={`/login?redirect=${encodeURIComponent(targetPath)}`}
        state={{ from: location }}
        replace
      />
    );
  }

  return children ? children : <Outlet />;
}
