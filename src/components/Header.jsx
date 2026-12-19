import { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useWishlist } from '../context/WishlistContext.jsx';
import { useMarketplace } from '../context/MarketplaceContext.jsx';
import productService from '../services/productService.js';
import { formatLKR } from '../utils/formatters.js';
import { getProductImage, PRODUCT_FALLBACK_IMAGE } from '../utils/marketplaceAssets.js';
import KadeCeylonLogo from './brand/KadeCeylonLogo.jsx';
import CartDrawer from './cart/CartDrawer.jsx';
import DeliveryCurrencyPopover from './header/DeliveryCurrencyPopover.jsx';
import CategoryMegaMenu from './header/CategoryMegaMenu.jsx';
import MobileNavDrawer from './header/MobileNavDrawer.jsx';
import {
  Store,
  ShieldCheck,
  RefreshCw,
  FileCheck2,
  Building2,
  ShoppingCart,
  Heart,
  Search,
  User,
  LogOut,
  ChevronDown,
  Clock,
  CheckCircle2,
  ShieldAlert,
  Menu,
  X,
  Package,
  Layers,
  LayoutDashboard,
  Tag,
  Landmark,
  Flame,
  Star,
  Copy,
  Check,
  TrendingUp,
  History,
  Percent
} from 'lucide-react';

const POPULAR_SEARCHES = [
  'Ceylon Oud',
  'Automatic Watch',
  'Action Figures',
  'Oxford Shoes',
  'White Tea',
  'Silver Coin'
];

