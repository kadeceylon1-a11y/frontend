import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import productService from '../../services/productService.js';
import ProductCard from '../product/ProductCard.jsx';
import useDocumentTitle from '../../utils/useDocumentTitle.js';
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Truck,
  RefreshCw,
  CreditCard,
  Store,
  ChevronRight,
  Percent,
  Clock,
  Loader2
} from 'lucide-react';

const CATEGORY_CARDS = [
  {
    name: 'Perfumes',
    slug: 'perfumes',
    tagline: 'Ceylon Oud & Luxury Scents',
    image: 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=600'
  },
  {
    name: 'Watches',
    slug: 'watches',
    tagline: 'Horology & Timepieces',
    image: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=600'
  },
  {
    name: 'Action Figures',
    slug: 'action-figures',
    tagline: 'Anime, Scale Figures & Statues',
    image: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=600'
  },
  {
    name: 'Shoes',
    slug: 'shoes',
    tagline: 'Handcrafted Footwear & Sneakers',
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600'
  },
  {
    name: 'Collectibles',
    slug: 'collectibles',
    tagline: 'Island Heritage & Curios',
    image: 'https://images.unsplash.com/photo-1569388330292-79cc1ec67270?w=600'
  },
  {
    name: 'Lifestyle Products',
    slug: 'lifestyle-products',
    tagline: 'Wellness, Tea & Home',
    image: 'https://images.unsplash.com/photo-1544816155-12df9643f363?w=600'
  }
];

