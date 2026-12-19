import { Link } from 'react-router-dom';
import KadeCeylonLogo from '../brand/KadeCeylonLogo.jsx';
import { HERO_LOCAL_IMAGES, CATEGORY_LOCAL_IMAGES } from '../../utils/marketplaceAssets.js';
import { ShieldCheck, Truck, Award, ArrowLeft } from 'lucide-react';

export default function AuthSplitLayout({
  title,
  subtitle,
  children,
  badgeText = 'Sri Lanka Multi-Vendor Marketplace'
}) {
  return (
    <div className="py-4 sm:py-8">
      <div className="w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden border border-[#EAE9F1] bg-white shadow-sm">
          {/* Left Obsidian Brand Panel */}
          <aside className="lg:col-span-5 bg-[#141028] text-white p-7 sm:p-10 flex flex-col justify-between gap-8">
            <div className="space-y-6">
              <div className="flex items-center justify-between gap-3">
                <Link to="/" aria-label="Kade Ceylon Home" className="inline-block">
                  <KadeCeylonLogo variant="transparent" size="md" />
                </Link>
                <Link
                  to="/"
                  className="text-[11px] font-bold text-[#DCD6F5] hover:text-white inline-flex items-center gap-1 transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Storefront
                </Link>
              </div>

              <div className="space-y-2.5">
                <span className="inline-block px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[10px] font-bold uppercase tracking-wider text-[#DCD6F5]">
                  {badgeText}
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-white leading-tight tracking-tight">
                  Curated Island Commerce Built on Trust
                </h2>
                <p className="text-xs sm:text-sm text-white/75 leading-relaxed">
                  Shop Ceylon Oud fragrances, luxury chronographs, collector figures, footwear, and artisan lifestyle treasures from verified merchants.
                </p>
              </div>

              {/* Clean Local Product Showcase Grid */}
              <div className="grid grid-cols-3 gap-2.5 pt-2">
                <div className="aspect-square rounded-2xl overflow-hidden border border-white/15 bg-white/5">
                  <img
                    src={HERO_LOCAL_IMAGES.perfumeShowcase}
                    alt="Ceylon perfumes showcase"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="aspect-square rounded-2xl overflow-hidden border border-white/15 bg-white/5">
                  <img
                    src={HERO_LOCAL_IMAGES.watchShowcase}
                    alt="Luxury timepieces showcase"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="aspect-square rounded-2xl overflow-hidden border border-white/15 bg-white/5">
                  <img
                    src={CATEGORY_LOCAL_IMAGES.shoes}
                    alt="Handcrafted footwear showcase"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>

            {/* Bottom Marketplace Guarantees */}
            <div className="space-y-2.5 pt-5 border-t border-white/15 text-xs">
              <div className="flex items-center gap-2.5 text-white/90">
                <ShieldCheck className="w-4 h-4 text-[#DCD6F5] shrink-0" />
                <span>Escrow-protected payments &amp; 7-day buyer return coverage</span>
              </div>
              <div className="flex items-center gap-2.5 text-white/90">
                <Truck className="w-4 h-4 text-[#DCD6F5] shrink-0" />
                <span>Tracked courier delivery across all 25 Sri Lankan districts</span>
              </div>
              <div className="flex items-center gap-2.5 text-white/90">
                <Award className="w-4 h-4 text-[#DCD6F5] shrink-0" />
                <span>KYC-verified independent merchants &amp; transparent pricing in LKR</span>
              </div>
            </div>
          </aside>

          {/* Right Form Panel */}
          <div className="lg:col-span-7 p-6 sm:p-10 lg:p-12 flex items-center justify-center bg-white">
            <div className="w-full max-w-md space-y-6">
              <div className="space-y-1.5">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-[#25233A] tracking-tight">
                  {title}
                </h1>
                {subtitle && <p className="text-xs sm:text-sm text-[#747287]">{subtitle}</p>}
              </div>

              {children}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
