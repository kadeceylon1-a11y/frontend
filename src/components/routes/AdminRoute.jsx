import { Navigate, useLocation, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { getAdminLoginPath, getPublicMarketplaceUrl } from '../../utils/portalHost.js';
import { Loader2, ShieldAlert } from 'lucide-react';

export default function AdminRoute({ children }) {
  const { isAuthenticated, isAdmin, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center space-y-3 py-16">
        <Loader2 className="w-8 h-8 text-[#6655C8] animate-spin" />
        <p className="text-xs font-semibold text-[#747287]">Verifying administrative credentials...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to={getAdminLoginPath()} state={{ from: location }} replace />;
  }

  if (!isAdmin) {
    return (
      <div className="max-w-xl mx-auto my-12 p-8 bg-white rounded-2xl border border-[#EAE9F1] shadow-xs text-center space-y-4">
        <div className="w-12 h-12 bg-rose-50 border border-rose-200 rounded-2xl flex items-center justify-center mx-auto text-[#DC2626]">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <h2 className="text-lg font-bold text-[#25233A]">Administrative Access Required</h2>
        <p className="text-xs text-[#747287] leading-relaxed">
          Your account does not have sufficient administrative privileges to access this area. If you believe this is an error, please contact the Super Admin.
        </p>
        <div className="pt-2">
          <a
            href={getPublicMarketplaceUrl('/')}
            className="inline-block px-4 py-2 bg-[#6655C8] hover:bg-[#5846B7] text-white text-xs font-semibold rounded-xl shadow-xs transition-all"
          >
            Return to Marketplace
          </a>
        </div>
      </div>
    );
  }

  return children ? children : <Outlet />;
}
