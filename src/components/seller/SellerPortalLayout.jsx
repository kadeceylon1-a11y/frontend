import { useState, useEffect, useRef } from 'react';
import { NavLink, Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import sellerPortalService from '../../services/sellerPortalService.js';
import { getMerchantLoginPath, getPublicMarketplaceUrl, isMerchantSubdomain } from '../../utils/portalHost.js';
import KadeCeylonLogo from '../brand/KadeCeylonLogo.jsx';
import {
  LayoutDashboard,
  Package,
  PlusCircle,
  Boxes,
  ShoppingBag,
  Truck,
  RotateCcw,
  BadgeDollarSign,
  Store,
  UserCheck,
  ExternalLink,
  Menu,
  X,
  ShieldCheck,
  Bell,
  AlertCircle,
  Loader2,
  ChevronDown,
  LogOut,
  Layers
} from 'lucide-react';

const NAV_ITEMS = [
  { name: 'Dashboard Overview', path: '/seller/dashboard', icon: LayoutDashboard },
  { name: 'Products Catalogue', path: '/seller/products', icon: Package },
  { name: 'Add New Product', path: '/seller/products/new', icon: PlusCircle },
  { name: 'Inventory & Stock', path: '/seller/inventory', icon: Boxes },
  { name: 'Orders & Suborders', path: '/seller/orders', icon: ShoppingBag },
  { name: 'Shipments & Dispatch', path: '/seller/shipments', icon: Truck },
  { name: 'Returns & Disputes', path: '/seller/returns', icon: RotateCcw },
  { name: 'Finances & Payouts', path: '/seller/finances', icon: BadgeDollarSign },
  { name: 'Storefront Settings', path: '/seller/store-settings', icon: Store },
  { name: 'Merchant Profile', path: '/seller/profile', icon: UserCheck }
];

export default function SellerPortalLayout() {
  const { user, sellerProfile, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [profile, setProfile] = useState(sellerProfile || null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [dashboardAlerts, setDashboardAlerts] = useState([]);
  const profileDropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (profileDropdownRef.current && !profileDropdownRef.current.contains(event.target)) {
        setProfileDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    setProfileDropdownOpen(false);
    if (logout) await logout();
    navigate(getMerchantLoginPath());
  };

  useEffect(() => {
    let isMounted = true;
    async function loadSellerInfo() {
      try {
        const [profData, dashData] = await Promise.allSettled([
          sellerPortalService.getMyProfile(),
          sellerPortalService.getDashboard()
        ]);

        if (isMounted) {
          if (profData.status === 'fulfilled' && profData.value) {
            setProfile(profData.value);
          }
          if (dashData.status === 'fulfilled' && dashData.value?.alerts) {
            setDashboardAlerts(dashData.value.alerts);
          }
        }
      } catch (err) {
        console.error('Failed to load seller navigation metadata:', err);
      }
    }

    loadSellerInfo();
    return () => {
      isMounted = false;
    };
  }, []);

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setNotificationsOpen(false);
    setProfileDropdownOpen(false);
  }, [location.pathname]);

  const storeSlug = profile?.storeSlug || profile?.slug || profile?.storeName?.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'store';
  const storeName = profile?.storeName || sellerProfile?.storeName || user?.storeName || 'Merchant Store';

  return (
    <div className="min-h-screen bg-[#F8F8FC] flex flex-col">
      {/* Top Seller Bar */}
      <header className="bg-white border-b border-[#EAE9F1] sticky top-0 z-30 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden p-2 rounded-xl text-[#747287] hover:bg-[#F3F0FF] hover:text-[#6655C8] transition-colors"
                aria-label="Toggle navigation menu"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>

              <div className="flex items-center space-x-3">
                <Link to="/seller/dashboard" className="shrink-0">
                  <KadeCeylonLogo variant="badge" size="sm" />
                </Link>
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="font-extrabold text-[#25233A] text-sm tracking-tight truncate max-w-[180px] sm:max-w-xs">
                      {storeName}
                    </span>
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#F3F0FF] text-[#6655C8] border border-[#DCD6F5]">
                      <ShieldCheck className="w-3 h-3 mr-1 text-[#6655C8]" />
                      Verified Seller
                    </span>
                  </div>
                  <span className="text-[11px] text-[#747287] hidden sm:block">
                    Kade Ceylon Merchant Management Portal
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Actions & Live Storefront Link */}
            <div className="flex items-center space-x-2 sm:space-x-3">
              {isMerchantSubdomain() ? (
                <a
                  href={getPublicMarketplaceUrl(`/store/${storeSlug}`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hidden sm:inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl border border-[#DCD6F5] text-xs font-semibold text-[#6655C8] bg-[#F3F0FF] hover:bg-[#DCD6F5]/50 transition-all"
                  title="View your public customer-facing storefront"
                >
                  <span>Live Storefront</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              ) : (
                <Link
                  to={`/store/${storeSlug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hidden sm:inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl border border-[#DCD6F5] text-xs font-semibold text-[#6655C8] bg-[#F3F0FF] hover:bg-[#DCD6F5]/50 transition-all"
                  title="View your public customer-facing storefront"
                >
                  <span>Live Storefront</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              )}

              {/* Actionable Alerts Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setNotificationsOpen(!notificationsOpen)}
                  className="relative p-2 rounded-xl text-[#747287] hover:bg-[#F3F0FF] hover:text-[#6655C8] transition-colors"
                  aria-label="Notifications"
                >
                  <Bell className="w-5 h-5" />
                  {dashboardAlerts.length > 0 && (
                    <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-rose-500 rounded-full ring-2 ring-white" />
                  )}
                </button>

                {notificationsOpen && (
                  <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-[#EAE9F1] p-4 z-50">
                    <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#EAE9F1]">
                      <span className="font-bold text-xs text-[#25233A]">Account Notices</span>
                      <span className="text-[10px] text-[#747287] font-medium">
                        {dashboardAlerts.length} action items
                      </span>
                    </div>
                    {dashboardAlerts.length === 0 ? (
                      <p className="text-xs text-[#747287] py-3 text-center">
                        All operations up to date. No pending alerts.
                      </p>
                    ) : (
                      <div className="space-y-2 max-h-60 overflow-y-auto">
                        {dashboardAlerts.map((alt, idx) => (
                          <div
                            key={idx}
                            className={`p-2.5 rounded-xl text-xs flex items-start space-x-2 ${
                              alt.type === 'OUT_OF_STOCK'
                                ? 'bg-rose-50 text-rose-800 border border-rose-100'
                                : alt.type === 'LOW_STOCK'
                                ? 'bg-amber-50 text-amber-800 border border-amber-100'
                                : 'bg-[#F3F0FF] text-[#25233A] border border-[#DCD6F5]'
                            }`}
                          >
                            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                            <span className="text-[11px] leading-snug">{alt.message}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Seller Profile Dropdown */}
              <div className="relative pl-3 border-l border-[#EAE9F1]" ref={profileDropdownRef}>
                <button
                  type="button"
                  onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                  className="flex items-center space-x-2 p-1 rounded-2xl hover:bg-[#F8F8FC] transition-all focus:outline-none"
                >
                  <div className="w-8 h-8 rounded-xl bg-[#6655C8] text-white font-bold flex items-center justify-center text-xs shadow-xs">
                    {storeName?.[0]?.toUpperCase() || user?.name?.[0]?.toUpperCase() || 'M'}
                  </div>
                  <div className="hidden md:block text-left">
                    <div className="text-xs font-bold text-[#25233A] leading-tight truncate max-w-[120px]">
                      {storeName}
                    </div>
                    <div className="text-[10px] text-[#6655C8] font-semibold leading-tight">Verified Merchant</div>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-[#747287]" />
                </button>

                {/* Dropdown Menu */}
                {profileDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-[#EAE9F1] py-2 z-50 animate-fade-in text-xs">
                    {/* User Info Header */}
                    <div className="px-4 py-2.5 border-b border-[#EAE9F1]">
                      <p className="font-bold text-[#25233A] truncate">{storeName}</p>
                      <p className="text-[11px] text-[#747287] truncate">{user?.name} • {user?.email}</p>
                      <div className="mt-1.5">
                        <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-[#15803D] border border-emerald-200">
                          <ShieldCheck className="w-3 h-3 text-[#15803D]" />
                          <span>Verified Merchant</span>
                        </span>
                      </div>
                    </div>

                    {/* Scoped Public Access Section */}
                    <div className="py-1">
                      <div className="px-4 py-1 text-[10px] font-bold uppercase tracking-wider text-[#747287]">
                        Public Store & Marketplace
                      </div>
                      {isMerchantSubdomain() ? (
                        <>
                          <a
                            href={getPublicMarketplaceUrl(`/store/${storeSlug}`)}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => setProfileDropdownOpen(false)}
                            className="flex items-center justify-between px-4 py-2 hover:bg-[#F8F8FC] text-[#25233A] group"
                          >
                            <span className="flex items-center space-x-2">
                              <Store className="w-3.5 h-3.5 text-[#6655C8]" />
                              <span>My Live Storefront</span>
                            </span>
                            <ExternalLink className="w-3 h-3 text-[#747287] group-hover:text-[#6655C8]" />
                          </a>
                          <a
                            href={getPublicMarketplaceUrl('/')}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => setProfileDropdownOpen(false)}
                            className="flex items-center justify-between px-4 py-2 hover:bg-[#F8F8FC] text-[#25233A] group"
                          >
                            <span className="flex items-center space-x-2">
                              <ShoppingBag className="w-3.5 h-3.5 text-[#6655C8]" />
                              <span>Marketplace Home</span>
                            </span>
                            <ExternalLink className="w-3 h-3 text-[#747287] group-hover:text-[#6655C8]" />
                          </a>
                          <a
                            href={getPublicMarketplaceUrl('/products')}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => setProfileDropdownOpen(false)}
                            className="flex items-center justify-between px-4 py-2 hover:bg-[#F8F8FC] text-[#25233A] group"
                          >
                            <span className="flex items-center space-x-2">
                              <Layers className="w-3.5 h-3.5 text-[#6655C8]" />
                              <span>Explore Catalogue</span>
                            </span>
                            <ExternalLink className="w-3 h-3 text-[#747287] group-hover:text-[#6655C8]" />
                          </a>
                        </>
                      ) : (
                        <>
                          <Link
                            to={`/store/${storeSlug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => setProfileDropdownOpen(false)}
                            className="flex items-center justify-between px-4 py-2 hover:bg-[#F8F8FC] text-[#25233A] group"
                          >
                            <span className="flex items-center space-x-2">
                              <Store className="w-3.5 h-3.5 text-[#6655C8]" />
                              <span>My Live Storefront</span>
                            </span>
                            <ExternalLink className="w-3 h-3 text-[#747287] group-hover:text-[#6655C8]" />
                          </Link>
                          <Link
                            to="/"
                            onClick={() => setProfileDropdownOpen(false)}
                            className="flex items-center justify-between px-4 py-2 hover:bg-[#F8F8FC] text-[#25233A] group"
                          >
                            <span className="flex items-center space-x-2">
                              <ShoppingBag className="w-3.5 h-3.5 text-[#6655C8]" />
                              <span>Marketplace Home</span>
                            </span>
                            <ExternalLink className="w-3 h-3 text-[#747287] group-hover:text-[#6655C8]" />
                          </Link>
                          <Link
                            to="/products"
                            onClick={() => setProfileDropdownOpen(false)}
                            className="flex items-center justify-between px-4 py-2 hover:bg-[#F8F8FC] text-[#25233A] group"
                          >
                            <span className="flex items-center space-x-2">
                              <Layers className="w-3.5 h-3.5 text-[#6655C8]" />
                              <span>Explore Catalogue</span>
                            </span>
                            <ExternalLink className="w-3 h-3 text-[#747287] group-hover:text-[#6655C8]" />
                          </Link>
                        </>
                      )}
                    </div>

                    {/* Merchant Portal Shortcuts */}
                    <div className="border-t border-[#EAE9F1] py-1">
                      <div className="px-4 py-1 text-[10px] font-bold uppercase tracking-wider text-[#747287]">
                        Merchant Portal
                      </div>
                      <Link
                        to="/seller/dashboard"
                        onClick={() => setProfileDropdownOpen(false)}
                        className="flex items-center space-x-2 px-4 py-2 hover:bg-[#F8F8FC] text-[#25233A]"
                      >
                        <LayoutDashboard className="w-3.5 h-3.5 text-[#6655C8]" />
                        <span>Dashboard Overview</span>
                      </Link>
                      <Link
                        to="/seller/store-settings"
                        onClick={() => setProfileDropdownOpen(false)}
                        className="flex items-center space-x-2 px-4 py-2 hover:bg-[#F8F8FC] text-[#25233A]"
                      >
                        <Store className="w-3.5 h-3.5 text-[#6655C8]" />
                        <span>Storefront Settings</span>
                      </Link>
                      <Link
                        to="/seller/profile"
                        onClick={() => setProfileDropdownOpen(false)}
                        className="flex items-center space-x-2 px-4 py-2 hover:bg-[#F8F8FC] text-[#25233A]"
                      >
                        <UserCheck className="w-3.5 h-3.5 text-[#6655C8]" />
                        <span>Merchant Profile</span>
                      </Link>
                    </div>

                    {/* Sign Out */}
                    <div className="border-t border-[#EAE9F1] pt-1">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center space-x-2 px-4 py-2 hover:bg-rose-50 text-[#DC2626] transition-colors"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Workspace Body */}
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 flex-1 flex gap-8">
        {/* Desktop Sidebar Navigation */}
        <aside className="hidden lg:block w-64 shrink-0">
          <nav className="sticky top-24 space-y-1.5 bg-white p-4 rounded-3xl border border-[#EAE9F1] shadow-xs">
            <div className="px-3 py-2 text-[11px] font-bold tracking-wider text-[#747287] uppercase">
              Seller Operations
            </div>
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/seller/dashboard' || item.path === '/seller/products'}
                  className={({ isActive }) =>
                    `flex items-center space-x-3 px-3.5 py-2.5 rounded-2xl text-xs font-semibold transition-all ${
                      isActive
                        ? 'bg-[#6655C8] text-white shadow-xs'
                        : 'text-[#25233A] hover:bg-[#F3F0FF] hover:text-[#6655C8]'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.name}</span>
                </NavLink>
              );
            })}
          </nav>
        </aside>

        {/* Mobile Sidebar Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden fixed inset-0 z-50 flex">
            <div
              className="fixed inset-0 bg-[#25233A]/40 backdrop-blur-xs transition-opacity"
              onClick={() => setMobileMenuOpen(false)}
            />
            <div className="relative flex-1 flex flex-col max-w-xs w-full bg-white p-6 shadow-2xl z-50">
              <div className="flex items-center justify-between pb-4 border-b border-[#EAE9F1]">
                <span className="font-extrabold text-[#25233A] text-sm">{storeName}</span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1.5 rounded-xl text-[#747287] hover:bg-[#F3F0FF]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav className="mt-4 space-y-1 flex-1 overflow-y-auto">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      end={item.path === '/seller/dashboard' || item.path === '/seller/products'}
                      onClick={() => setMobileMenuOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center space-x-3 px-3.5 py-2.5 rounded-2xl text-xs font-semibold transition-all ${
                          isActive
                            ? 'bg-[#6655C8] text-white'
                            : 'text-[#25233A] hover:bg-[#F3F0FF] hover:text-[#6655C8]'
                        }`
                      }
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.name}</span>
                    </NavLink>
                  );
                })}
              </nav>

              <div className="pt-4 border-t border-[#EAE9F1]">
                {isMerchantSubdomain() ? (
                  <a
                    href={getPublicMarketplaceUrl(`/store/${storeSlug}`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center space-x-2 w-full py-2.5 rounded-xl bg-[#F3F0FF] text-[#6655C8] text-xs font-semibold"
                  >
                    <span>View Public Store</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                ) : (
                  <Link
                    to={`/store/${storeSlug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center space-x-2 w-full py-2.5 rounded-xl bg-[#F3F0FF] text-[#6655C8] text-xs font-semibold"
                  >
                    <span>View Public Store</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Content Viewport */}
        <main className="flex-1 min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