function HeaderSearchBar({
  initialQuery,
  initialCategory,
  categories,
  recentSearches,
  onAddSearch,
  onRemoveSearch,
  onClearSearches,
  mobile = false
}) {
  const navigate = useNavigate();
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const [isFocused, setIsFocused] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const wrapperRef = useRef(null);

  useEffect(() => {
    if (!isFocused) return;
    function handleOutside(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setIsFocused(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [isFocused]);

  // Debounced live product autocomplete
  useEffect(() => {
    const trimmed = query.trim();
    if (!isFocused || trimmed.length < 2) {
      return;
    }

    let isActive = true;
    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const params = { search: trimmed, limit: 5 };
        if (category) params.category = category;
        const res = await productService.listProducts(params);
        if (!isActive) return;
        const list = Array.isArray(res) ? res : res?.products || [];
        setSuggestions(list);
      } catch {
        if (isActive) setSuggestions([]);
      } finally {
        if (isActive) setIsSearching(false);
      }
    }, 220);

    return () => {
      isActive = false;
      clearTimeout(timer);
    };
  }, [query, category, isFocused]);

  const executeSearch = (searchTerm, catSlug = category) => {
    const params = new URLSearchParams();
    const cleaned = (searchTerm || '').trim();
    if (cleaned) {
      params.set('search', cleaned);
      onAddSearch(cleaned);
    }
    if (catSlug) params.set('category', catSlug);
    setIsFocused(false);
    navigate(`/products${params.toString() ? `?${params.toString()}` : ''}`);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    executeSearch(query, category);
  };

  const inputId = mobile ? 'kc-mobile-search' : 'kc-desktop-search';
  const catId = mobile ? 'kc-mobile-search-cat' : 'kc-desktop-search-cat';
  const showDropdown = isFocused;
  const hasTypedQuery = query.trim().length >= 2;

  return (
    <div className="relative w-full" ref={wrapperRef}>
      <form
        onSubmit={handleSubmit}
        role="search"
        className={`flex items-center bg-white border-2 border-[#6655C8] rounded-full transition-shadow focus-within:ring-4 focus-within:ring-[#6655C8]/15 ${
          mobile ? 'h-10 pl-3 pr-1' : 'h-11 pl-1 pr-1 shadow-xs'
        }`}
      >
        {!mobile && (
          <div className="relative shrink-0 border-r border-[#EAE9F1] pr-1">
            <label htmlFor={catId} className="sr-only">
              Search category
            </label>
            <select
              id={catId}
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="h-9 pl-3.5 pr-7 bg-transparent text-xs font-semibold text-[#25233A] rounded-l-full focus:outline-none cursor-pointer appearance-none max-w-[140px] truncate"
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c._id || c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-[#747287] absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        )}

        <div className="relative flex-1 min-w-0 flex items-center">
          <label htmlFor={inputId} className="sr-only">
            Search products on Kade Ceylon
          </label>
          <input
            id={inputId}
            type="search"
            value={query}
            onFocus={() => setIsFocused(true)}
            onChange={(e) => {
              const nextVal = e.target.value;
              setQuery(nextVal);
              if (nextVal.trim().length < 2) {
                setSuggestions([]);
              }
            }}
            placeholder={
              mobile
                ? 'Search perfumes, watches, shoes...'
                : 'Search perfumes, watches, figures, shoes, tea...'
            }
            className="w-full h-full px-3.5 py-1.5 bg-transparent text-xs text-[#25233A] placeholder-[#747287] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSuggestions([]);
              }}
              aria-label="Clear search query"
              className="p-1 text-[#747287] hover:text-[#25233A] shrink-0 mr-1"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <button
          type="submit"
          aria-label="Search"
          className={`${
            mobile ? 'h-8 px-3.5' : 'h-9 px-5'
          } bg-[#6655C8] hover:bg-[#5846B7] text-white rounded-full flex items-center justify-center gap-1.5 text-xs font-bold shrink-0 shadow-xs`}
        >
          <Search className="w-4 h-4" />
          {!mobile && <span className="hidden lg:inline">Search</span>}
        </button>
      </form>

      {/* Search Suggestions & Recent Searches Popover */}
      {showDropdown && (
        <div className="kc-popover-panel absolute left-0 right-0 mt-2 bg-white rounded-2xl border border-[#EAE9F1] shadow-2xl p-4 z-50 animate-fade-in text-xs space-y-4">
          {hasTypedQuery ? (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-[11px] font-bold text-[#747287]">
                <span>{isSearching ? 'Searching marketplace...' : 'Matching Products'}</span>
                <button
                  type="button"
                  onClick={() => executeSearch(query, category)}
                  className="text-[#6655C8] hover:underline font-bold"
                >
                  View all results →
                </button>
              </div>

              {suggestions.length > 0 ? (
                <ul className="divide-y divide-[#EAE9F1]">
                  {suggestions.map((item) => {
                    const img = getProductImage(item);
                    const price = item.discountPrice ?? item.sellingPrice ?? 0;
                    return (
                      <li key={item._id || item.id}>
                        <Link
                          to={`/product/${item.slug || item._id}`}
                          onClick={() => {
                            onAddSearch(query);
                            setIsFocused(false);
                          }}
                          className="flex items-center justify-between gap-3 py-2 px-2 rounded-xl hover:bg-[#F3F0FF]/70 transition-colors"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <img
                              src={img}
                              alt=""
                              onError={(e) => {
                                e.currentTarget.src = PRODUCT_FALLBACK_IMAGE;
                              }}
                              className="w-10 h-10 rounded-lg object-cover border border-[#EAE9F1] shrink-0"
                            />
                            <div className="min-w-0">
                              <p className="font-semibold text-[#25233A] truncate">{item.name}</p>
                              <p className="text-[10px] text-[#747287] truncate">
                                {item.category?.name || 'Marketplace'} • {item.seller?.storeName || 'Verified Seller'}
                              </p>
                            </div>
                          </div>
                          <span className="font-extrabold text-[#6655C8] tabular-nums shrink-0">
                            {formatLKR(price)}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                !isSearching && (
                  <button
                    type="button"
                    onClick={() => executeSearch(query, category)}
                    className="w-full py-3 px-4 rounded-xl bg-[#F8F8FC] hover:bg-[#F3F0FF] text-left flex items-center justify-between text-[#25233A] font-semibold"
                  >
                    <span>Search catalogue for &ldquo;{query.trim()}&rdquo;</span>
                    <Search className="w-4 h-4 text-[#6655C8]" />
                  </button>
                )
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {recentSearches.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-bold text-[#747287]">
                    <span className="flex items-center gap-1.5">
                      <History className="w-3.5 h-3.5 text-[#6655C8]" />
                      <span>Recent Searches</span>
                    </span>
                    <button
                      type="button"
                      onClick={onClearSearches}
                      className="text-[11px] text-[#747287] hover:text-[#DC2626] font-semibold"
                    >
                      Clear
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {recentSearches.map((term) => (
                      <div
                        key={term}
                        className="inline-flex items-center rounded-full bg-[#F8F8FC] border border-[#EAE9F1] hover:border-[#DCD6F5]"
                      >
                        <button
                          type="button"
                          onClick={() => executeSearch(term, '')}
                          className="pl-3 pr-1.5 py-1 text-[11px] font-semibold text-[#25233A] hover:text-[#6655C8]"
                        >
                          {term}
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemoveSearch(term)}
                          aria-label={`Remove ${term} from recent searches`}
                          className="pr-2 pl-0.5 py-1 text-[#747287] hover:text-[#DC2626]"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#747287]">
                  <TrendingUp className="w-3.5 h-3.5 text-[#6655C8]" />
                  <span>Popular on Kade Ceylon</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {POPULAR_SEARCHES.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => executeSearch(tag, '')}
                      className="px-3 py-1 rounded-full bg-[#F3F0FF]/70 hover:bg-[#6655C8] text-[#6655C8] hover:text-white border border-[#DCD6F5] text-[11px] font-semibold transition-colors"
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function Header() {
  const {
    user,
    isAuthenticated,
    isSuperAdmin,
    isAdmin,
    isSeller,
    isApprovedSeller,
    sellerStatus,
    logout
  } = useAuth();

  const { itemCount, openCart } = useCart();
  const { wishlistCount } = useWishlist();
  const {
    categories,
    destination,
    activeShippingRule,
    recentSearches,
    addRecentSearch,
    removeRecentSearch,
    clearRecentSearches
  } = useMarketplace();

  const navigate = useNavigate();
  const location = useLocation();

  const [accountDropdownOpen, setAccountDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const dropdownRef = useRef(null);

  const urlParams = new URLSearchParams(location.search);
  const urlSearch = urlParams.get('search') || '';
  const urlCategory = urlParams.get('category') || '';

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setAccountDropdownOpen(false);
      }
    }
    function handleEsc(event) {
      if (event.key === 'Escape') {
        setAccountDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const handleLogout = async () => {
    setAccountDropdownOpen(false);
    await logout();
    navigate('/login');
  };

  const handleCopyCoupon = async () => {
    try {
      await navigator.clipboard.writeText('KADE10');
    } catch {
      // clipboard blocked in headless or restricted context
    }
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const getInitials = (name) => {
    if (!name) return 'KC';
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  const firstName = user?.name?.trim().split(/\s+/)[0] || 'Account';

  return (
    <>
      <header className="kc-header-shell bg-white text-[#25233A] border-b border-[#EAE9F1] sticky top-0 z-40 shadow-xs">
        {/* Row 1: Top Promotional & Marketplace Utility Strip */}
        <div className="bg-[#141028] text-white text-[11px] hidden sm:block border-b border-white/10">
          <div className="kc-container flex items-center justify-between h-8 gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#6655C8] text-white font-extrabold tracking-wide text-[10px] shrink-0">
                <Percent className="w-3 h-3" />
                <span>SEASONAL OFFER</span>
              </span>
              <span className="truncate font-medium text-white/90">
                Save 10% with code{' '}
                <button
                  type="button"
                  onClick={handleCopyCoupon}
                  className="inline-flex items-center gap-1 font-extrabold underline decoration-white/50 hover:text-[#DCD6F5] mx-0.5"
                >
                  <span>KADE10</span>
                  {copiedCode ? (
                    <Check className="w-3 h-3 text-emerald-300" />
                  ) : (
                    <Copy className="w-2.5 h-2.5 opacity-80" />
                  )}
                </button>
                {copiedCode && <span className="text-emerald-300 font-bold ml-1">Copied!</span>}
                <span className="hidden lg:inline text-white/75">
                  {' '}• Free {destination.province} delivery over{' '}
                  {formatLKR(activeShippingRule?.freeShippingThreshold ?? 1000000)}
                </span>
              </span>
            </div>

            <div className="flex items-center gap-4 shrink-0 text-white/90 font-medium">
              <Link to="/customer/returns" className="hover:text-white flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-[#DCD6F5]" />
                <span>Buyer Protection</span>
              </Link>
              <span className="text-white/30">|</span>
              <Link to="/account/orders" className="hover:text-white">
                Track Orders
              </Link>
              <span className="text-white/30">|</span>
              {isSuperAdmin || isAdmin ? (
                <Link
                  to="/admin/dashboard"
                  className="font-bold text-[#DCD6F5] hover:text-white flex items-center gap-1"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Command Centre</span>
                </Link>
              ) : isApprovedSeller ? (
                <Link
                  to="/seller/dashboard"
                  className="font-bold text-[#DCD6F5] hover:text-white flex items-center gap-1"
                >
                  <Store className="w-3.5 h-3.5" />
                  <span>Merchant Portal</span>
                </Link>
              ) : sellerStatus && sellerStatus !== 'NOT_STARTED' && sellerStatus !== 'REJECTED' ? (
                <Link
                  to="/seller/status"
                  className="font-bold text-[#DCD6F5] hover:text-white flex items-center gap-1"
                >
                  <Clock className="w-3.5 h-3.5" />
                  <span>Seller Application Status</span>
                </Link>
              ) : (
                <Link to="/seller/onboarding" className="font-bold text-[#DCD6F5] hover:text-white">
                  Sell on Kade Ceylon
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Row 2: Main AliExpress-Style Header */}
        <div className="kc-container">
          {/* Desktop & Tablet Main Row */}
          <div className="hidden md:flex items-center justify-between h-[72px] gap-4 lg:gap-6">
            {/* Brand Logo */}
            <Link to="/" className="flex items-center shrink-0 group hover:opacity-95 transition-opacity">
              <KadeCeylonLogo variant="badge" size="md" />
            </Link>

            {/* Large Prominent Search Bar */}
            <div className="flex-1 max-w-2xl min-w-0">
              <HeaderSearchBar
                key={`desktop-${location.search}`}
                initialQuery={urlSearch}
                initialCategory={urlCategory}
                categories={categories}
                recentSearches={recentSearches}
                onAddSearch={addRecentSearch}
                onRemoveSearch={removeRecentSearch}
                onClearSearches={clearRecentSearches}
              />
            </div>

            {/* Right Actions Cluster: Ship To / Currency, Account, Orders, Wishlist, Cart */}
            <div className="flex items-center gap-1.5 lg:gap-2.5 shrink-0">
              <DeliveryCurrencyPopover />

              {/* Account & Sign-in Menu */}
              <div className="relative" ref={dropdownRef}>
                {!isAuthenticated ? (
                  <button
                    type="button"
                    onClick={() => setAccountDropdownOpen((prev) => !prev)}
                    aria-expanded={accountDropdownOpen}
                    aria-haspopup="menu"
                    className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl hover:bg-[#F3F0FF]/70 border border-transparent hover:border-[#DCD6F5] text-left transition-all"
                  >
                    <div className="w-8 h-8 rounded-full bg-[#F3F0FF] border border-[#DCD6F5] flex items-center justify-center text-[#6655C8] shrink-0">
                      <User className="w-4 h-4" />
                    </div>
                    <div className="hidden lg:block leading-tight">
                      <span className="text-[10px] text-[#747287] block">Welcome</span>
                      <span className="text-xs font-bold text-[#25233A] flex items-center gap-0.5">
                        <span>Sign in / Register</span>
                        <ChevronDown className="w-3 h-3 text-[#747287]" />
                      </span>
                    </div>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setAccountDropdownOpen((prev) => !prev)}
                    aria-expanded={accountDropdownOpen}
                    aria-haspopup="menu"
                    className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl hover:bg-[#F3F0FF]/70 border border-transparent hover:border-[#DCD6F5] text-left transition-all"
                  >
                    <div className="w-8 h-8 rounded-full bg-[#6655C8] text-white font-bold text-xs flex items-center justify-center shrink-0">
                      {getInitials(user?.name)}
                    </div>
                    <div className="hidden lg:block leading-tight">
                      <span className="text-[10px] text-[#747287] block">Hi, {firstName}</span>
                      <span className="text-xs font-bold text-[#25233A] flex items-center gap-0.5">
                        <span>Account</span>
                        <ChevronDown className="w-3 h-3 text-[#747287]" />
                      </span>
                    </div>
                  </button>
                )}

                {accountDropdownOpen && (
                  <div className="kc-popover-panel absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-2xl border border-[#EAE9F1] py-3 z-50 animate-fade-in text-xs">
                    {!isAuthenticated ? (
                      <div className="px-4 pb-3 border-b border-[#EAE9F1] space-y-3">
                        <div>
                          <p className="font-extrabold text-[#25233A] text-sm">
                            Welcome to Kade Ceylon
                          </p>
                          <p className="text-[11px] text-[#747287]">
                            Sign in for personalized deals, order tracking &amp; wishlist sync.
                          </p>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <Link
                            to="/login"
                            onClick={() => setAccountDropdownOpen(false)}
                            className="py-2 rounded-full bg-[#6655C8] hover:bg-[#5846B7] text-white font-bold text-center shadow-xs"
                          >
                            Sign In
                          </Link>
                          <Link
                            to="/register"
                            onClick={() => setAccountDropdownOpen(false)}
                            className="py-2 rounded-full bg-[#F3F0FF] hover:bg-[#EAE5FF] text-[#6655C8] border border-[#DCD6F5] font-bold text-center"
                          >
                            Register
                          </Link>
                        </div>
                      </div>
                    ) : (
                      <div className="px-4 pb-3 border-b border-[#EAE9F1]">
                        <p className="font-bold text-[#25233A] truncate">{user?.name}</p>
                        <p className="text-[11px] text-[#747287] truncate">{user?.email}</p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {isSuperAdmin && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#F3F0FF] text-[#6655C8] border border-[#DCD6F5]">
                              <ShieldCheck className="w-3 h-3" />
                              <span>Super Admin</span>
                            </span>
                          )}
                          {!isSuperAdmin && isAdmin && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#F3F0FF] text-[#6655C8] border border-[#DCD6F5]">
                              <ShieldCheck className="w-3 h-3" />
                              <span>Admin Staff</span>
                            </span>
                          )}
                          {isApprovedSeller && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-[#15803D] border border-emerald-200">
                              <CheckCircle2 className="w-3 h-3" />
                              <span>Verified Merchant</span>
                            </span>
                          )}
                          {sellerStatus && !isApprovedSeller && sellerStatus !== 'SUSPENDED' && sellerStatus !== 'NOT_STARTED' && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-[#B45309] border border-amber-200">
                              <Clock className="w-3 h-3" />
                              <span>KYC: {sellerStatus.replace(/_/g, ' ')}</span>
                            </span>
                          )}
                          {sellerStatus === 'SUSPENDED' && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-[#DC2626] border border-rose-200">
                              <ShieldAlert className="w-3 h-3" />
                              <span>Store Suspended</span>
                            </span>
                          )}
                          {!isAdmin && !isSeller && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#F8F8FC] text-[#25233A] border border-[#EAE9F1]">
                              <span>Customer Account</span>
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Role Portals */}
                    {isAdmin && (
                      <div className="py-1.5 border-b border-[#EAE9F1]">
                        <div className="px-4 py-1 text-[10px] font-bold uppercase tracking-wider text-[#747287]">
                          Administrative Command
                        </div>
                        <Link
                          to="/admin/dashboard"
                          onClick={() => setAccountDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 hover:bg-[#F8F8FC] text-[#25233A] font-semibold"
                        >
                          <LayoutDashboard className="w-3.5 h-3.5 text-[#6655C8]" />
                          <span>Command Centre Dashboard</span>
                        </Link>
                        <Link
                          to="/admin/seller-applications"
                          onClick={() => setAccountDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 hover:bg-[#F8F8FC] text-[#25233A]"
                        >
                          <ShieldCheck className="w-3.5 h-3.5 text-[#6655C8]" />
                          <span>Seller Applications &amp; KYC</span>
                        </Link>
                        <Link
                          to="/admin/products"
                          onClick={() => setAccountDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 hover:bg-[#F8F8FC] text-[#25233A]"
                        >
                          <Package className="w-3.5 h-3.5 text-[#6655C8]" />
                          <span>Product Moderation</span>
                        </Link>
                        <Link
                          to="/admin/finances"
                          onClick={() => setAccountDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 hover:bg-[#F8F8FC] text-[#25233A]"
                        >
                          <Landmark className="w-3.5 h-3.5 text-[#6655C8]" />
                          <span>Financial Command</span>
                        </Link>
                        <Link
                          to="/admin/promotions"
                          onClick={() => setAccountDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 hover:bg-[#F8F8FC] text-[#25233A]"
                        >
                          <Tag className="w-3.5 h-3.5 text-[#6655C8]" />
                          <span>Promotions &amp; Marketing</span>
                        </Link>
                      </div>
                    )}

                    {isApprovedSeller && (
                      <div className="py-1.5 border-b border-[#EAE9F1]">
                        <div className="px-4 py-1 text-[10px] font-bold uppercase tracking-wider text-[#747287]">
                          Merchant Operations
                        </div>
                        <Link
                          to="/seller/dashboard"
                          onClick={() => setAccountDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 hover:bg-[#F8F8FC] text-[#25233A] font-semibold"
                        >
                          <LayoutDashboard className="w-3.5 h-3.5 text-[#6655C8]" />
                          <span>Merchant Dashboard</span>
                        </Link>
                        <Link
                          to="/seller/products"
                          onClick={() => setAccountDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 hover:bg-[#F8F8FC] text-[#25233A]"
                        >
                          <Package className="w-3.5 h-3.5 text-[#6655C8]" />
                          <span>Products Catalogue</span>
                        </Link>
                        <Link
                          to="/seller/orders"
                          onClick={() => setAccountDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 hover:bg-[#F8F8FC] text-[#25233A]"
                        >
                          <Store className="w-3.5 h-3.5 text-[#6655C8]" />
                          <span>Orders &amp; Shipments</span>
                        </Link>
                        <Link
                          to="/seller/finances"
                          onClick={() => setAccountDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 hover:bg-[#F8F8FC] text-[#25233A]"
                        >
                          <Landmark className="w-3.5 h-3.5 text-[#6655C8]" />
                          <span>Finances &amp; Payouts</span>
                        </Link>
                      </div>
                    )}

                    {/* Shopping & Customer Links */}
                    <div className="py-1.5">
                      <Link
                        to="/account/orders"
                        onClick={() => setAccountDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 hover:bg-[#F8F8FC] text-[#25233A]"
                      >
                        <Package className="w-3.5 h-3.5 text-[#6655C8]" />
                        <span>My Orders &amp; Tracking</span>
                      </Link>
                      <Link
                        to="/account/wishlist"
                        onClick={() => setAccountDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 hover:bg-[#F8F8FC] text-[#25233A]"
                      >
                        <Heart className="w-3.5 h-3.5 text-[#DC2626]" />
                        <span>Saved Wishlist ({wishlistCount})</span>
                      </Link>
                      <Link
                        to="/customer/returns"
                        onClick={() => setAccountDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 hover:bg-[#F8F8FC] text-[#25233A]"
                      >
                        <RefreshCw className="w-3.5 h-3.5 text-[#747287]" />
                        <span>Returns &amp; Refunds</span>
                      </Link>
                      {isAuthenticated && (
                        <Link
                          to="/account/profile"
                          onClick={() => setAccountDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 hover:bg-[#F8F8FC] text-[#25233A]"
                        >
                          <User className="w-3.5 h-3.5 text-[#747287]" />
                          <span>Account Profile</span>
                        </Link>
                      )}
                      {!isApprovedSeller && !isAdmin && sellerStatus && sellerStatus !== 'NOT_STARTED' && (
                        <Link
                          to="/seller/status"
                          onClick={() => setAccountDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 hover:bg-[#F8F8FC] text-[#25233A]"
                        >
                          <FileCheck2 className="w-3.5 h-3.5 text-[#B45309]" />
                          <span>Seller Application Status</span>
                        </Link>
                      )}
                      {!isApprovedSeller && !isAdmin && (!sellerStatus || sellerStatus === 'NOT_STARTED') && (
                        <Link
                          to="/seller/onboarding"
                          onClick={() => setAccountDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 hover:bg-[#F8F8FC] text-[#6655C8] font-bold"
                        >
                          <Building2 className="w-3.5 h-3.5 text-[#6655C8]" />
                          <span>Become a Verified Seller</span>
                        </Link>
                      )}
                    </div>

                    {isAuthenticated && (
                      <div className="border-t border-[#EAE9F1] pt-1.5">
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="w-full flex items-center gap-2.5 px-4 py-2 text-rose-600 hover:bg-rose-50 text-left font-bold"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Orders Shortcut */}
              <Link
                to="/account/orders"
                aria-label="My Orders"
                className="hidden xl:flex items-center gap-2 px-2.5 py-1.5 rounded-xl hover:bg-[#F3F0FF]/70 border border-transparent hover:border-[#DCD6F5] transition-all"
              >
                <Package className="w-5 h-5 text-[#25233A]" />
                <div className="leading-tight">
                  <span className="text-[10px] text-[#747287] block">Track</span>
                  <span className="text-xs font-bold text-[#25233A]">Orders</span>
                </div>
              </Link>

              {/* Wishlist */}
              <Link
                to="/account/wishlist"
                aria-label={`Wishlist (${wishlistCount} items)`}
                className="relative flex items-center gap-1.5 px-2.5 py-2 rounded-xl hover:bg-[#F3F0FF]/70 border border-transparent hover:border-[#DCD6F5] text-[#25233A] transition-all"
              >
                <div className="relative">
                  <Heart className="w-5 h-5 text-[#25233A]" />
                  {wishlistCount > 0 && (
                    <span className="absolute -top-2 -right-2 bg-[#DC2626] text-white text-[10px] font-extrabold rounded-full h-4 min-w-4 px-1 flex items-center justify-center tabular-nums">
                      {wishlistCount}
                    </span>
                  )}
                </div>
                <span className="hidden xl:inline text-xs font-bold">Wishlist</span>
              </Link>

              {/* Shopping Cart */}
              <button
                type="button"
                onClick={openCart}
                aria-label={`Shopping cart (${itemCount} items)`}
                className="relative flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#F3F0FF] hover:bg-[#EAE5FF] border border-[#DCD6F5] text-[#25233A] transition-all shadow-2xs"
              >
                <ShoppingCart className="w-4.5 h-4.5 text-[#6655C8]" />
                <span className="hidden lg:inline text-xs font-extrabold text-[#25233A]">Cart</span>
                <span className="bg-[#6655C8] text-white text-[10px] font-extrabold rounded-full h-5 min-w-5 px-1.5 flex items-center justify-center tabular-nums">
                  {itemCount}
                </span>
              </button>
            </div>
          </div>

          {/* Mobile Compact Header (< md) */}
          <div className="md:hidden py-2 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(true)}
                  aria-label="Open navigation menu"
                  aria-expanded={mobileMenuOpen}
                  className="p-2 -ml-1 rounded-xl text-[#25233A] hover:bg-[#F3F0FF] shrink-0"
                >
                  <Menu className="w-5 h-5" />
                </button>

                <Link to="/" className="flex items-center shrink-0">
                  <KadeCeylonLogo variant="badge" size="xs" />
                </Link>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <DeliveryCurrencyPopover compact />

                <Link
                  to="/account/wishlist"
                  aria-label={`Wishlist (${wishlistCount} items)`}
                  className="relative p-2 rounded-xl text-[#25233A] hover:bg-[#F3F0FF]"
                >
                  <Heart className="w-4.5 h-4.5" />
                  {wishlistCount > 0 && (
                    <span className="absolute top-0.5 right-0.5 bg-[#DC2626] text-white text-[9px] font-bold rounded-full h-4 min-w-4 px-1 flex items-center justify-center tabular-nums">
                      {wishlistCount}
                    </span>
                  )}
                </Link>

                <button
                  type="button"
                  onClick={openCart}
                  aria-label={`Shopping cart (${itemCount} items)`}
                  className="relative p-2 rounded-xl bg-[#F3F0FF] text-[#6655C8] border border-[#DCD6F5]"
                >
                  <ShoppingCart className="w-4.5 h-4.5" />
                  {itemCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-[#6655C8] text-white text-[9px] font-bold rounded-full h-4 min-w-4 px-1 flex items-center justify-center tabular-nums">
                      {itemCount}
                    </span>
                  )}
                </button>

                <Link
                  to={isAuthenticated ? '/account/orders' : '/login'}
                  aria-label={isAuthenticated ? 'My Account' : 'Sign In'}
                  className="p-2 rounded-xl border border-[#EAE9F1] text-[#25233A] hover:bg-[#F3F0FF]"
                >
                  <User className="w-4.5 h-4.5 text-[#6655C8]" />
                </Link>
              </div>
            </div>

            {/* Mobile Prominent Pill Search */}
            <HeaderSearchBar
              key={`mobile-${location.search}`}
              mobile
              initialQuery={urlSearch}
              initialCategory={urlCategory}
              categories={categories}
              recentSearches={recentSearches}
              onAddSearch={addRecentSearch}
              onRemoveSearch={removeRecentSearch}
              onClearSearches={clearRecentSearches}
            />
          </div>
        </div>

        {/* Row 3: Secondary Category Navigation Bar (Desktop) */}
        <nav
          aria-label="Marketplace categories"
          className="hidden md:block border-t border-[#EAE9F1] bg-white"
        >
          <div className="kc-container flex items-center justify-between h-11 gap-4">
            <div className="flex items-center gap-2 lg:gap-5 min-w-0 flex-1">
              <CategoryMegaMenu />

              <div className="flex items-center gap-1 lg:gap-2 overflow-x-auto scrollbar-none py-1 min-w-0">
                <NavLink
                  to="/products?isFeatured=true"
                  className={() =>
                    `inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-colors ${
                      location.search.includes('isFeatured=true')
                        ? 'bg-[#6655C8] text-white'
                        : 'text-[#6655C8] bg-[#F3F0FF]/80 hover:bg-[#F3F0FF]'
                    }`
                  }
                >
                  <Flame className="w-3.5 h-3.5" />
                  <span>Super Deals</span>
                </NavLink>

                <NavLink
                  to="/products?sort=-averageRating"
                  className={() =>
                    `inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                      location.search.includes('sort=-averageRating')
                        ? 'bg-[#F3F0FF] text-[#6655C8] font-bold'
                        : 'text-[#25233A] hover:text-[#6655C8] hover:bg-[#F8F8FC]'
                    }`
                  }
                >
                  <Star className="w-3.5 h-3.5 text-amber-500" />
                  <span>Top Rated</span>
                </NavLink>

                <NavLink
                  to="/products"
                  end
                  aria-current={location.pathname === '/products' && !location.search ? 'page' : undefined}
                  className={() =>
                    `inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                      location.pathname === '/products' && !location.search
                        ? 'bg-[#F3F0FF] text-[#6655C8] font-bold'
                        : 'text-[#25233A] hover:text-[#6655C8] hover:bg-[#F8F8FC]'
                    }`
                  }
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>All Items</span>
                </NavLink>

                <span className="h-4 w-px bg-[#EAE9F1] mx-1 shrink-0" aria-hidden="true" />

                {categories.slice(0, 6).map((cat) => {
                  const isActiveCat = urlCategory === cat.slug;
                  return (
                    <Link
                      key={cat._id || cat.slug}
                      to={`/products?category=${cat.slug}`}
                      aria-current={isActiveCat ? 'page' : undefined}
                      className={`px-2.5 py-1.5 rounded-full text-xs whitespace-nowrap transition-colors ${
                        isActiveCat
                          ? 'bg-[#F3F0FF] text-[#6655C8] font-bold'
                          : 'text-[#747287] hover:text-[#25233A] hover:bg-[#F8F8FC] font-semibold'
                      }`}
                    >
                      {cat.name}
                    </Link>
                  );
                })}
              </div>
            </div>

            <div className="hidden xl:flex items-center gap-3 shrink-0 pl-4 border-l border-[#EAE9F1] text-xs">
              <span className="text-[11px] font-semibold text-[#15803D] bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
                Islandwide Verified Sellers
              </span>
            </div>
          </div>
        </nav>

        {/* Mobile Scrollable Category Pills Strip (< md) */}
        <nav
          aria-label="Mobile quick categories"
          className="md:hidden border-t border-[#EAE9F1] bg-[#F8F8FC]/80"
        >
          <div className="kc-snap-x gap-1.5 px-3 py-2 text-[11px] font-semibold">
            <Link
              to="/products"
              className={`px-3 py-1 rounded-full whitespace-nowrap shrink-0 border ${
                location.pathname === '/products' && !urlCategory
                  ? 'bg-[#6655C8] text-white border-[#6655C8]'
                  : 'bg-white text-[#25233A] border-[#EAE9F1]'
              }`}
            >
              All
            </Link>
            <Link
              to="/products?isFeatured=true"
              className="px-3 py-1 rounded-full whitespace-nowrap shrink-0 bg-[#F3F0FF] text-[#6655C8] border border-[#DCD6F5] font-bold"
            >
              Super Deals
            </Link>
            {categories.map((cat) => (
              <Link
                key={cat._id || cat.slug}
                to={`/products?category=${cat.slug}`}
                className={`px-3 py-1 rounded-full whitespace-nowrap shrink-0 border ${
                  urlCategory === cat.slug
                    ? 'bg-[#6655C8] text-white border-[#6655C8] font-bold'
                    : 'bg-white text-[#25233A] border-[#EAE9F1]'
                }`}
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </nav>
      </header>

      {/* Mobile Navigation Drawer */}
      <MobileNavDrawer isOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />

      {/* Global Slide-In Cart Drawer */}
      <CartDrawer />
    </>
  );
}
