import { Navigate, useLocation, Outlet, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { getMerchantLoginPath } from '../../utils/portalHost.js';
import { Loader2, ShieldAlert } from 'lucide-react';

export default function SellerRoute({ children }) {
  const {
    isAuthenticated,
    isSuperAdmin,
    isApprovedSeller,
    sellerStatus,
    isLoading
  } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center space-y-3 py-16">
        <Loader2 className="w-8 h-8 text-[#6655C8] animate-spin" />
        <p className="text-xs font-semibold text-[#747287]">Verifying merchant verification credentials...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to={getMerchantLoginPath()} state={{ from: location }} replace />;
  }

  // Super Admins can access seller operations for administrative review
  if (isSuperAdmin) {
    return children ? children : <Outlet />;
  }

  // Suspended Seller Handler
  if (sellerStatus === 'SUSPENDED') {
    return (
      <div className="max-w-xl mx-auto my-12 p-8 bg-white rounded-2xl border border-rose-200 shadow-xs text-center space-y-4">
        <div className="w-12 h-12 bg-rose-50 border border-rose-200 rounded-2xl flex items-center justify-center mx-auto text-[#DC2626]">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <h2 className="text-lg font-bold text-[#25233A]">Store Operations Suspended</h2>
        <p className="text-xs text-[#747287] leading-relaxed">
          Your merchant store has been suspended by the Super Admin compliance team. Product listings, checkout, and weekly payout disbursements are currently paused. Historical records and customer return processing remain preserved.
        </p>
        <div className="pt-2 flex justify-center gap-3">
          <Link
            to="/seller/status"
            className="px-4 py-2 bg-[#F3F0FF] hover:bg-[#EAE9F1] text-[#6655C8] border border-[#DCD6F5] text-xs font-semibold rounded-xl transition-all"
          >
            View Compliance Status
          </Link>
          <a
            href="mailto:compliance@kadeceylon.lk"
            className="px-4 py-2 bg-[#6655C8] hover:bg-[#5846B7] text-white text-xs font-semibold rounded-xl shadow-xs transition-all"
          >
            Contact Support
          </a>
        </div>
      </div>
    );
  }

  // Enforce Super Admin Approval: Unapproved sellers cannot access operational seller tools
  if (!isApprovedSeller) {
    if (sellerStatus === 'NOT_STARTED' || !sellerStatus) {
      return <Navigate to="/seller/onboarding" replace />;
    }
    // Pending review, Under review, Additional info required, or Rejected
    return <Navigate to="/seller/status" replace />;
  }

  return children ? children : <Outlet />;
}
