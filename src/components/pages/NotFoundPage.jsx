import { Link } from 'react-router-dom';
import KadeCeylonLogo from '../brand/KadeCeylonLogo.jsx';
import useDocumentTitle from '../../utils/useDocumentTitle.js';
import { Home, ShoppingBag, Search } from 'lucide-react';

export default function NotFoundPage() {
  useDocumentTitle('Page Not Found • Kade Ceylon');

  return (
    <div className="py-10 sm:py-16 flex items-center">
      <div className="w-full">
        <div className="max-w-lg mx-auto bg-white rounded-3xl border border-[#EAE9F1] p-8 sm:p-10 text-center shadow-xs space-y-6">
          <KadeCeylonLogo variant="badge" size="md" className="mx-auto" />

          <div className="space-y-2">
            <span className="inline-block px-3 py-1 rounded-full bg-[#F3F0FF] border border-[#DCD6F5] text-xs font-extrabold text-[#6655C8] tabular-nums">
              ERROR 404
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#25233A] tracking-tight">
              We Couldn&apos;t Find That Page
            </h1>
            <p className="text-xs sm:text-sm text-[#747287] leading-relaxed">
              The listing or storefront link may have moved or is no longer active. Explore our current categories across Sri Lanka.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/"
              className="px-5 py-2.5 rounded-xl bg-[#6655C8] hover:bg-[#5846B7] text-white text-xs font-extrabold inline-flex items-center gap-2 transition-colors"
            >
              <Home className="w-4 h-4" />
              Back to Home
            </Link>
            <Link
              to="/products"
              className="px-5 py-2.5 rounded-xl bg-[#F8F8FC] hover:bg-[#F3F0FF] border border-[#EAE9F1] text-xs font-extrabold text-[#25233A] inline-flex items-center gap-2 transition-colors"
            >
              <ShoppingBag className="w-4 h-4 text-[#6655C8]" />
              Explore Catalogue
            </Link>
            <Link
              to="/cart"
              className="px-5 py-2.5 rounded-xl bg-[#F8F8FC] hover:bg-[#F3F0FF] border border-[#EAE9F1] text-xs font-extrabold text-[#25233A] inline-flex items-center gap-2 transition-colors"
            >
              <Search className="w-4 h-4 text-[#6655C8]" />
              Shopping Bag
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
