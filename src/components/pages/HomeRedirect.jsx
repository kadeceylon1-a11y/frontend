import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { Loader2 } from 'lucide-react';

export default function HomeRedirect() {
  const { isAuthenticated, isAdmin, isApprovedSeller, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center space-y-3 py-16">
        <Loader2 className="w-8 h-8 text-[#6655C8] animate-spin" />
        <p className="text-xs font-semibold text-[#747287]">Loading Kade Ceylon...</p>
      </div>
    );
  }

  if (isAuthenticated) {
    if (isAdmin) {
      return <Navigate to="/admin/seller-applications" replace />;
    }
    if (isApprovedSeller) {
      return <Navigate to="/seller/dashboard" replace />;
    }
  }

  return <Navigate to="/customer/returns" replace />;
}
