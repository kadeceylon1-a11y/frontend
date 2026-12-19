import { useState, useRef, useEffect } from 'react';
import { NavLink, Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { getAdminLoginPath, getPublicMarketplaceUrl, isAdminSubdomain } from '../../utils/portalHost.js';
import KadeCeylonLogo from '../brand/KadeCeylonLogo.jsx';
import {
  LayoutDashboard,
  Store,
  PackageCheck,
  ShoppingBag,
  Landmark,
  BadgeDollarSign,
  Undo2,
  Tag,
  Users,
  ShieldCheck,
  Sliders,
  LogOut,
  ExternalLink,
  Menu,
  X,
  Activity,
  Shield,
  Layers,
  Sparkles,
  Truck,
  Navigation,
  MessageSquare,
  ChevronDown
} from 'lucide-react';

const NAV_ITEMS = [
  { name: 'Dashboard Overview', path: '/admin/dashboard', icon: LayoutDashboard },
  { name: 'Sellers & KYC', path: '/admin/sellers', altPath: '/admin/seller-applications', icon: Store },
  { name: 'Product Moderation', path: '/admin/products', icon: PackageCheck },
  { name: 'Categories & Attributes', path: '/admin/categories', icon: Layers },
  { name: 'Brands Catalogue', path: '/admin/brands', icon: Sparkles },
  { name: 'Orders Command', path: '/admin/orders', icon: ShoppingBag },
  { name: 'Shipment Monitoring', path: '/admin/shipments', icon: Truck },
  { name: 'Courier Partners', path: '/admin/couriers', icon: Navigation },
  { name: 'Financial Command', path: '/admin/finances', icon: Landmark },
  { name: 'Weekly Settlements', path: '/admin/finances/settlements', altPath: '/admin/payouts', icon: BadgeDollarSign },
  { name: 'Customer Accounts', path: '/admin/customers', icon: Users },
  { name: 'Support & Inquiries', path: '/admin/support', icon: MessageSquare },
  { name: 'Returns Management', path: '/admin/returns', icon: Undo2 },
  { name: 'Customer Analytics', path: '/admin/customer-analytics', icon: Activity },
  { name: 'Promotions & Coupons', path: '/admin/promotions', icon: Tag },
  { name: 'Staff & RBAC', path: '/admin/staff', icon: ShieldCheck },
  { name: 'Audit Logs', path: '/admin/audit-logs', icon: Shield },
  { name: 'System Settings', path: '/admin/settings', icon: Sliders }
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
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
    await logout();
    navigate(getAdminLoginPath());
  };

  const isItemActive = (item) => {
    if (item.path === '/admin/finances') {
      return location.pathname.startsWith('/admin/finances') && !location.pathname.startsWith('/admin/finances/settlements');
    }
    if (item.path === '/admin/finances/settlements') {
      return location.pathname.startsWith('/admin/finances/settlements') || location.pathname === '/admin/payouts';
    }
    if (item.path === '/admin/dashboard') {
      return location.pathname === '/admin/dashboard';
    }
    return location.pathname === item.path || (item.altPath && location.pathname === item.altPath) || location.pathname.startsWith(item.path);
  };

  const currentItem =
    NAV_ITEMS.find((item) => isItemActive(item)) || {
      name: 'Command Centre'
    };

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Top Admin Header Bar */}
      <header className="bg-white border border-[#DCD6F5] rounded-3xl p-4 shadow-xs flex items-center justify-between">
        <div className="flex items-center space-x-3 sm:space-x-4">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-xl text-[#747287] hover:bg-[#F3F0FF] hover:text-[#6655C8] transition-colors"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <div className="flex items-center space-x-3">
            <Link to="/admin/dashboard" className="shrink-0">
              <KadeCeylonLogo variant="badge" size="sm" />
            </Link>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-extrabold text-[#25233A] text-sm tracking-tight hidden sm:inline">
                  Command Centre
                </span>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#F3F0FF] text-[#6655C8] border border-[#DCD6F5]">
                  {currentItem.name}
                </span>
              </div>
              <span className="text-[11px] text-[#747287] hidden sm:block">
                Kade Ceylon Operational Administration
              </span>
            </div>
          </div>
        </div>

        {/* Header Right Status Badges */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          <div className="hidden sm:flex items-center space-x-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Database Operational</span>
            <Activity className="w-3.5 h-3.5 text-emerald-600 ml-0.5" />
          </div>

          {isAdminSubdomain() ? (
            <a
              href={getPublicMarketplaceUrl('/')}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden md:inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl border border-[#DCD6F5] text-xs font-semibold text-[#6655C8] bg-[#F3F0FF] hover:bg-[#DCD6F5]/50 transition-all"
              title="Switch to Customer-Facing Marketplace"
            >
              <span>Marketplace</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          ) : (
            <Link
              to="/"
              className="hidden md:inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl border border-[#DCD6F5] text-xs font-semibold text-[#6655C8] bg-[#F3F0FF] hover:bg-[#DCD6F5]/50 transition-all"
              title="Switch to Customer-Facing Marketplace"
            >
              <span>Marketplace</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          )}

          {/* Super Admin Profile Dropdown */}
          <div className="relative pl-2 border-l border-[#DCD6F5]" ref={profileDropdownRef}>
            <button
              type="button"
              onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
              className="flex items-center space-x-2 p-1.5 rounded-2xl hover:bg-[#F3F0FF] transition-all focus:outline-none"
            >
              <div className="w-8 h-8 rounded-xl bg-[#6655C8] text-white font-bold flex items-center justify-center text-xs shadow-xs">
                {user?.name?.[0]?.toUpperCase() || 'A'}
              </div>
              <div className="hidden lg:block text-left">
                <div className="text-xs font-bold text-[#25233A] leading-tight max-w-[110px] truncate">
                  {user?.name || 'Administrator'}
                </div>
                <div className="text-[10px] font-semibold text-[#6655C8] leading-tight">
                  {user?.role === 'SUPER_ADMIN' ? 'Super Admin' : 'Staff Admin'}
                </div>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-[#747287]" />
            </button>

            {/* Profile Dropdown Menu with Scoped Public Access */}
            {profileDropdownOpen && (
              <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-[#DCD6F5] py-2 z-50 animate-fade-in text-xs">
                {/* User Info Header */}
                <div className="px-4 py-2.5 border-b border-[#EAE9F1]">
                  <p className="font-bold text-[#25233A] truncate">{user?.name}</p>
                  <p className="text-[11px] text-[#747287] truncate">{user?.email}</p>
                  <div className="mt-1.5">
                    <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#F3F0FF] text-[#6655C8] border border-[#DCD6F5]">
                      <ShieldCheck className="w-3 h-3 text-[#6655C8]" />
                      <span>{user?.role === 'SUPER_ADMIN' ? 'Super Admin' : 'Admin Staff'}</span>
                    </span>
                  </div>
                </div>

                {/* Scoped Public Access Section */}
                <div className="py-1">
                  <div className="px-4 py-1 text-[10px] font-bold uppercase tracking-wider text-[#747287]">
                    Public Marketplace Access
                  </div>
                  {isAdminSubdomain() ? (
                    <>
                      <a
                        href={getPublicMarketplaceUrl('/')}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => setProfileDropdownOpen(false)}
                        className="flex items-center justify-between px-4 py-2 hover:bg-[#F8F8FC] text-[#25233A] group"
                      >
                        <span className="flex items-center space-x-2">
                          <Store className="w-3.5 h-3.5 text-[#6655C8]" />
                          <span>Marketplace Storefront</span>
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
                        to="/"
                        onClick={() => setProfileDropdownOpen(false)}
                        className="flex items-center justify-between px-4 py-2 hover:bg-[#F8F8FC] text-[#25233A] group"
                      >
                        <span className="flex items-center space-x-2">
                          <Store className="w-3.5 h-3.5 text-[#6655C8]" />
                          <span>Marketplace Storefront</span>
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

                {/* Command Shortcuts Section */}
                <div className="border-t border-[#EAE9F1] py-1">
                  <div className="px-4 py-1 text-[10px] font-bold uppercase tracking-wider text-[#747287]">
                    Command Navigation
                  </div>
                  <Link
                    to="/admin/dashboard"
                    onClick={() => setProfileDropdownOpen(false)}
                    className="flex items-center space-x-2 px-4 py-2 hover:bg-[#F8F8FC] text-[#25233A]"
                  >
                    <LayoutDashboard className="w-3.5 h-3.5 text-[#6655C8]" />
                    <span>Dashboard Overview</span>
                  </Link>
                  <Link
                    to="/admin/sellers"
                    onClick={() => setProfileDropdownOpen(false)}
                    className="flex items-center space-x-2 px-4 py-2 hover:bg-[#F8F8FC] text-[#25233A]"
                  >
                    <Store className="w-3.5 h-3.5 text-[#6655C8]" />
                    <span>Sellers & KYC</span>
                  </Link>
                  <Link
                    to="/admin/staff"
                    onClick={() => setProfileDropdownOpen(false)}
                    className="flex items-center space-x-2 px-4 py-2 hover:bg-[#F8F8FC] text-[#25233A]"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-[#6655C8]" />
                    <span>Staff & RBAC</span>
                  </Link>
                  <Link
                    to="/admin/audit-logs"
                    onClick={() => setProfileDropdownOpen(false)}
                    className="flex items-center space-x-2 px-4 py-2 hover:bg-[#F8F8FC] text-[#25233A]"
                  >
                    <Shield className="w-3.5 h-3.5 text-[#6655C8]" />
                    <span>Audit Logs</span>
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
      </header>

      {/* Main Workspace Body */}
      <div className="flex gap-6 items-start">
        {/* Desktop Sidebar Navigation */}
        <aside className="hidden lg:block w-64 shrink-0">
          <nav className="sticky top-24 space-y-1 bg-white p-3.5 rounded-3xl border border-[#DCD6F5] shadow-xs">
            <div className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-[#747287]">
              Command Navigation
            </div>
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = isItemActive(item);
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={`flex items-center space-x-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    active
                      ? 'bg-[#6655C8] text-white shadow-xs'
                      : 'text-[#747287] hover:bg-[#F3F0FF] hover:text-[#6655C8]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.name}</span>
                </NavLink>
              );
            })}
          </nav>
        </aside>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-black/40 backdrop-blur-xs"
              onClick={() => setMobileMenuOpen(false)}
            />
            <div className="relative w-72 bg-white flex flex-col h-full shadow-2xl z-10">
              <div className="p-4 border-b border-[#DCD6F5] flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <KadeCeylonLogo variant="badge" size="sm" />
                  <span className="font-bold text-xs text-[#25233A]">Command Centre</span>
                </div>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1 rounded-lg text-[#747287] hover:bg-[#F3F0FF]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = isItemActive(item);
                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center space-x-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                        active
                          ? 'bg-[#6655C8] text-white'
                          : 'text-[#747287] hover:bg-[#F3F0FF] hover:text-[#6655C8]'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.name}</span>
                    </NavLink>
                  );
                })}
              </nav>

              <div className="p-3 border-t border-[#DCD6F5]">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center space-x-2 px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 rounded-xl"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Content Outlet */}
        <main className="flex-1 min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
