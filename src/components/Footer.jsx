import { Link } from 'react-router-dom';
import { useMarketplace } from '../context/MarketplaceContext.jsx';
import KadeCeylonLogo from './brand/KadeCeylonLogo.jsx';
import { getMerchantPortalUrl } from '../utils/portalHost.js';
import {
  ShieldCheck,
  Truck,
  RefreshCw,
  CreditCard,
  MapPin,
  Mail,
  Phone,
  Globe
} from 'lucide-react';

export default function Footer() {
  const { categories, destination } = useMarketplace();

  const departmentLinks =
    categories && categories.length > 0
      ? categories.slice(0, 6)
      : [
          { name: 'Perfumes', slug: 'perfumes' },
          { name: 'Watches', slug: 'watches' },
          { name: 'Action Figures', slug: 'action-figures' },
          { name: 'Shoes', slug: 'shoes' },
          { name: 'Collectibles', slug: 'collectibles' },
          { name: 'Lifestyle Products', slug: 'lifestyle-products' }
        ];

  return (
    <footer className="bg-[#141028] text-white border-t border-[#2E2559] mt-auto">
      {/* Top Marketplace Guarantees Bar */}
      <div className="bg-[#1B1636] border-b border-white/10">
        <div className="kc-container py-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center text-[#DCD6F5] shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="font-extrabold text-white">Verified Seller Protection</p>
              <p className="text-[11px] text-white/70">Escrow safety on every LKR checkout</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center text-[#FDE68A] shrink-0">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <p className="font-extrabold text-white">Islandwide Express Courier</p>
              <p className="text-[11px] text-white/70">Serving all 9 provinces &amp; 25 districts</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center text-[#FBCFE8] shrink-0">
              <RefreshCw className="w-5 h-5" />
            </div>
            <div>
              <p className="font-extrabold text-white">7-Day Assisted Returns</p>
              <p className="text-[11px] text-white/70">Step-by-step refund milestone tracking</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center text-emerald-300 shrink-0">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <p className="font-extrabold text-white">Flexible Local Payments</p>
              <p className="text-[11px] text-white/70">Visa, Mastercard, Amex, LankaQR &amp; CEFTS</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Directory Columns */}
      <div className="kc-container py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10">
        {/* Brand Column (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          <Link to="/" aria-label="Kade Ceylon Home" className="inline-block">
            <KadeCeylonLogo variant="transparent" size="md" />
          </Link>
          <p className="text-xs text-white/75 leading-relaxed max-w-sm">
            Kade Ceylon is Sri Lanka&apos;s multi-merchant lifestyle and collector marketplace connecting verified local boutiques with shoppers nationwide.
          </p>

          <div className="space-y-2 text-xs text-white/80">
            <div className="flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-[#DCD6F5] shrink-0" />
              <span>
                Active Region: <strong>{destination.district}, Sri Lanka</strong> (LKR)
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Mail className="w-3.5 h-3.5 text-[#DCD6F5] shrink-0" />
              <span>support@kadeceylon.lk</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="w-3.5 h-3.5 text-[#DCD6F5] shrink-0" />
              <span>+94 11 268 4500</span>
            </div>
          </div>
        </div>

        {/* Departments (2 cols) */}
        <div className="lg:col-span-2 space-y-3">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#DCD6F5]">
            Departments
          </h3>
          <ul className="space-y-2 text-xs text-white/75">
            {departmentLinks.map((cat) => (
              <li key={cat.slug || cat.name}>
                <Link
                  to={`/products?category=${encodeURIComponent(cat.slug)}`}
                  className="hover:text-white transition-colors"
                >
                  {cat.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Customer Care (2 cols) */}
        <div className="lg:col-span-2 space-y-3">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#DCD6F5]">
            Customer Care
          </h3>
          <ul className="space-y-2 text-xs text-white/75">
            <li>
              <Link to="/account" className="hover:text-white transition-colors">
                My Account Dashboard
              </Link>
            </li>
            <li>
              <Link to="/account/orders" className="hover:text-white transition-colors">
                Orders &amp; Tracking
              </Link>
            </li>
            <li>
              <Link to="/customer/returns" className="hover:text-white transition-colors">
                Returns &amp; Refunds Portal
              </Link>
            </li>
            <li>
              <Link to="/account/wishlist" className="hover:text-white transition-colors">
                Saved Wishlist
              </Link>
            </li>
            <li>
              <Link to="/forgot-password" className="hover:text-white transition-colors">
                Password Recovery
              </Link>
            </li>
          </ul>
        </div>

        {/* Marketplace Portals (2 cols) */}
        <div className="lg:col-span-2 space-y-3">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#DCD6F5]">
            Marketplace
          </h3>
          <ul className="space-y-2 text-xs text-white/75">
            <li>
              <Link to="/products?isFeatured=true" className="hover:text-white transition-colors">
                Flash Deals &amp; Promos
              </Link>
            </li>
            <li>
              <Link to="/seller/onboarding" className="hover:text-white transition-colors">
                Sell on Kade Ceylon
              </Link>
            </li>
            <li>
              <Link to="/seller/status" className="hover:text-white transition-colors">
                Merchant Verification Status
              </Link>
            </li>
            <li>
              {getMerchantPortalUrl('/merchant/login').startsWith('http') ? (
                <a
                  href={getMerchantPortalUrl('/merchant/login')}
                  className="hover:text-white transition-colors"
                >
                  Merchant Seller Portal
                </a>
              ) : (
                <Link to="/merchant/login" className="hover:text-white transition-colors">
                  Merchant Seller Portal
                </Link>
              )}
            </li>
            <li>
              <Link to="/cart" className="hover:text-white transition-colors">
                Shopping Bag
              </Link>
            </li>
            <li>
              <Link to="/checkout" className="hover:text-white transition-colors">
                Express Checkout
              </Link>
            </li>
          </ul>
        </div>

        {/* Payments & Region (2 cols) */}
        <div className="lg:col-span-2 space-y-3">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#DCD6F5]">
            Payment &amp; Coverage
          </h3>
          <div className="flex flex-wrap gap-1.5 text-[10px] font-bold">
            {['VISA', 'Mastercard', 'AMEX', 'LankaQR', 'CEFTS'].map((pay) => (
              <span
                key={pay}
                className="px-2.5 py-1 rounded-lg bg-white/10 border border-white/15 text-white/90"
              >
                {pay}
              </span>
            ))}
          </div>
          <div className="rounded-xl bg-white/5 border border-white/10 p-3 text-[11px] text-white/75 space-y-1">
            <div className="flex items-center gap-1.5 font-bold text-white">
              <Globe className="w-3.5 h-3.5 text-[#DCD6F5]" />
              <span>Sri Lanka (LKR)</span>
            </div>
            <p>Colombo priority courier + Islandwide standard express.</p>
          </div>
        </div>
      </div>

      {/* Bottom Legal Bar */}
      <div className="border-t border-white/10">
        <div className="kc-container py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-white/65">
          <p>© {new Date().getFullYear()} Kade Ceylon Marketplace. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-4">
            <Link to="/products" className="hover:text-white transition-colors">
              Catalogue
            </Link>
            <Link to="/customer/returns" className="hover:text-white transition-colors">
              Buyer Protection
            </Link>
            <Link to="/seller/onboarding" className="hover:text-white transition-colors">
              Merchant Terms
            </Link>
            <span className="text-white/85 font-semibold">
              Developed by Seylora IT Solutions
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
