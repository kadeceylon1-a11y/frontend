import { Link } from 'react-router-dom';
import { Store, ArrowLeft } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center py-16 px-4">
      <div className="max-w-md w-full bg-white p-8 rounded-2xl shadow-xs border border-[#EAE9F1] text-center space-y-5">
        <div className="w-12 h-12 bg-[#F3F0FF] border border-[#DCD6F5] rounded-2xl flex items-center justify-center mx-auto text-[#6655C8]">
          <Store className="w-6 h-6" />
        </div>
        <div className="space-y-1">
          <span className="text-3xl font-extrabold text-[#6655C8]">404</span>
          <h2 className="text-lg font-bold text-[#25233A]">Page Not Found</h2>
          <p className="text-xs text-[#747287]">
            The page you requested could not be found or has been moved to another route.
          </p>
        </div>
        <div className="pt-2">
          <Link
            to="/"
            className="inline-flex items-center space-x-1.5 px-4 py-2 bg-[#6655C8] hover:bg-[#5846B7] text-white text-xs font-semibold rounded-xl shadow-xs transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Marketplace</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