export default function HomePage() {
  useDocumentTitle('Kade Ceylon • Sri Lanka Multi-Vendor Marketplace', 'Discover curated perfumes, watches, collectibles, and lifestyle products from verified Sri Lankan sellers.');

  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    async function loadHomeProducts() {
      setIsLoading(true);
      try {
        const [featuredRes, newRes] = await Promise.all([
          productService.listProducts({ isFeatured: 'true', limit: 8 }),
          productService.listProducts({ limit: 8, sort: '-createdAt' })
        ]);

        if (isMounted) {
          const featuredList = Array.isArray(featuredRes)
            ? featuredRes
            : featuredRes?.products || [];
          const newList = Array.isArray(newRes)
            ? newRes
            : newRes?.products || [];

          setFeaturedProducts(featuredList);
          // If no separate new arrivals, fall back to whatever list was returned
          setNewArrivals(newList.length > 0 ? newList : featuredList);
        }
      } catch (err) {
        console.error('Failed to load homepage products:', err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadHomeProducts();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="space-y-12 pb-12">
      {/* 1. Hero Banner */}
      <section className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#F3F0FF] via-white to-[#F8F8FC] border border-[#DCD6F5] shadow-xs">
        <div className="absolute top-0 right-0 -mt-12 -mr-12 w-96 h-96 rounded-full bg-[#6655C8]/10 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -mb-12 -ml-12 w-80 h-80 rounded-full bg-[#6655C8]/5 blur-2xl pointer-events-none" />

        <div className="relative px-6 py-12 sm:px-12 sm:py-16 lg:py-20 max-w-4xl">
          <div className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-full bg-white border border-[#DCD6F5] shadow-xs text-xs font-bold text-[#6655C8] mb-6">
            <Sparkles className="w-4 h-4 text-[#6655C8]" />
            <span>Sri Lanka's Premier Multi-Vendor Marketplace</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-[#25233A] tracking-tight leading-[1.15] mb-6">
            Curated Creations & <br />
            <span className="text-[#6655C8]">Island Treasures.</span>
          </h1>

          <p className="text-sm sm:text-base text-[#747287] max-w-2xl leading-relaxed mb-8">
            Explore authentic Ceylon oud & luxury perfumes, certified automatic timepieces, collector-grade scale figures, handcrafted footwear, and wellness goods from verified independent merchants.
          </p>

          <div className="flex flex-wrap items-center gap-4">
            <Link
              to="/products"
              className="px-6 py-3.5 bg-[#6655C8] hover:bg-[#5846B7] text-white text-sm font-bold rounded-2xl shadow-md hover:shadow-lg transition-all flex items-center space-x-2"
            >
              <span>Explore Marketplace</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              to="/seller/onboarding"
              className="px-6 py-3.5 bg-white hover:bg-[#F3F0FF] text-[#6655C8] border border-[#DCD6F5] text-sm font-bold rounded-2xl transition-all flex items-center space-x-2"
            >
              <Store className="w-4 h-4" />
              <span>Become a Verified Seller</span>
            </Link>
          </div>

          {/* Quick Value Points */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-12 pt-8 border-t border-[#DCD6F5]/60 text-xs font-semibold text-[#25233A]">
            <div className="flex items-center space-x-2">
              <ShieldCheck className="w-4 h-4 text-[#6655C8]" />
              <span>100% Genuine Items</span>
            </div>
            <div className="flex items-center space-x-2">
              <Truck className="w-4 h-4 text-[#6655C8]" />
              <span>Islandwide Delivery</span>
            </div>
            <div className="flex items-center space-x-2">
              <RefreshCw className="w-4 h-4 text-[#6655C8]" />
              <span>7-Day Return Policy</span>
            </div>
            <div className="flex items-center space-x-2">
              <CreditCard className="w-4 h-4 text-[#6655C8]" />
              <span>Secure IPG Payment</span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Promotional Coupon Banner */}
      <section className="bg-gradient-to-r from-[#6655C8] to-[#5846B7] text-white rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center space-x-4">
          <div className="w-12 h-12 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
            <Percent className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs font-bold uppercase tracking-wider bg-white/20 px-2.5 py-0.5 rounded-full">
                Special Offer
              </span>
              <span className="text-xs text-white/80">Valid on All Categories</span>
            </div>
            <h3 className="text-lg sm:text-xl font-bold mt-1">
              Save 10% on your next order with code <span className="underline decoration-white/40">KADE10</span>
            </h3>
            <p className="text-xs text-white/80 mt-0.5">
              Or use <span className="font-bold">CEYLONWELCOME</span> for LKR 500 flat discount on orders over LKR 3,000.
            </p>
          </div>
        </div>

        <Link
          to="/products"
          className="px-5 py-2.5 bg-white text-[#6655C8] hover:bg-[#F3F0FF] text-xs font-bold rounded-xl shrink-0 transition-colors shadow-xs"
        >
          Shop With Discount
        </Link>
      </section>

      {/* 3. Browse by Category */}
      <section className="space-y-6">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#25233A] tracking-tight">
              Featured Categories
            </h2>
            <p className="text-xs text-[#747287] mt-1">
              Curated department collections from verified Sri Lankan merchants
            </p>
          </div>
          <Link
            to="/products"
            className="text-xs font-bold text-[#6655C8] hover:text-[#5846B7] flex items-center space-x-1"
          >
            <span>All Categories</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {CATEGORY_CARDS.map((cat) => (
            <Link
              key={cat.slug}
              to={`/products?category=${cat.slug}`}
              className="group relative rounded-2xl overflow-hidden bg-white border border-[#EAE9F1] hover:border-[#DCD6F5] hover:shadow-md transition-all flex flex-col"
            >
              <div className="aspect-square w-full overflow-hidden bg-[#F8F8FC]">
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  loading="lazy"
                />
              </div>
              <div className="p-3 text-center bg-white flex-1 flex flex-col justify-center">
                <h3 className="text-xs font-bold text-[#25233A] group-hover:text-[#6655C8] transition-colors truncate">
                  {cat.name}
                </h3>
                <p className="text-[10px] text-[#747287] truncate mt-0.5">
                  {cat.tagline}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. Featured Products Collection */}
      <section className="space-y-6">
        <div className="flex items-end justify-between">
          <div>
            <div className="inline-flex items-center space-x-1.5 text-xs font-bold text-[#6655C8] uppercase tracking-wider mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Curated Selection</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#25233A] tracking-tight">
              Featured In Marketplace
            </h2>
          </div>
          <Link
            to="/products?isFeatured=true"
            className="text-xs font-bold text-[#6655C8] hover:text-[#5846B7] flex items-center space-x-1"
          >
            <span>View All Featured</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {isLoading ? (
          <div className="h-64 flex flex-col items-center justify-center space-y-2 bg-white rounded-3xl border border-[#EAE9F1]">
            <Loader2 className="w-6 h-6 text-[#6655C8] animate-spin" />
            <p className="text-xs text-[#747287]">Loading verified products...</p>
          </div>
        ) : featuredProducts.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-3xl border border-[#EAE9F1]">
            <p className="text-xs text-[#747287]">No featured products available at this time.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {featuredProducts.slice(0, 8).map((product) => (
              <ProductCard key={product._id || product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* 5. Marketplace Trust & Guarantee Pillars */}
      <section className="bg-white rounded-3xl border border-[#EAE9F1] p-8 shadow-xs">
        <div className="text-center max-w-xl mx-auto mb-8">
          <h2 className="text-lg sm:text-xl font-bold text-[#25233A]">
            Why Buy on Kade Ceylon?
          </h2>
          <p className="text-xs text-[#747287] mt-1">
            Built with robust multi-vendor buyer protection and islandwide logistics.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="p-4 rounded-2xl bg-[#F8F8FC] border border-[#EAE9F1] space-y-2">
            <div className="w-10 h-10 rounded-xl bg-[#F3F0FF] border border-[#DCD6F5] flex items-center justify-center text-[#6655C8]">
              <ShieldCheck className="w-5 h-5 text-[#6655C8]" />
            </div>
            <h3 className="text-xs font-bold text-[#25233A]">Verified Merchants</h3>
            <p className="text-[11px] text-[#747287] leading-relaxed">
              Every seller undergoes 5-step KYC verification with BRN, tax ID, and banking approval.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[#F8F8FC] border border-[#EAE9F1] space-y-2">
            <div className="w-10 h-10 rounded-xl bg-[#F3F0FF] border border-[#DCD6F5] flex items-center justify-center text-[#6655C8]">
              <RefreshCw className="w-5 h-5 text-[#6655C8]" />
            </div>
            <h3 className="text-xs font-bold text-[#25233A]">7-Day Return Guarantee</h3>
            <p className="text-[11px] text-[#747287] leading-relaxed">
              Full return and refund lifecycle with physical hub inspection before payout releases.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[#F8F8FC] border border-[#EAE9F1] space-y-2">
            <div className="w-10 h-10 rounded-xl bg-[#F3F0FF] border border-[#DCD6F5] flex items-center justify-center text-[#6655C8]">
              <Truck className="w-5 h-5 text-[#6655C8]" />
            </div>
            <h3 className="text-xs font-bold text-[#25233A]">9 Provinces Covered</h3>
            <p className="text-[11px] text-[#747287] leading-relaxed">
              Tracked shipping across all 25 Sri Lankan districts via certified courier logistics.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[#F8F8FC] border border-[#EAE9F1] space-y-2">
            <div className="w-10 h-10 rounded-xl bg-[#F3F0FF] border border-[#DCD6F5] flex items-center justify-center text-[#6655C8]">
              <CreditCard className="w-5 h-5 text-[#6655C8]" />
            </div>
            <h3 className="text-xs font-bold text-[#25233A]">Transparent LKR Pricing</h3>
            <p className="text-[11px] text-[#747287] leading-relaxed">
              Clear Sri Lankan Rupee pricing with zero surprise currency conversion fees.
            </p>
          </div>
        </div>
      </section>

      {/* 6. New Arrivals Section */}
      <section className="space-y-6">
        <div className="flex items-end justify-between">
          <div>
            <div className="inline-flex items-center space-x-1.5 text-xs font-bold text-[#6655C8] uppercase tracking-wider mb-1">
              <Clock className="w-3.5 h-3.5" />
              <span>Just Added</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#25233A] tracking-tight">
              New Arrivals Across Sri Lanka
            </h2>
          </div>
          <Link
            to="/products?sort=-createdAt"
            className="text-xs font-bold text-[#6655C8] hover:text-[#5846B7] flex items-center space-x-1"
          >
            <span>View All New</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {isLoading ? (
          <div className="h-64 flex flex-col items-center justify-center space-y-2 bg-white rounded-3xl border border-[#EAE9F1]">
            <Loader2 className="w-6 h-6 text-[#6655C8] animate-spin" />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {newArrivals.slice(0, 8).map((product) => (
              <ProductCard key={product._id || product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* 7. Seller Registration CTA Banner */}
      <section className="bg-gradient-to-r from-[#F3F0FF] to-white rounded-3xl border border-[#DCD6F5] p-8 sm:p-12 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <span className="text-xs font-bold text-[#6655C8] uppercase tracking-wider">
            Partner With Us
          </span>
          <h2 className="text-2xl font-extrabold text-[#25233A] tracking-tight">
            Are you a Sri Lankan brand, craftsman, or merchant?
          </h2>
          <p className="text-xs text-[#747287] leading-relaxed">
            Reach thousands of discerning customers islandwide. Enjoy automated weekly payouts, simplified return handling, and verified storefront branding.
          </p>
        </div>

        <Link
          to="/seller/onboarding"
          className="px-6 py-3.5 bg-[#6655C8] hover:bg-[#5846B7] text-white text-xs font-bold rounded-2xl shadow-sm transition-all shrink-0 flex items-center space-x-2"
        >
          <span>Apply to Sell</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </section>
    </div>
  );
}
