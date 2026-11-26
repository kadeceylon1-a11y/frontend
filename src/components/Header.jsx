import { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useWishlist } from '../context/WishlistContext.jsx';
import categoryService from '../services/categoryService.js';
import CartDrawer from './cart/CartDrawer.jsx';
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
  Sparkles,
  LayoutDashboard,
  Tag,
  Landmark,
  ExternalLink
} from 'lucide-react';

const FALLBACK_CATEGORIES = [
  { name: 'Perfumes', slug: 'perfumes' },
  { name: 'Watches', slug: 'watches' },
  { name: 'Action Figures', slug: 'action-figures' },
  { name: 'Shoes', slug: 'shoes' },
  { name: 'Collectibles', slug: 'collectibles' },
  { name: 'Lifestyle Products', slug: 'lifestyle-products' }
];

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
  const navigate = useNavigate();
  const location = useLocation();

  const [categories, setCategories] = useState(FALLBACK_CATEGORIES);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const dropdownRef = useRef(null);

  // Fetch categories for search dropdown & sub-navigation
  useEffect(() => {
    let isMounted = true;
    async function loadCategories() {
      try {
        const res = await categoryService.listCategories({ limit: 10 });
        const list = Array.isArray(res) ? res : res?.categories || [];
        if (isMounted && list.length > 0) {
          setCategories(list);
        }
      } catch {
        // keep fallback categories
      }
    }
    loadCategories();
    return () => {
      isMounted = false;
    };
  }, []);

  // Sync search query from URL if on products page
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const q = params.get('search') || '';
    const cat = params.get('category') || '';
    setSearchQuery(q);
    setSelectedCategory(cat);
  }, [location.search]);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('search', searchQuery.trim());
    if (selectedCategory) params.set('category', selectedCategory);
    navigate(`/products?${params.toString()}`);
  };

  const handleLogout = async () => {
    setDropdownOpen(false);
    await logout();
    navigate('/login');
  };

  const getInitials = (name) => {
    if (!name) return 'KC';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  return (
    <>
      <header className="bg-white text-[#25233A] border-b border-[#EAE9F1] sticky top-0 z-40 shadow-xs">
        {/* Top Notice Bar */}
        <div className="bg-[#F3F0FF] border-b border-[#DCD6F5] px-4 py-1.5 text-[11px] text-[#6655C8] font-medium hidden sm:block">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <span className="flex items-center space-x-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#6655C8]" />
              <span>Authentic Sri Lankan Marketplace • Certified Multi-Vendor Sellers • Islandwide Tracked Courier</span>
            </span>
            <div className="flex items-center space-x-4">
              <Link to="/products" className="hover:underline">Explore Products</Link>
              <span>•</span>
              <Link to="/customer/returns" className="hover:underline">Easy 7-Day Returns</Link>
              <span>•</span>
              {isSuperAdmin || isAdmin ? (
                <Link to="/admin/dashboard" className="font-bold hover:underline flex items-center space-x-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#6655C8]" />
                  <span>Command Centre</span>
                </Link>
              ) : isApprovedSeller ? (
                <Link to="/seller/dashboard" className="font-bold hover:underline flex items-center space-x-1">
                  <Store className="w-3.5 h-3.5 text-[#6655C8]" />
                  <span>Merchant Portal</span>
                </Link>
              ) : (
                <Link to="/seller/onboarding" className="font-bold hover:underline">
                  Become a Seller
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Main Header Row */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20 gap-4">
            {/* Logo */}
            <Link to="/" className="flex items-center space-x-3 shrink-0 group">
              <div className="w-11 h-11 rounded-2xl bg-[#F3F0FF] border border-[#DCD6F5] flex items-center justify-center text-[#6655C8] shadow-xs group-hover:scale-105 transition-transform">
                <Store className="w-6 h-6 text-[#6655C8]" />
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <span className="text-xl font-extrabold tracking-tight text-[#25233A]">KADE CEYLON</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-[#F3F0FF] text-[#6655C8] border border-[#DCD6F5] hidden md:inline-block">
                    Marketplace
                  </span>
                </div>
                <p className="text-[11px] text-[#747287] hidden sm:block">Sri Lanka Curated E-Commerce</p>
              </div>
            </Link>

            {/* Central Search Bar */}
            <div className="flex-1 max-w-2xl hidden md:block">
              <form onSubmit={handleSearchSubmit} className="relative flex items-center">
                {/* Category Selector */}
                <div className="relative shrink-0">
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="h-11 pl-3 pr-7 bg-[#F8F8FC] text-xs font-semibold text-[#25233A] rounded-l-2xl border border-r-0 border-[#EAE9F1] focus:outline-none focus:bg-white cursor-pointer appearance-none"
                  >
                    <option value="">All Categories</option>
                    {categories.map((c) => (
                      <option key={c._id || c.slug} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 text-[#747287] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>

                {/* Search Input */}
                <div className="relative flex-1">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search watches, perfumes, collectibles, shoes..."
                    className="w-full h-11 pl-4 pr-10 bg-[#F8F8FC] focus:bg-white border border-[#EAE9F1] focus:border-[#6655C8] text-xs text-[#25233A] placeholder-[#747287] transition-all focus:outline-none focus:ring-2 focus:ring-[#6655C8]/20"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#747287] hover:text-[#25233A] p-0.5"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  aria-label="Search"
                  className="h-11 px-5 bg-[#6655C8] hover:bg-[#5846B7] text-white rounded-r-2xl border border-[#6655C8] flex items-center justify-center transition-all shadow-xs"
                >
                  <Search className="w-4 h-4" />
                </button>
              </form>
            </div>

            {/* Right Icons: Wishlist, Cart & Profile */}
            <div className="flex items-center space-x-2 sm:space-x-3">
              {/* Wishlist Link */}
              <Link
                to="/account/wishlist"
                title="Wishlist"
                className="relative p-2.5 rounded-2xl border border-[#EAE9F1] hover:border-[#DCD6F5] hover:bg-[#F3F0FF] text-[#25233A] transition-all flex items-center justify-center"
              >
                <Heart className="w-5 h-5 text-[#747287]" />
                {wishlistCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 bg-[#DC2626] text-white text-[10px] font-bold rounded-full h-5 min-w-5 px-1 flex items-center justify-center shadow-xs">
                    {wishlistCount}
                  </span>
                )}
              </Link>

              {/* Cart Drawer Trigger */}
              <button
                type="button"
                onClick={openCart}
                title="Shopping Bag"
                className="relative p-2.5 rounded-2xl border border-[#EAE9F1] hover:border-[#DCD6F5] hover:bg-[#F3F0FF] text-[#25233A] transition-all flex items-center justify-center"
              >
                <ShoppingCart className="w-5 h-5 text-[#747287]" />
                {itemCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 bg-[#6655C8] text-white text-[10px] font-bold rounded-full h-5 min-w-5 px-1 flex items-center justify-center shadow-xs">
                    {itemCount}
                  </span>
                )}
              </button>

              {/* Profile / Auth Controls */}
              {!isAuthenticated ? (
                <div className="flex items-center space-x-2">
                  <Link
                    to="/login"
                    className="px-4 py-2 bg-[#6655C8] hover:bg-[#5846B7] text-white text-xs font-semibold rounded-2xl shadow-xs transition-all flex items-center space-x-1"
                  >
                    <User className="w-3.5 h-3.5" />
                    <span>Sign In</span>
                  </Link>
                  <Link
                    to="/register"
                    className="px-3.5 py-2 border border-[#DCD6F5] text-[#6655C8] hover:bg-[#F3F0FF] text-xs font-semibold rounded-2xl transition-all hidden lg:inline-block"
                  >
                    <span>Register</span>
                  </Link>
                </div>
              ) : (
                <div className="relative" ref={dropdownRef}>
                  <button
                    type="button"
                    onClick={() => setDropdownOpen(!dropdownOpen)}
                    className="flex items-center space-x-2 p-1.5 sm:px-3 sm:py-1.5 rounded-2xl border border-[#EAE9F1] hover:bg-[#F8F8FC] transition-all focus:outline-none focus:ring-2 focus:ring-[#6655C8]"
                  >
                    <div className="w-8 h-8 rounded-xl bg-[#F3F0FF] border border-[#DCD6F5] text-[#6655C8] font-bold text-xs flex items-center justify-center">
                      {getInitials(user?.name)}
                    </div>
                    <div className="hidden sm:block text-left">
                      <div className="text-xs font-bold text-[#25233A] leading-tight truncate max-w-[110px]">
                        {user?.name || 'My Account'}
                      </div>
                      <div className="text-[10px] font-semibold text-[#6655C8] leading-tight">
                        {isSuperAdmin
                          ? 'Super Admin'
                          : isAdmin
                          ? 'Staff Admin'
                          : isSeller
                          ? isApprovedSeller
                            ? 'Verified Seller'
                            : 'Pending Seller'
                          : 'Customer'}
                      </div>
                    </div>
                    <ChevronDown className="w-3.5 h-3.5 text-[#747287]" />
                  </button>

                  {/* Dropdown Menu */}
                  {dropdownOpen && (
                    <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-[#EAE9F1] py-2 z-50 animate-fade-in text-xs">
                      {/* Header profile info */}
                      <div className="px-4 py-2.5 border-b border-[#EAE9F1]">
                        <p className="font-bold text-[#25233A] truncate">{user?.name}</p>
                        <p className="text-[11px] text-[#747287] truncate">{user?.email}</p>
                        <div className="mt-2">
                          {isSuperAdmin && (
                            <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#F3F0FF] text-[#6655C8] border border-[#DCD6F5]">
                              <ShieldCheck className="w-3 h-3 text-[#6655C8]" />
                              <span>Super Admin</span>
                            </span>
                          )}
                          {!isSuperAdmin && isAdmin && (
                            <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#F3F0FF] text-[#6655C8] border border-[#DCD6F5]">
                              <ShieldCheck className="w-3 h-3 text-[#6655C8]" />
                              <span>Admin Staff</span>
                            </span>
                          )}
                          {isApprovedSeller && (
                            <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-[#15803D] border border-emerald-200">
                              <CheckCircle2 className="w-3 h-3 text-[#15803D]" />
                              <span>Verified Merchant</span>
                            </span>
                          )}
                          {sellerStatus && !isApprovedSeller && sellerStatus !== 'SUSPENDED' && (
                            <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-[#B45309] border border-amber-200">
                              <Clock className="w-3 h-3 text-[#B45309]" />
                              <span>KYC: {sellerStatus.replace(/_/g, ' ')}</span>
                            </span>
                          )}
                          {sellerStatus === 'SUSPENDED' && (
                            <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-[#DC2626] border border-rose-200">
                              <ShieldAlert className="w-3 h-3 text-[#DC2626]" />
                              <span>Store Suspended</span>
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Navigation links */}
                      <div className="py-1">
                        {/* Admin Command Shortcuts (Prominently at the top for Admins) */}
                        {isAdmin && (
                          <div className="pb-1 mb-1 border-b border-[#EAE9F1]">
                            <div className="px-4 py-1 text-[10px] font-bold uppercase tracking-wider text-[#747287]">
                              Administrative Command
                            </div>
                            <Link
                              to="/admin/dashboard"
                              onClick={() => setDropdownOpen(false)}
                              className="flex items-center space-x-2 px-4 py-2 hover:bg-[#F8F8FC] text-[#25233A] font-medium"
                            >
                              <LayoutDashboard className="w-3.5 h-3.5 text-[#6655C8]" />
                              <span>Command Centre Dashboard</span>
                            </Link>
                            <Link
                              to="/admin/seller-applications"
                              onClick={() => setDropdownOpen(false)}
                              className="flex items-center space-x-2 px-4 py-2 hover:bg-[#F8F8FC] text-[#25233A]"
                            >
                              <ShieldCheck className="w-3.5 h-3.5 text-[#6655C8]" />
                              <span>Seller Applications & KYC</span>
                            </Link>
                            <Link
                              to="/admin/products"
                              onClick={() => setDropdownOpen(false)}
                              className="flex items-center space-x-2 px-4 py-2 hover:bg-[#F8F8FC] text-[#25233A]"
                            >
                              <Package className="w-3.5 h-3.5 text-[#6655C8]" />
                              <span>Product Moderation</span>
                            </Link>
                            <Link
                              to="/admin/finances"
                              onClick={() => setDropdownOpen(false)}
                              className="flex items-center space-x-2 px-4 py-2 hover:bg-[#F8F8FC] text-[#25233A]"
                            >
                              <Landmark className="w-3.5 h-3.5 text-[#6655C8]" />
                              <span>Financial Command</span>
                            </Link>
                            <Link
                              to="/admin/promotions"
                              onClick={() => setDropdownOpen(false)}
                              className="flex items-center space-x-2 px-4 py-2 hover:bg-[#F8F8FC] text-[#25233A]"
                            >
                              <Tag className="w-3.5 h-3.5 text-[#6655C8]" />
                              <span>Promotions & Marketing</span>
                            </Link>
                          </div>
                        )}

                        {/* Seller Merchant Shortcuts (Prominently at the top for Sellers) */}
                        {isApprovedSeller && (
                          <div className="pb-1 mb-1 border-b border-[#EAE9F1]">
                            <div className="px-4 py-1 text-[10px] font-bold uppercase tracking-wider text-[#747287]">
                              Merchant Operations
                            </div>
                            <Link
                              to="/seller/dashboard"
                              onClick={() => setDropdownOpen(false)}
                              className="flex items-center space-x-2 px-4 py-2 hover:bg-[#F8F8FC] text-[#25233A] font-medium"
                            >
                              <LayoutDashboard className="w-3.5 h-3.5 text-[#6655C8]" />
                              <span>Merchant Dashboard</span>
                            </Link>
                            <Link
                              to="/seller/products"
                              onClick={() => setDropdownOpen(false)}
                              className="flex items-center space-x-2 px-4 py-2 hover:bg-[#F8F8FC] text-[#25233A]"
                            >
                              <Package className="w-3.5 h-3.5 text-[#6655C8]" />
                              <span>Products Catalogue</span>
                            </Link>
                            <Link
                              to="/seller/orders"
                              onClick={() => setDropdownOpen(false)}
                              className="flex items-center space-x-2 px-4 py-2 hover:bg-[#F8F8FC] text-[#25233A]"
                            >
                              <Store className="w-3.5 h-3.5 text-[#6655C8]" />
                              <span>Orders & Shipments</span>
                            </Link>
                            <Link
                              to="/seller/finances"
                              onClick={() => setDropdownOpen(false)}
                              className="flex items-center space-x-2 px-4 py-2 hover:bg-[#F8F8FC] text-[#25233A]"
                            >
                              <Landmark className="w-3.5 h-3.5 text-[#6655C8]" />
                              <span>Finances & Payouts</span>
                            </Link>
                          </div>
                        )}

                        {/* Public & Customer Access Section */}
                        <div>
                          <div className="px-4 py-1 text-[10px] font-bold uppercase tracking-wider text-[#747287]">
                            Public & Customer Access
                          </div>
                          <Link
                            to="/products"
                            onClick={() => setDropdownOpen(false)}
                            className="flex items-center space-x-2 px-4 py-2 hover:bg-[#F8F8FC] text-[#25233A]"
                          >
                            <Layers className="w-3.5 h-3.5 text-[#6655C8]" />
                            <span>Explore Catalogue</span>
                          </Link>

                          <Link
                            to="/account/orders"
                            onClick={() => setDropdownOpen(false)}
                            className="flex items-center space-x-2 px-4 py-2 hover:bg-[#F8F8FC] text-[#25233A]"
                          >
                            <Package className="w-3.5 h-3.5 text-[#747287]" />
                            <span>My Orders & Shipments</span>
                          </Link>

                          <Link
                            to="/customer/returns"
                            onClick={() => setDropdownOpen(false)}
                            className="flex items-center space-x-2 px-4 py-2 hover:bg-[#F8F8FC] text-[#25233A]"
                          >
                            <RefreshCw className="w-3.5 h-3.5 text-[#747287]" />
                            <span>My Return Requests</span>
                          </Link>

                          <Link
                            to="/account/wishlist"
                            onClick={() => setDropdownOpen(false)}
                            className="flex items-center space-x-2 px-4 py-2 hover:bg-[#F8F8FC] text-[#25233A]"
                          >
                            <Heart className="w-3.5 h-3.5 text-[#DC2626]" />
                            <span>Saved Wishlist</span>
                          </Link>

                          {/* Customer KYC Status (for customers who applied to become a seller) */}
                          {!isApprovedSeller && !isAdmin && sellerStatus && (
                            <Link
                              to="/seller/status"
                              onClick={() => setDropdownOpen(false)}
                              className="flex items-center space-x-2 px-4 py-2 hover:bg-[#F8F8FC] text-[#25233A]"
                            >
                              <FileCheck2 className="w-3.5 h-3.5 text-[#B45309]" />
                              <span>Seller Application Status</span>
                            </Link>
                          )}

                          {/* Customer Seller Onboarding (for customers with no application) */}
                          {!isApprovedSeller && !isAdmin && !sellerStatus && (
                            <Link
                              to="/seller/onboarding"
                              onClick={() => setDropdownOpen(false)}
                              className="flex items-center space-x-2 px-4 py-2 hover:bg-[#F8F8FC] text-[#6655C8] font-semibold"
                            >
                              <Building2 className="w-3.5 h-3.5 text-[#6655C8]" />
                              <span>Become a Seller</span>
                            </Link>
                          )}
                        </div>
                      </div>

                      {/* Sign out */}
                      <div className="border-t border-[#EAE9F1] pt-1">
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="w-full flex items-center space-x-2 px-4 py-2 text-rose-600 hover:bg-rose-50 text-left font-semibold transition-colors"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Mobile menu trigger */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden p-2 rounded-xl border border-[#EAE9F1] text-[#747287] hover:text-[#25233A]"
                aria-label="Toggle navigation menu"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Mobile Search Row (visible on small screens) */}
          <div className="md:hidden pb-3">
            <form onSubmit={handleSearchSubmit} className="relative flex items-center">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products in Sri Lanka..."
                className="w-full h-10 pl-3 pr-10 bg-[#F8F8FC] focus:bg-white border border-[#EAE9F1] rounded-xl text-xs text-[#25233A] placeholder-[#747287] focus:outline-none focus:ring-1 focus:ring-[#6655C8]"
              />
              <button
                type="submit"
                aria-label="Search"
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 bg-[#6655C8] text-white rounded-lg"
              >
                <Search className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </div>

        {/* Categories & Navigation Sub-Bar */}
        <div className="border-t border-[#EAE9F1] bg-[#F8F8FC]/80 overflow-x-auto scrollbar-none">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between text-xs font-semibold py-2">
            <div className="flex items-center space-x-6 shrink-0">
              <NavLink
                to="/products"
                end
                className={({ isActive }) =>
                  `flex items-center space-x-1.5 py-1 transition-colors ${
                    isActive ? 'text-[#6655C8] font-bold' : 'text-[#747287] hover:text-[#25233A]'
                  }`
                }
              >
                <Layers className="w-3.5 h-3.5" />
                <span>All Products</span>
              </NavLink>

              {/* Dynamic Categories */}
              {categories.slice(0, 6).map((cat) => (
                <NavLink
                  key={cat._id || cat.slug}
                  to={`/products?category=${cat.slug}`}
                  className={({ isActive }) =>
                    `py-1 whitespace-nowrap transition-colors ${
                      isActive || location.search.includes(`category=${cat.slug}`)
                        ? 'text-[#6655C8] font-bold border-b-2 border-[#6655C8]'
                        : 'text-[#747287] hover:text-[#25233A]'
                    }`
                  }
                >
                  {cat.name}
                </NavLink>
              ))}
            </div>

            {/* Quick Portal Action on the Right of Sub-Bar */}
            <div className="hidden lg:flex items-center space-x-4 shrink-0 pl-4 border-l border-[#EAE9F1]">
              {isSuperAdmin || isAdmin ? (
                <Link
                  to="/admin/dashboard"
                  className="flex items-center space-x-1.5 text-[#6655C8] hover:text-[#5846B7] font-bold transition-colors"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-[#6655C8]" />
                  <span>Command Centre</span>
                </Link>
              ) : isApprovedSeller ? (
                <Link
                  to="/seller/dashboard"
                  className="flex items-center space-x-1.5 text-[#6655C8] hover:text-[#5846B7] font-bold transition-colors"
                >
                  <Store className="w-3.5 h-3.5 text-[#6655C8]" />
                  <span>Merchant Portal</span>
                </Link>
              ) : (
                <Link
                  to="/seller/onboarding"
                  className="flex items-center space-x-1.5 text-[#6655C8] hover:text-[#5846B7] font-bold transition-colors"
                >
                  <Building2 className="w-3.5 h-3.5" />
                  <span>Sell on Kade Ceylon</span>
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#EAE9F1] bg-white px-4 py-4 space-y-3 animate-fade-in text-xs font-medium">
            <div className="font-bold text-[#747287] text-[11px] uppercase tracking-wider">
              Browse Categories
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Link
                to="/products"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded-xl bg-[#F8F8FC] text-[#25233A] hover:bg-[#F3F0FF]"
              >
                All Products
              </Link>
              {categories.map((cat) => (
                <Link
                  key={cat._id || cat.slug}
                  to={`/products?category=${cat.slug}`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2 rounded-xl bg-[#F8F8FC] text-[#25233A] hover:bg-[#F3F0FF] truncate"
                >
                  {cat.name}
                </Link>
              ))}
            </div>

            <div className="border-t border-[#EAE9F1] pt-3 space-y-2">
              <Link
                to="/customer/returns"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center space-x-2 text-[#747287] hover:text-[#25233A]"
              >
                <RefreshCw className="w-4 h-4 text-[#6655C8]" />
                <span>My Returns & Tracking</span>
              </Link>
              {isSuperAdmin || isAdmin ? (
                <Link
                  to="/admin/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center space-x-2 text-[#6655C8] font-bold"
                >
                  <ShieldCheck className="w-4 h-4 text-[#6655C8]" />
                  <span>Command Centre</span>
                </Link>
              ) : isApprovedSeller ? (
                <Link
                  to="/seller/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center space-x-2 text-[#6655C8] font-bold"
                >
                  <Store className="w-4 h-4 text-[#6655C8]" />
                  <span>Merchant Portal</span>
                </Link>
              ) : (
                <Link
                  to="/seller/onboarding"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center space-x-2 text-[#6655C8] font-bold"
                >
                  <Building2 className="w-4 h-4 text-[#6655C8]" />
                  <span>Sell on Kade Ceylon</span>
                </Link>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Global Slide-In Cart Drawer */}
      <CartDrawer />
    </>
  );
}
