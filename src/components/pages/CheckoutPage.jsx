import { useState, useEffect, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useMarketplace } from '../../context/MarketplaceContext.jsx';
import orderService from '../../services/orderService.js';
import paymentService from '../../services/paymentService.js';
import shippingService from '../../services/shippingService.js';
import { formatLKR } from '../../utils/formatters.js';
import {
  SRI_LANKA_PROVINCES,
  SRI_LANKA_DISTRICTS,
  isValidProvinceDistrictPair,
  formatSriLankanLocationLabel
} from '../../utils/sriLankaLocations.js';
import { formatGpsSuggestionText } from '../../utils/sriLankaGeocoder.js';
import { getProductImage, PRODUCT_FALLBACK_IMAGE } from '../../utils/marketplaceAssets.js';
import useDocumentTitle from '../../utils/useDocumentTitle.js';
import {
  MapPin,
  CreditCard,
  ShieldCheck,
  Truck,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ArrowLeft,
  Lock,
  Building2,
  BookmarkCheck,
  Store,
  Navigation,
  Check
} from 'lucide-react';

function loadSavedAddresses(userId) {
  if (!userId) return [];
  try {
    const raw = localStorage.getItem(`kc_saved_addresses_${userId}`);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function CheckoutPage() {
  useDocumentTitle('Checkout • Kade Ceylon', 'Complete your order securely in LKR.');
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const {
    destination,
    detectedLocation,
    isDetectingLocation,
    runDeviceLocationDetection,
    confirmDetectedLocation
  } = useMarketplace();
  const {
    items,
    cartTotal,
    discountAmount,
    finalTotal,
    sellerGroups,
    appliedCoupon,
    clearCart
  } = useCart();

  const savedAddresses = useMemo(
    () => loadSavedAddresses(user?._id || user?.id),
    [user?._id, user?.id]
  );

  const defaultAddr = useMemo(() => {
    return savedAddresses.find((a) => a.isDefault) || savedAddresses[0] || null;
  }, [savedAddresses]);

  const [formData, setFormData] = useState({
    fullName: defaultAddr?.fullName || user?.name || '',
    phone: defaultAddr?.phone || user?.phone || '0771234567',
    street: defaultAddr?.street || destination.street || '45 Galle Road, Suite 4B',
    city: defaultAddr?.city || destination.city || 'Colombo 03',
    locality: defaultAddr?.locality || destination.locality || '',
    province: defaultAddr?.province || destination.province || 'Western',
    district: defaultAddr?.district || destination.district || 'Colombo',
    postalCode: defaultAddr?.postalCode || destination.postalCode || '00300'
  });

  const [saveToAddressBook, setSaveToAddressBook] = useState(false);
  const [localGpsNotice, setLocalGpsNotice] = useState(null);
  const [localGpsSuggestion, setLocalGpsSuggestion] = useState(null);

  // Live backend shipping state
  const [shippingFee, setShippingFee] = useState(35000);
  const [shippingRuleName, setShippingRuleName] = useState('Western Province Priority Courier');
  const [isFreeShipping, setIsFreeShipping] = useState(false);
  const [calculatingShipping, setCalculatingShipping] = useState(false);

  // Payment method state
  const [paymentMethod, setPaymentMethod] = useState('IPG_CARD');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);

  useEffect(() => {
    if (!formData.province || !formData.district || items.length === 0) return;
    let active = true;

    async function computeShipping() {
      setCalculatingShipping(true);
      try {
        const totalWeight = items.reduce((sum, it) => {
          const w = it.product?.weightGrams || 500;
          return sum + w * (it.quantity || 1);
        }, 0);

        const res = await shippingService.calculateFee({
          province: formData.province,
          district: formData.district,
          totalWeightGrams: totalWeight,
          orderSubtotal: finalTotal
        });

        if (!active) return;
        setShippingFee(res?.shippingFee ?? 35000);
        setIsFreeShipping(Boolean(res?.isFree));
        setShippingRuleName(res?.ruleName || 'Islandwide Express Courier');
      } catch {
        if (active) {
          setShippingFee(35000);
          setIsFreeShipping(false);
        }
      } finally {
        if (active) setCalculatingShipping(false);
      }
    }

    computeShipping();
    return () => {
      active = false;
    };
  }, [formData.province, formData.district, finalTotal, items]);

  const districtsForProvince = SRI_LANKA_DISTRICTS[formData.province] || [];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      if (name === 'province') {
        const firstDist = (SRI_LANKA_DISTRICTS[value] || ['Colombo'])[0];
        return { ...prev, province: value, district: firstDist };
      }
      return { ...prev, [name]: value };
    });
  };

  const applySavedAddress = (addr) => {
    setFormData({
      fullName: addr.fullName || '',
      phone: addr.phone || '',
      street: addr.street || '',
      city: addr.city || '',
      locality: addr.locality || '',
      province: addr.province || 'Western',
      district: addr.district || 'Colombo',
      postalCode: addr.postalCode || '00100'
    });
    setLocalGpsSuggestion(null);
    setLocalGpsNotice(null);
  };

  const handleUseCurrentLocation = async () => {
    setLocalGpsNotice(null);
    setLocalGpsSuggestion(null);
    const result = await runDeviceLocationDetection();

    if (result?.status === 'suggested' && result.suggestion) {
      setLocalGpsSuggestion(result.suggestion);
    } else if (result?.message) {
      setLocalGpsNotice(result.message);
    }
  };

  const activeGpsSuggestion =
    localGpsSuggestion || (detectedLocation.status === 'suggested' ? detectedLocation.suggestion : null);
  const activeGpsNotice =
    localGpsNotice ||
    (detectedLocation.status === 'outside_lk' ||
    detectedLocation.status === 'permission_denied' ||
    detectedLocation.status === 'unavailable' ||
    detectedLocation.status === 'timeout' ||
    detectedLocation.status === 'geocode_failed' ||
    detectedLocation.status === 'stale_coordinates'
      ? detectedLocation.message
      : null);

  const handleConfirmGpsSuggestion = () => {
    if (!activeGpsSuggestion) return;
    const confirmedProvince = activeGpsSuggestion.province || 'Western';
    const confirmedDistrict = activeGpsSuggestion.district || 'Colombo';
    const confirmedCity = activeGpsSuggestion.city || confirmedDistrict;
    const confirmedLocality = activeGpsSuggestion.locality || '';
    const confirmedPostal = activeGpsSuggestion.postalCode || formData.postalCode || '';

    setFormData((prev) => ({
      ...prev,
      province: confirmedProvince,
      district: confirmedDistrict,
      city: confirmedCity,
      locality: confirmedLocality,
      postalCode: confirmedPostal
    }));
    confirmDetectedLocation({
      province: confirmedProvince,
      district: confirmedDistrict,
      city: confirmedCity,
      locality: confirmedLocality,
      postalCode: confirmedPostal
    });
    setLocalGpsSuggestion(null);
    setLocalGpsNotice(null);
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!isAuthenticated) {
      setErrorMessage('Please sign in to place an order and track your shipments.');
      return;
    }

    if (items.length === 0) {
      setErrorMessage('Your bag is empty.');
      return;
    }

    const phoneRegex = /^(?:\+94|0)?[1-9][0-9]{8}$/;
    if (!phoneRegex.test(formData.phone.trim())) {
      setErrorMessage(
        'Please enter a valid Sri Lankan mobile number (e.g. 0771234567 or +94771234567).'
      );
      return;
    }

    if (!isValidProvinceDistrictPair(formData.province, formData.district)) {
      setErrorMessage(
        `Please select a valid Sri Lankan district within ${formData.province} Province.`
      );
      return;
    }

    const trimmedPostal = formData.postalCode.trim();
    if (trimmedPostal && !/^\d{5}$/.test(trimmedPostal)) {
      setErrorMessage('Postal code must be a valid 5-digit Sri Lankan postal code.');
      return;
    }

    if (saveToAddressBook && (user?._id || user?.id)) {
      try {
        const key = `kc_saved_addresses_${user._id || user.id}`;
        const existing = loadSavedAddresses(user._id || user.id);
        const newEntry = {
          id: `addr-${Date.now()}`,
          label: `${formData.city} Address`,
          ...formData,
          country: 'Sri Lanka',
          countryCode: 'LK',
          isDefault: existing.length === 0
        };
        localStorage.setItem(key, JSON.stringify([newEntry, ...existing].slice(0, 6)));
      } catch {
        // non-blocking
      }
    }

    setIsSubmitting(true);
    try {
      const checkoutPayload = {
        shippingAddress: {
          fullName: formData.fullName.trim(),
          phone: formData.phone.trim(),
          street: formData.street.trim(),
          city: formData.city.trim(),
          locality: formData.locality.trim(),
          district: formData.district,
          province: formData.province,
          postalCode: trimmedPostal || '00100',
          country: 'Sri Lanka',
          countryCode: 'LK'
        },
        couponCode: appliedCoupon?.code || '',
        items: items.map((it) => ({
          productId: it.product?._id || it.product?.id || it.productId,
          quantity: it.quantity
        }))
      };

      const order = await orderService.checkout(checkoutPayload);
      const orderId = order._id || order.id;
      const orderNum = order.orderNumber;

      const paymentRes = await paymentService.initiatePayment({
        orderId,
        returnUrl: `${window.location.origin}/order-success/${orderNum}`,
        cancelUrl: `${window.location.origin}/cart`
      });

      const transactionId = paymentRes?.payment?.transactionId;
      if (transactionId) {
        try {
          await paymentService.processCallback({
            transactionId,
            status: 'SUCCESS',
            amount: order.grandTotal
          });
        } catch {
          // sandbox callback fallback
        }
      }

      await clearCart();
      navigate(`/order-success/${orderNum}`);
    } catch (err) {
      console.error('Checkout failed:', err);
      setErrorMessage(
        err.message || 'We could not complete your checkout. Please verify the details and retry.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="py-10 sm:py-14">
        <div className="w-full">
          <div className="bg-white rounded-3xl p-10 text-center max-w-md mx-auto border border-[#EAE9F1] shadow-xs space-y-4">
            <AlertCircle className="w-12 h-12 text-[#6655C8] mx-auto" />
            <h1 className="text-xl font-extrabold text-[#25233A]">Your Shopping Bag Is Empty</h1>
            <p className="text-xs text-[#747287]">
              Add products to your bag before proceeding to multi-merchant checkout.
            </p>
            <Link
              to="/products"
              className="inline-flex px-6 py-2.5 bg-[#6655C8] hover:bg-[#5846B7] text-white text-xs font-extrabold rounded-xl transition-colors"
            >
              Browse Marketplace
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const calculatedGrandTotal = finalTotal + shippingFee;

  return (
    <div className="py-4 pb-10">
      <div className="w-full space-y-6">
        {/* Header & 3-Step Checkout Indicator */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/cart')}
              aria-label="Back to shopping bag"
              className="p-2.5 rounded-xl bg-white border border-[#EAE9F1] hover:border-[#6655C8] text-[#747287] hover:text-[#6655C8] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#25233A] tracking-tight">
                Secure Marketplace Checkout
              </h1>
              <p className="text-xs text-[#747287]">
                All-Island Express Delivery &amp; Protected Escrow Payment in LKR
              </p>
            </div>
          </div>

          {/* 3-Step Bar */}
          <div className="flex items-center gap-2 text-[11px] font-bold">
            <span className="px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-[#15803D]">
              1. Bag Ready
            </span>
            <span className="text-[#747287]">→</span>
            <span className="px-3 py-1.5 rounded-full bg-[#6655C8] text-white">
              2. Delivery &amp; Payment
            </span>
            <span className="text-[#747287]">→</span>
            <span className="px-3 py-1.5 rounded-full bg-white border border-[#EAE9F1] text-[#747287]">
              3. Confirmation
            </span>
          </div>
        </div>

        {/* Auth Sign-In Reminder */}
        {!isAuthenticated && (
          <div className="bg-[#FFFBF5] border border-[#FDE68A] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-[#D97706] shrink-0 mt-0.5" />
              <div>
                <h2 className="text-sm font-extrabold text-[#25233A]">
                  Sign In Required to Place Your Order
                </h2>
                <p className="text-xs text-[#747287] mt-0.5">
                  Your shopping bag stays preserved while you authenticate.
                </p>
              </div>
            </div>
            <Link
              to="/login"
              className="px-5 py-2.5 rounded-xl bg-[#6655C8] hover:bg-[#5846B7] text-white text-xs font-extrabold text-center shrink-0"
            >
              Sign In to Complete Order
            </Link>
          </div>
        )}

        {errorMessage && (
          <div
            role="alert"
            className="bg-rose-50 border border-rose-200 text-[#DC2626] p-4 rounded-2xl flex items-center gap-3 text-xs sm:text-sm font-semibold"
          >
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 8 Cols: Saved Address Picker + Shipping Form + Payment */}
          <div className="lg:col-span-8 space-y-6">
            {/* Address Card */}
            <section className="bg-white rounded-2xl border border-[#EAE9F1] p-5 sm:p-7 shadow-xs space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#EAE9F1]">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#F3F0FF] border border-[#DCD6F5] flex items-center justify-center text-[#6655C8]">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base sm:text-lg font-extrabold text-[#25233A]">
                      1. Delivery Destination (Sri Lanka Only)
                    </h2>
                    <p className="text-xs text-[#747287]">
                      Delivering across all 9 provinces &amp; 25 districts in Sri Lanka ({formatSriLankanLocationLabel(formData)})
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleUseCurrentLocation}
                  disabled={isDetectingLocation}
                  className="px-3.5 py-2 rounded-xl bg-[#F3F0FF] hover:bg-[#EAE5FF] border border-[#DCD6F5] text-[#6655C8] text-xs font-extrabold inline-flex items-center gap-1.5 disabled:opacity-60"
                >
                  {isDetectingLocation ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Detecting GPS...</span>
                    </>
                  ) : (
                    <>
                      <Navigation className="w-3.5 h-3.5" />
                      <span>Use my current location</span>
                    </>
                  )}
                </button>
              </div>

              {activeGpsNotice && (
                <div
                  role="alert"
                  className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-[#DC2626] text-xs font-semibold flex items-start gap-2"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{activeGpsNotice}</span>
                </div>
              )}

              {activeGpsSuggestion && (
                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 space-y-2 text-xs">
                  <div className="flex items-start gap-2 text-[#15803D]">
                    <Check className="w-4 h-4 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-extrabold">Detected Device Location</p>
                      <p className="text-[#25233A] font-semibold">
                        {formatGpsSuggestionText(activeGpsSuggestion)}
                      </p>
                      <p className="text-[11px] text-[#747287]">
                        Confirm to pre-fill province, district, city, locality and postal code. Always verify and complete your street and building address below.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleConfirmGpsSuggestion}
                      className="px-3.5 py-1.5 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white font-bold"
                    >
                      Confirm Suggested Location
                    </button>
                    <button
                      type="button"
                      onClick={() => setLocalGpsSuggestion(null)}
                      className="px-2.5 py-1.5 rounded-lg text-[#747287] hover:text-[#25233A] font-semibold"
                    >
                      Keep Current Fields
                    </button>
                  </div>
                </div>
              )}

              {/* Saved Addresses Quick-Pick */}
              {savedAddresses.length > 0 && (
                <div className="space-y-2">
                  <span className="text-[11px] font-bold text-[#747287] uppercase tracking-wider flex items-center gap-1.5">
                    <BookmarkCheck className="w-3.5 h-3.5 text-[#6655C8]" />
                    Quick-Select Saved Address
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {savedAddresses.map((addr) => (
                      <button
                        key={addr.id}
                        type="button"
                        onClick={() => applySavedAddress(addr)}
                        className="px-3 py-2 rounded-xl bg-[#F8F8FC] hover:bg-[#F3F0FF] border border-[#EAE9F1] hover:border-[#6655C8] text-left text-xs transition-colors"
                      >
                        <span className="font-bold text-[#25233A] block">
                          {addr.label || addr.city}
                        </span>
                        <span className="text-[10px] text-[#747287]">
                          {addr.street}, {addr.district}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
                <div>
                  <label htmlFor="chk-fullName" className="block font-bold text-[#25233A] mb-1.5">
                    Recipient Full Name <span className="text-[#DC2626]">*</span>
                  </label>
                  <input
                    id="chk-fullName"
                    type="text"
                    name="fullName"
                    autoComplete="name"
                    required
                    value={formData.fullName}
                    onChange={handleInputChange}
                    placeholder="e.g. Kasun Perera"
                    className="w-full px-3.5 py-2.5 bg-[#F8F8FC] border border-[#EAE9F1] rounded-xl focus:outline-none focus:bg-white focus:border-[#6655C8]"
                  />
                </div>

                <div>
                  <label htmlFor="chk-phone" className="block font-bold text-[#25233A] mb-1.5">
                    Mobile Phone (Sri Lanka) <span className="text-[#DC2626]">*</span>
                  </label>
                  <input
                    id="chk-phone"
                    type="tel"
                    name="phone"
                    autoComplete="tel"
                    required
                    value={formData.phone}
                    onChange={handleInputChange}
                    placeholder="0771234567"
                    className="w-full px-3.5 py-2.5 bg-[#F8F8FC] border border-[#EAE9F1] rounded-xl focus:outline-none focus:bg-white focus:border-[#6655C8]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="chk-street" className="block font-bold text-[#25233A] mb-1.5">
                    Street Address &amp; Apartment <span className="text-[#DC2626]">*</span>
                  </label>
                  <input
                    id="chk-street"
                    type="text"
                    name="street"
                    autoComplete="street-address"
                    required
                    value={formData.street}
                    onChange={handleInputChange}
                    placeholder="House No, Street Name, Lane"
                    className="w-full px-3.5 py-2.5 bg-[#F8F8FC] border border-[#EAE9F1] rounded-xl focus:outline-none focus:bg-white focus:border-[#6655C8]"
                  />
                </div>

                <div>
                  <label htmlFor="chk-province" className="block font-bold text-[#25233A] mb-1.5">
                    Province <span className="text-[#DC2626]">*</span>
                  </label>
                  <select
                    id="chk-province"
                    name="province"
                    value={formData.province}
                    onChange={handleInputChange}
                    className="w-full px-3.5 py-2.5 bg-[#F8F8FC] border border-[#EAE9F1] rounded-xl focus:outline-none focus:bg-white focus:border-[#6655C8]"
                  >
                    {SRI_LANKA_PROVINCES.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="chk-district" className="block font-bold text-[#25233A] mb-1.5">
                    District <span className="text-[#DC2626]">*</span>
                  </label>
                  <select
                    id="chk-district"
                    name="district"
                    value={formData.district}
                    onChange={handleInputChange}
                    className="w-full px-3.5 py-2.5 bg-[#F8F8FC] border border-[#EAE9F1] rounded-xl focus:outline-none focus:bg-white focus:border-[#6655C8]"
                  >
                    {districtsForProvince.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="chk-city" className="block font-bold text-[#25233A] mb-1.5">
                    City / Town <span className="text-[#DC2626]">*</span>
                  </label>
                  <input
                    id="chk-city"
                    type="text"
                    name="city"
                    autoComplete="address-level2"
                    required
                    value={formData.city}
                    onChange={handleInputChange}
                    placeholder="e.g. Nugegoda"
                    className="w-full px-3.5 py-2.5 bg-[#F8F8FC] border border-[#EAE9F1] rounded-xl focus:outline-none focus:bg-white focus:border-[#6655C8]"
                  />
                </div>

                <div>
                  <label htmlFor="chk-locality" className="block font-bold text-[#25233A] mb-1.5">
                    Locality / Neighbourhood
                  </label>
                  <input
                    id="chk-locality"
                    type="text"
                    name="locality"
                    value={formData.locality}
                    onChange={handleInputChange}
                    placeholder="e.g. Kollupitiya / Town Centre"
                    className="w-full px-3.5 py-2.5 bg-[#F8F8FC] border border-[#EAE9F1] rounded-xl focus:outline-none focus:bg-white focus:border-[#6655C8]"
                  />
                </div>

                <div>
                  <label htmlFor="chk-postalCode" className="block font-bold text-[#25233A] mb-1.5">
                    Postal Code (Sri Lanka)
                  </label>
                  <input
                    id="chk-postalCode"
                    type="text"
                    name="postalCode"
                    inputMode="numeric"
                    maxLength={5}
                    autoComplete="postal-code"
                    value={formData.postalCode}
                    onChange={handleInputChange}
                    placeholder="e.g. 00300"
                    className="w-full px-3.5 py-2.5 bg-[#F8F8FC] border border-[#EAE9F1] rounded-xl focus:outline-none focus:bg-white focus:border-[#6655C8]"
                  />
                </div>

                <div>
                  <span className="block font-bold text-[#25233A] mb-1.5">Country</span>
                  <div className="w-full px-3.5 py-2.5 bg-[#F8F8FC] border border-[#EAE9F1] rounded-xl text-[#25233A] font-semibold">
                    Sri Lanka (LK Only · LKR / Rs.)
                  </div>
                </div>
              </div>

              {isAuthenticated && (
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#747287] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={saveToAddressBook}
                    onChange={(e) => setSaveToAddressBook(e.target.checked)}
                    className="rounded border-[#DCD6F5] text-[#6655C8] focus:ring-[#6655C8]"
                  />
                  <span>Save this address to my Kade Ceylon Address Book</span>
                </label>
              )}
            </section>

            {/* Parcel & Seller Breakdown Card */}
            <section className="bg-white rounded-2xl border border-[#EAE9F1] p-5 sm:p-7 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-extrabold text-[#25233A]">
                  2. Merchant Parcels ({sellerGroups.length})
                </h2>
                <span className="text-xs font-semibold text-[#6655C8] flex items-center gap-1.5">
                  <Truck className="w-4 h-4" />
                  {shippingRuleName}
                </span>
              </div>

              <div className="space-y-3">
                {sellerGroups.map((grp) => (
                  <div
                    key={grp.sellerId}
                    className="rounded-xl bg-[#F8F8FC] border border-[#EAE9F1] p-3.5 space-y-2.5"
                  >
                    <div className="flex items-center justify-between text-xs font-extrabold text-[#25233A]">
                      <span className="flex items-center gap-1.5">
                        <Store className="w-3.5 h-3.5 text-[#6655C8]" />
                        {grp.sellerName}
                      </span>
                      <span className="tabular-nums">{formatLKR(grp.subtotal)}</span>
                    </div>

                    <div className="space-y-2">
                      {grp.items.map((it, idx) => {
                        const p = it.product || {};
                        const unit =
                          it.discountPriceSnapshot ??
                          it.priceSnapshot ??
                          p.discountPrice ??
                          p.sellingPrice ??
                          0;
                        return (
                          <div key={p._id || idx} className="flex items-center gap-3 text-xs">
                            <img
                              src={getProductImage(p)}
                              alt={p.name || 'Item'}
                              onError={(e) => {
                                e.currentTarget.src = PRODUCT_FALLBACK_IMAGE;
                              }}
                              className="w-10 h-10 rounded-lg object-cover border border-[#EAE9F1]"
                            />
                            <span className="flex-1 font-semibold text-[#25233A] truncate">
                              {p.name}
                            </span>
                            <span className="text-[#747287] tabular-nums">×{it.quantity}</span>
                            <span className="font-bold text-[#25233A] tabular-nums">
                              {formatLKR(unit * it.quantity)}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Payment Selection Card */}
            <section className="bg-white rounded-2xl border border-[#EAE9F1] p-5 sm:p-7 shadow-xs space-y-5">
              <div className="flex items-center gap-3 pb-4 border-b border-[#EAE9F1]">
                <div className="w-10 h-10 rounded-xl bg-[#F3F0FF] border border-[#DCD6F5] flex items-center justify-center text-[#6655C8]">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base sm:text-lg font-extrabold text-[#25233A]">
                    3. Settlement Method
                  </h2>
                  <p className="text-xs text-[#747287]">
                    Encrypted LKR gateway with protected marketplace escrow
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('IPG_CARD')}
                  className={`p-4 rounded-2xl border text-left transition-all ${
                    paymentMethod === 'IPG_CARD'
                      ? 'border-[#6655C8] bg-[#F3F0FF]/60 ring-2 ring-[#6655C8]/20'
                      : 'border-[#EAE9F1] hover:border-[#DCD6F5]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-extrabold text-[#25233A] flex items-center gap-2">
                      <CreditCard className="w-4 h-4 text-[#6655C8]" />
                      <span>Online Card / Digital Wallet</span>
                    </span>
                    {paymentMethod === 'IPG_CARD' && (
                      <CheckCircle2 className="w-4 h-4 text-[#6655C8]" />
                    )}
                  </div>
                  <p className="text-[11px] text-[#747287]">
                    Visa, Mastercard, Amex &amp; LankaQR instant authorization.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('BANK_TRANSFER')}
                  className={`p-4 rounded-2xl border text-left transition-all ${
                    paymentMethod === 'BANK_TRANSFER'
                      ? 'border-[#6655C8] bg-[#F3F0FF]/60 ring-2 ring-[#6655C8]/20'
                      : 'border-[#EAE9F1] hover:border-[#DCD6F5]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-extrabold text-[#25233A] flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-[#6655C8]" />
                      <span>Bank Transfer / CEFTS</span>
                    </span>
                    {paymentMethod === 'BANK_TRANSFER' && (
                      <CheckCircle2 className="w-4 h-4 text-[#6655C8]" />
                    )}
                  </div>
                  <p className="text-[11px] text-[#747287]">
                    Direct LKR bank clearing via SLIPS or CEFTS settlement.
                  </p>
                </button>
              </div>
            </section>
          </div>

          {/* Right 4 Cols: Sticky Final Settlement Summary */}
          <aside className="lg:col-span-4 lg:sticky lg:top-28">
            <div className="bg-white rounded-2xl border border-[#EAE9F1] p-5 sm:p-6 shadow-xs space-y-5">
              <h2 className="text-base font-extrabold text-[#25233A]">Settlement Breakdown</h2>

              <div className="space-y-2.5 text-xs">
                <div className="flex justify-between text-[#747287]">
                  <span>Merchandise Subtotal</span>
                  <span className="font-bold text-[#25233A] tabular-nums">
                    {formatLKR(cartTotal)}
                  </span>
                </div>

                {discountAmount > 0 && (
                  <div className="flex justify-between text-[#15803D]">
                    <span>Voucher Discount ({appliedCoupon?.code})</span>
                    <span className="font-bold tabular-nums">-{formatLKR(discountAmount)}</span>
                  </div>
                )}

                <div className="flex justify-between text-[#747287]">
                  <span>Islandwide Courier</span>
                  {calculatingShipping ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-[#6655C8]" />
                  ) : isFreeShipping || shippingFee === 0 ? (
                    <span className="font-extrabold text-[#15803D]">FREE</span>
                  ) : (
                    <span className="font-bold text-[#25233A] tabular-nums">
                      {formatLKR(shippingFee)}
                    </span>
                  )}
                </div>

                <div className="pt-3 border-t border-[#EAE9F1] flex items-baseline justify-between">
                  <span className="text-sm font-extrabold text-[#25233A]">Total Payable</span>
                  <span className="text-xl font-extrabold text-[#6655C8] tabular-nums">
                    {formatLKR(calculatedGrandTotal)}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting || !isAuthenticated}
                className="w-full py-3.5 rounded-xl bg-[#6655C8] hover:bg-[#5846B7] disabled:opacity-50 text-white text-sm font-extrabold flex items-center justify-center gap-2 shadow-sm transition-colors"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Processing Order...</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    <span>Confirm &amp; Pay {formatLKR(calculatedGrandTotal)}</span>
                  </>
                )}
              </button>

              <div className="rounded-xl bg-[#F3F0FF]/60 border border-[#DCD6F5] p-3 text-[11px] text-[#25233A] flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />
                <span>
                  Payments are safeguarded in Kade Ceylon escrow until islandwide courier handoff is verified.
                </span>
              </div>
            </div>
          </aside>
        </form>
      </div>
    </div>
  );
}
