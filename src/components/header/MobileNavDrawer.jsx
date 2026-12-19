import { useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useMarketplace } from '../../context/MarketplaceContext.jsx';
import { useWishlist } from '../../context/WishlistContext.jsx';
import { useCart } from '../../context/CartContext.jsx';
import {
  SRI_LANKA_PROVINCES,
  SRI_LANKA_DISTRICTS,
  formatSriLankanLocationLabel
} from '../../utils/sriLankaLocations.js';
import { formatLKR } from '../../utils/formatters.js';
import KadeCeylonLogo from '../brand/KadeCeylonLogo.jsx';
import { getCategoryImage, PRODUCT_FALLBACK_IMAGE } from '../../utils/marketplaceAssets.js';
import {
  X,
  Store,
  User,
  Package,
  Heart,
  RefreshCw,
  ShieldCheck,
  Building2,
  MapPin,
  Truck,
  Flame,
  Star,
  LogOut,
  ChevronRight,
  Layers,
  ShoppingCart,
  Navigation,
  Loader2,
  AlertCircle,
  Check
} from 'lucide-react';

export default function MobileNavDrawer({ isOpen, onClose }) {
  const {
    user,
    isAuthenticated,
    isSuperAdmin,
    isAdmin,
    isApprovedSeller,
    sellerStatus,
    logout
  } = useAuth();
  const {
    categoryTree,
    destination,
    updateDestination,
    detectedLocation,
    isDetectingLocation,
    runDeviceLocationDetection,
    confirmDetectedLocation,
    dismissDetectedLocation,
    activeShippingRule
  } = useMarketplace();
  const { wishlistCount } = useWishlist();
  const { itemCount, openCart } = useCart();
  const navigate = useNavigate();
  const dialogRef = useRef(null);

  const handleUseLocation = async () => {
    await runDeviceLocationDetection();
  };

  const pendingSuggestion =
    detectedLocation.status === 'suggested' ? detectedLocation.suggestion : null;
  const gpsNotice =
    detectedLocation.status !== 'idle' &&
    detectedLocation.status !== 'detecting' &&
    detectedLocation.status !== 'suggested' &&
    detectedLocation.status !== 'confirmed_match' &&
    detectedLocation.status !== 'prompt_needed'
      ? detectedLocation.message
      : null;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  const handleLogout = async () => {
    onClose();
    await logout();
    navigate('/login');
  };

  const districts = SRI_LANKA_DISTRICTS[destination.province] || [];

  return (
    <dialog
      ref={dialogRef}
      aria-label="Marketplace navigation drawer"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) {
          onClose();
        }
      }}
      className="fixed inset-0 m-0 p-0 max-w-none max-h-none w-full h-dvh bg-transparent backdrop:bg-black/45 backdrop:backdrop-blur-xs z-50 open:flex"
    >
      <div className="w-[min(86vw,340px)] h-full bg-white shadow-2xl flex flex-col overflow-hidden animate-slide-right">
        {/* Drawer Header */}
        <div className="px-4 py-3.5 bg-[#141028] text-white flex items-center justify-between shrink-0 border-b border-[#322966]">
          <Link to="/" onClick={onClose} className="flex items-center">
            <KadeCeylonLogo variant="transparent" size="sm" />
          </Link>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-5 text-xs">
          {/* Account Banner */}
          {!isAuthenticated ? (
            <div className="p-3.5 rounded-2xl bg-[#F3F0FF] border border-[#DCD6F5] space-y-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-white border border-[#DCD6F5] flex items-center justify-center text-[#6655C8]">
                  <User className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-bold text-[#25233A]">Welcome to Kade Ceylon</p>
                  <p className="text-[11px] text-[#747287]">Sign in for orders &amp; rewards</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to="/login"
                  onClick={onClose}
                  className="py-2 rounded-xl bg-[#6655C8] text-white font-bold text-center"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={onClose}
                  className="py-2 rounded-xl bg-white border border-[#DCD6F5] text-[#6655C8] font-bold text-center"
                >
                  Register
                </Link>
              </div>
            </div>
          ) : (
            <div className="p-3.5 rounded-2xl bg-[#F8F8FC] border border-[#EAE9F1] space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="min-w-0">
                  <p className="font-extrabold text-[#25233A] truncate">{user?.name}</p>
                  <p className="text-[11px] text-[#747287] truncate">{user?.email}</p>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#F3F0FF] text-[#6655C8] border border-[#DCD6F5] shrink-0">
                  {isSuperAdmin ? 'Super Admin' : isAdmin ? 'Admin' : isApprovedSeller ? 'Seller' : 'Customer'}
                </span>
              </div>
            </div>
          )}

          {/* Quick Shortcuts */}
          <div className="grid grid-cols-3 gap-2">
            <Link
              to="/account/orders"
              onClick={onClose}
              className="p-2.5 rounded-xl bg-[#F8F8FC] border border-[#EAE9F1] flex flex-col items-center gap-1 text-center font-semibold text-[#25233A]"
            >
              <Package className="w-4 h-4 text-[#6655C8]" />
              <span className="text-[11px]">Orders</span>
            </Link>
            <Link
              to="/account/wishlist"
              onClick={onClose}
              className="p-2.5 rounded-xl bg-[#F8F8FC] border border-[#EAE9F1] flex flex-col items-center gap-1 text-center font-semibold text-[#25233A]"
            >
              <Heart className="w-4 h-4 text-[#DC2626]" />
              <span className="text-[11px]">Wishlist ({wishlistCount})</span>
            </Link>
            <button
              type="button"
              onClick={() => {
                onClose();
                openCart();
              }}
              className="p-2.5 rounded-xl bg-[#F8F8FC] border border-[#EAE9F1] flex flex-col items-center gap-1 text-center font-semibold text-[#25233A]"
            >
              <ShoppingCart className="w-4 h-4 text-[#6655C8]" />
              <span className="text-[11px]">Cart ({itemCount})</span>
            </button>
          </div>

          {/* Delivery Destination (Sri Lanka Only) */}
          <div className="p-3.5 rounded-2xl bg-[#F8F8FC] border border-[#EAE9F1] space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-bold text-[#25233A] flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#6655C8]" />
                <span>Deliver to: {destination.city || destination.district}, Sri Lanka</span>
              </span>
              <span className="px-2 py-0.5 rounded-lg bg-[#F3F0FF] text-[#6655C8] font-bold text-[10px]">
                LKR (Rs.)
              </span>
            </div>

            <button
              type="button"
              onClick={handleUseLocation}
              disabled={isDetectingLocation}
              className="w-full py-2 px-3 rounded-xl bg-[#F3F0FF] border border-[#DCD6F5] text-[#6655C8] font-bold flex items-center justify-center gap-1.5 text-[11px]"
            >
              {isDetectingLocation ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Navigation className="w-3.5 h-3.5" />}
              <span>{isDetectingLocation ? 'Detecting location...' : 'Use my current location'}</span>
            </button>

            {gpsNotice && (
              <div className="p-2 rounded-xl bg-rose-50 border border-rose-200 text-[#DC2626] text-[11px] font-semibold flex items-start gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>{gpsNotice}</span>
              </div>
            )}

            {pendingSuggestion && (
              <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 space-y-1.5 text-[11px]">
                <p className="font-bold text-[#15803D]">
                  Deliver to: {formatSriLankanLocationLabel(pendingSuggestion)}
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => confirmDetectedLocation()}
                    className="px-2.5 py-1 rounded-lg bg-[#15803D] text-white font-bold inline-flex items-center gap-1"
                  >
                    <Check className="w-3 h-3" />
                    <span>Confirm Location</span>
                  </button>
                  <button
                    type="button"
                    onClick={dismissDetectedLocation}
                    className="text-[#747287] font-semibold"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              <select
                aria-label="Delivery Province"
                value={destination.province}
                onChange={(e) => updateDestination({ province: e.target.value })}
                className="px-2.5 py-2 rounded-xl border border-[#EAE9F1] bg-white text-xs font-semibold text-[#25233A]"
              >
                {SRI_LANKA_PROVINCES.map((prov) => (
                  <option key={prov} value={prov}>
                    {prov}
                  </option>
                ))}
              </select>
              <select
                aria-label="Delivery District"
                value={destination.district}
                onChange={(e) =>
                  updateDestination({ province: destination.province, district: e.target.value })
                }
                className="px-2.5 py-2 rounded-xl border border-[#EAE9F1] bg-white text-xs font-semibold text-[#25233A]"
              >
                {districts.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <input
              type="text"
              aria-label="City or town"
              value={destination.city || ''}
              onChange={(e) => updateDestination({ city: e.target.value })}
              placeholder="City or town (e.g. Weligama)"
              className="w-full px-2.5 py-2 rounded-xl border border-[#EAE9F1] bg-white text-xs font-semibold text-[#25233A]"
            />

            <div className="flex items-center justify-between text-[11px] text-[#747287] pt-0.5">
              <span className="flex items-center gap-1">
                <Truck className="w-3.5 h-3.5 text-[#6655C8]" />
                <span>Base: {formatLKR(activeShippingRule?.baseRate ?? 35000)}</span>
              </span>
              {activeShippingRule?.freeShippingThreshold ? (
                <span className="text-[#15803D] font-bold">
                  Free &gt; {formatLKR(activeShippingRule.freeShippingThreshold)}
                </span>
              ) : null}
            </div>
          </div>

          {/* Marketplace Highlights */}
          <div className="space-y-1.5">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#747287] px-1">
              Marketplace Discovery
            </h3>
            <div className="grid grid-cols-2 gap-2">
              <Link
                to="/products"
                onClick={onClose}
                className="flex items-center gap-2 p-2.5 rounded-xl bg-[#F3F0FF] text-[#6655C8] font-bold"
              >
                <Layers className="w-4 h-4 shrink-0" />
                <span>All Products</span>
              </Link>
              <Link
                to="/products?isFeatured=true"
                onClick={onClose}
                className="flex items-center gap-2 p-2.5 rounded-xl bg-[#F8F8FC] border border-[#EAE9F1] text-[#25233A] font-semibold"
              >
                <Flame className="w-4 h-4 text-[#6655C8] shrink-0" />
                <span>Super Deals</span>
              </Link>
              <Link
                to="/products?sort=-averageRating"
                onClick={onClose}
                className="flex items-center gap-2 p-2.5 rounded-xl bg-[#F8F8FC] border border-[#EAE9F1] text-[#25233A] font-semibold"
              >
                <Star className="w-4 h-4 text-amber-500 shrink-0" />
                <span>Top Rated</span>
              </Link>
              <Link
                to="/customer/returns"
                onClick={onClose}
                className="flex items-center gap-2 p-2.5 rounded-xl bg-[#F8F8FC] border border-[#EAE9F1] text-[#25233A] font-semibold"
              >
                <RefreshCw className="w-4 h-4 text-[#6655C8] shrink-0" />
                <span>7-Day Returns</span>
              </Link>
            </div>
          </div>

          {/* Categories */}
          <div className="space-y-2">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#747287] px-1">
              Departments
            </h3>
            <ul className="space-y-1">
              {categoryTree.map((cat) => (
                <li key={cat._id || cat.slug}>
                  <Link
                    to={`/products?category=${cat.slug}`}
                    onClick={onClose}
                    className="flex items-center justify-between p-2.5 rounded-xl hover:bg-[#F3F0FF] text-[#25233A] font-semibold"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={getCategoryImage(cat)}
                        alt=""
                        onError={(e) => {
                          e.currentTarget.src = PRODUCT_FALLBACK_IMAGE;
                        }}
                        className="w-7 h-7 rounded-lg object-cover border border-[#EAE9F1] shrink-0"
                      />
                      <span className="truncate">{cat.name}</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#747287] shrink-0" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Portal & Account Actions */}
          <div className="border-t border-[#EAE9F1] pt-4 space-y-2">
            {isAdmin && (
              <Link
                to="/admin/dashboard"
                onClick={onClose}
                className="flex items-center gap-2 p-2.5 rounded-xl bg-[#F3F0FF] text-[#6655C8] font-bold"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Admin Command Centre</span>
              </Link>
            )}
            {isApprovedSeller ? (
              <Link
                to="/seller/dashboard"
                onClick={onClose}
                className="flex items-center gap-2 p-2.5 rounded-xl bg-[#F3F0FF] text-[#6655C8] font-bold"
              >
                <Store className="w-4 h-4" />
                <span>Merchant Portal</span>
              </Link>
            ) : (
              <Link
                to={sellerStatus && sellerStatus !== 'NOT_STARTED' ? '/seller/status' : '/seller/onboarding'}
                onClick={onClose}
                className="flex items-center gap-2 p-2.5 rounded-xl bg-[#F8F8FC] border border-[#EAE9F1] text-[#6655C8] font-bold"
              >
                <Building2 className="w-4 h-4" />
                <span>
                  {sellerStatus && sellerStatus !== 'NOT_STARTED'
                    ? 'Seller Application Status'
                    : 'Sell on Kade Ceylon'}
                </span>
              </Link>
            )}

            {isAuthenticated && (
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-2 p-2.5 rounded-xl text-rose-600 hover:bg-rose-50 font-bold"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </dialog>
  );
}
