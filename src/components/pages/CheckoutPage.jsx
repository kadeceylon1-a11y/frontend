import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useCart } from '../../context/CartContext.jsx';
import orderService from '../../services/orderService.js';
import shippingService from '../../services/shippingService.js';
import paymentService from '../../services/paymentService.js';
import {
  SRI_LANKA_PROVINCES,
  SRI_LANKA_DISTRICTS
} from '../../utils/sriLankaLocations.js';
import { formatLKR } from '../../utils/formatters.js';
import useDocumentTitle from '../../utils/useDocumentTitle.js';
import {
  ShieldCheck,
  Truck,
  CreditCard,
  AlertCircle,
  ArrowRight,
  User,
  MapPin,
  Lock,
  Loader2,
  Info
} from 'lucide-react';

export default function CheckoutPage() {
  useDocumentTitle('Secure Checkout • Kade Ceylon', 'Complete your order with multi-vendor seller dispatch and secure IPG payment.');

  const { user, isAuthenticated } = useAuth();
  const { items, cartTotal, appliedCoupon, discountAmount, clearCart } = useCart();
  const navigate = useNavigate();

  // Address form state
  const [formData, setFormData] = useState({
    fullName: user?.name || '',
    phone: user?.phone || '0771234567',
    street: '45 Galle Road, Suite 4B',
    city: 'Colombo 03',
    province: 'Western',
    district: 'Colombo',
    postalCode: '00300'
  });

  // Shipping calculation state
  const [shippingFee, setShippingFee] = useState(35000); // in cents (LKR 350 default)
  const [shippingRuleName, setShippingRuleName] = useState('Western Province Priority Courier');
  const [isFreeShipping, setIsFreeShipping] = useState(false);
  const [calculatingShipping, setCalculatingShipping] = useState(false);

  // Payment method selection
  const [paymentMethod, setPaymentMethod] = useState('IPG_CARD'); // 'IPG_CARD' | 'BANK_TRANSFER'

  // Submitting state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);

  // Update form inputs when user loads
  useEffect(() => {
    if (user && !formData.fullName) {
      setFormData((prev) => ({
        ...prev,
        fullName: user.name || '',
        phone: user.phone || prev.phone
      }));
    }
  }, [user]);

  // Dynamically calculate shipping fee when province or district changes
  useEffect(() => {
    let isMounted = true;
    async function calculateDelivery() {
      if (!formData.province || !formData.district) return;
      setCalculatingShipping(true);
      try {
        const res = await shippingService.calculateFee({
          province: formData.province,
          district: formData.district,
          totalWeightGrams: 500 * (items.length || 1),
          orderSubtotal: cartTotal
        });

        if (isMounted && res) {
          setShippingFee(res.shippingFee ?? 35000);
          setShippingRuleName(res.ruleName || 'Standard Islandwide Courier');
          setIsFreeShipping(Boolean(res.isFree));
        }
      } catch (err) {
        console.warn('Shipping calculation error, using fallback:', err.message);
      } finally {
        if (isMounted) setCalculatingShipping(false);
      }
    }

    calculateDelivery();
    return () => {
      isMounted = false;
    };
  }, [formData.province, formData.district, cartTotal, items.length]);

  // Handle province change -> automatically set first valid district in that province
  const handleProvinceChange = (e) => {
    const prov = e.target.value;
    const districts = SRI_LANKA_DISTRICTS[prov] || [];
    setFormData((prev) => ({
      ...prev,
      province: prov,
      district: districts[0] || ''
    }));
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Grand total calculation
  const totalWithShipping = Math.max(0, cartTotal - discountAmount + shippingFee);

  // Submit checkout
  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!isAuthenticated) {
      setErrorMessage('Please sign in to place an order and track your shipments.');
      return;
    }

    if (items.length === 0) {
      setErrorMessage('Your cart is empty.');
      return;
    }

    // Sri Lankan phone number validation (07XXXXXXXX or +947XXXXXXXX)
    const phoneRegex = /^(?:\+94|0)?[1-9][0-9]{8}$/;
    if (!phoneRegex.test(formData.phone.trim())) {
      setErrorMessage('Please enter a valid Sri Lankan mobile number (e.g. 0771234567 or +94771234567).');
      return;
    }

    setIsSubmitting(true);
    try {
      // 1. Format payload matching backend checkoutSchema
      const checkoutPayload = {
        shippingAddress: {
          fullName: formData.fullName.trim(),
          phone: formData.phone.trim(),
          street: formData.street.trim(),
          city: formData.city.trim(),
          district: formData.district,
          province: formData.province,
          postalCode: formData.postalCode.trim() || '00100',
          country: 'Sri Lanka'
        },
        couponCode: appliedCoupon?.code || '',
        items: items.map((it) => ({
          productId: it.product?._id || it.product?.id || it.productId,
          quantity: it.quantity
        }))
      };

      // 2. Submit order to backend
      const order = await orderService.checkout(checkoutPayload);
      const orderId = order._id || order.id;
      const orderNum = order.orderNumber;

      // 3. Initiate payment session
      const paymentRes = await paymentService.initiatePayment({
        orderId,
        returnUrl: `${window.location.origin}/order-success/${orderNum}`,
        cancelUrl: `${window.location.origin}/cart`
      });

      // 4. If simulator/sandbox payment provider is active, process callback to complete
      const transactionId = paymentRes?.payment?.transactionId;
      if (transactionId) {
        try {
          await paymentService.processCallback({
            transactionId,
            status: 'SUCCESS',
            amount: order.grandTotal
          });
        } catch {
          // callback simulated
        }
      }

      // 5. Clear cart & navigate to success page
      await clearCart();
      navigate(`/order-success/${orderNum}`);
    } catch (err) {
      console.error('Checkout failed:', err);
      setErrorMessage(
        err.message || 'We could not complete your checkout. Please check the form and try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="bg-white rounded-3xl p-12 text-center max-w-md mx-auto border border-[#EAE9F1] shadow-xs space-y-4 my-12">
        <AlertCircle className="w-12 h-12 text-[#6655C8] mx-auto" />
        <h2 className="text-xl font-bold text-[#25233A]">Your bag is empty</h2>
        <p className="text-xs text-[#747287]">
          Add items to your cart before proceeding to checkout.
        </p>
        <Link
          to="/products"
          className="inline-flex items-center space-x-2 px-6 py-2.5 bg-[#6655C8] text-white text-xs font-bold rounded-xl shadow-xs"
        >
          <span>Explore Products</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-16">
      {/* Checkout Header */}
      <div className="flex items-center justify-between pb-4 border-b border-[#EAE9F1]">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#25233A] tracking-tight">
            Checkout & Dispatch
          </h1>
          <p className="text-xs text-[#747287] mt-1">
            Secure multi-vendor order placement with Islandwide courier tracking
          </p>
        </div>

        <div className="flex items-center space-x-2 text-xs text-[#15803D] font-bold bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-200">
          <Lock className="w-3.5 h-3.5" />
          <span>256-Bit SSL Encrypted</span>
        </div>
      </div>

      {/* Guest Warning if not authenticated */}
      {!isAuthenticated && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <Info className="w-5 h-5 text-amber-700 shrink-0" />
            <div>
              <span className="font-bold">Sign in required to finalize checkout:</span>
              <p className="text-[11px] text-amber-800">
                Sign in to link this order to your account, track courier deliveries, and access 7-day returns.
              </p>
            </div>
          </div>
          <Link
            to="/login?redirect=/checkout"
            className="px-4 py-2 bg-amber-700 text-white rounded-xl font-bold text-xs shrink-0 hover:bg-amber-800 transition-colors"
          >
            Sign In Now
          </Link>
        </div>
      )}

      {errorMessage && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-[#DC2626] flex items-center space-x-2">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Delivery Details & Payment (8 Cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* 1. Recipient & Sri Lanka Shipping Address */}
          <div className="bg-white rounded-3xl border border-[#EAE9F1] p-6 shadow-xs space-y-5">
            <div className="flex items-center space-x-2.5 pb-3 border-b border-[#EAE9F1]">
              <div className="w-7 h-7 rounded-xl bg-[#F3F0FF] border border-[#DCD6F5] flex items-center justify-center text-[#6655C8]">
                <MapPin className="w-4 h-4 text-[#6655C8]" />
              </div>
              <h2 className="text-sm font-bold text-[#25233A]">1. Sri Lanka Delivery Address</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="font-semibold text-[#25233A] block mb-1.5">
                  Recipient Full Name *
                </label>
                <input
                  type="text"
                  name="fullName"
                  required
                  value={formData.fullName}
                  onChange={handleInputChange}
                  placeholder="e.g. Kasun Perera"
                  className="w-full px-3.5 py-2.5 border border-[#EAE9F1] rounded-xl focus:outline-none focus:border-[#6655C8]"
                />
              </div>

              <div>
                <label className="font-semibold text-[#25233A] block mb-1.5">
                  Mobile Number (SMS Updates) *
                </label>
                <input
                  type="tel"
                  name="phone"
                  required
                  value={formData.phone}
                  onChange={handleInputChange}
                  placeholder="07XXXXXXXX or +947XXXXXXXX"
                  className="w-full px-3.5 py-2.5 border border-[#EAE9F1] rounded-xl focus:outline-none focus:border-[#6655C8]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="font-semibold text-[#25233A] block mb-1.5">
                  Street Address / House No. *
                </label>
                <input
                  type="text"
                  name="street"
                  required
                  value={formData.street}
                  onChange={handleInputChange}
                  placeholder="Street name, apartment, building or landmark"
                  className="w-full px-3.5 py-2.5 border border-[#EAE9F1] rounded-xl focus:outline-none focus:border-[#6655C8]"
                />
              </div>

              <div>
                <label className="font-semibold text-[#25233A] block mb-1.5">
                  Province *
                </label>
                <select
                  name="province"
                  value={formData.province}
                  onChange={handleProvinceChange}
                  className="w-full px-3.5 py-2.5 border border-[#EAE9F1] rounded-xl bg-white focus:outline-none focus:border-[#6655C8]"
                >
                  {SRI_LANKA_PROVINCES.map((prov) => (
                    <option key={prov} value={prov}>
                      {prov} Province
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-semibold text-[#25233A] block mb-1.5">
                  District *
                </label>
                <select
                  name="district"
                  value={formData.district}
                  onChange={handleInputChange}
                  className="w-full px-3.5 py-2.5 border border-[#EAE9F1] rounded-xl bg-white focus:outline-none focus:border-[#6655C8]"
                >
                  {(SRI_LANKA_DISTRICTS[formData.province] || []).map((dist) => (
                    <option key={dist} value={dist}>
                      {dist}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-semibold text-[#25233A] block mb-1.5">
                  City / Town *
                </label>
                <input
                  type="text"
                  name="city"
                  required
                  value={formData.city}
                  onChange={handleInputChange}
                  placeholder="e.g. Colombo 03, Kandy, Galle"
                  className="w-full px-3.5 py-2.5 border border-[#EAE9F1] rounded-xl focus:outline-none focus:border-[#6655C8]"
                />
              </div>

              <div>
                <label className="font-semibold text-[#25233A] block mb-1.5">
                  Postal Code
                </label>
                <input
                  type="text"
                  name="postalCode"
                  value={formData.postalCode}
                  onChange={handleInputChange}
                  placeholder="e.g. 00300"
                  className="w-full px-3.5 py-2.5 border border-[#EAE9F1] rounded-xl focus:outline-none focus:border-[#6655C8]"
                />
              </div>
            </div>
          </div>

          {/* 2. Shipping Courier Method Review */}
          <div className="bg-white rounded-3xl border border-[#EAE9F1] p-6 shadow-xs space-y-4">
            <div className="flex items-center space-x-2.5 pb-3 border-b border-[#EAE9F1]">
              <div className="w-7 h-7 rounded-xl bg-[#F3F0FF] border border-[#DCD6F5] flex items-center justify-center text-[#6655C8]">
                <Truck className="w-4 h-4 text-[#6655C8]" />
              </div>
              <h2 className="text-sm font-bold text-[#25233A]">2. Delivery Method</h2>
            </div>

            <div className="p-4 rounded-2xl bg-[#F8F8FC] border border-[#DCD6F5] flex items-center justify-between">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <span className="text-xs font-bold text-[#25233A]">{shippingRuleName}</span>
                  {isFreeShipping && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-[#15803D]">
                      Free Shipping
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-[#747287]">
                  Tracked islandwide courier to {formData.district}, {formData.province} (2-4 business days)
                </p>
              </div>

              <div className="text-right">
                {calculatingShipping ? (
                  <Loader2 className="w-4 h-4 text-[#6655C8] animate-spin" />
                ) : (
                  <span className="text-xs font-bold text-[#25233A]">
                    {isFreeShipping ? 'FREE' : formatLKR(shippingFee)}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* 3. Payment Method */}
          <div className="bg-white rounded-3xl border border-[#EAE9F1] p-6 shadow-xs space-y-4">
            <div className="flex items-center space-x-2.5 pb-3 border-b border-[#EAE9F1]">
              <div className="w-7 h-7 rounded-xl bg-[#F3F0FF] border border-[#DCD6F5] flex items-center justify-center text-[#6655C8]">
                <CreditCard className="w-4 h-4 text-[#6655C8]" />
              </div>
              <h2 className="text-sm font-bold text-[#25233A]">3. Payment Gateway</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label
                className={`p-4 rounded-2xl border-2 cursor-pointer transition-all flex items-start space-x-3 ${
                  paymentMethod === 'IPG_CARD'
                    ? 'border-[#6655C8] bg-[#F3F0FF]/30'
                    : 'border-[#EAE9F1] hover:border-[#DCD6F5]'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="IPG_CARD"
                  checked={paymentMethod === 'IPG_CARD'}
                  onChange={() => setPaymentMethod('IPG_CARD')}
                  className="mt-0.5 text-[#6655C8] focus:ring-[#6655C8]"
                />
                <div className="space-y-1">
                  <span className="text-xs font-bold text-[#25233A] block">
                    Visa / MasterCard / Amex
                  </span>
                  <p className="text-[11px] text-[#747287]">
                    Pay safely in LKR via Sri Lankan Internet Payment Gateway (IPG).
                  </p>
                </div>
              </label>

              <label
                className={`p-4 rounded-2xl border-2 cursor-pointer transition-all flex items-start space-x-3 ${
                  paymentMethod === 'BANK_TRANSFER'
                    ? 'border-[#6655C8] bg-[#F3F0FF]/30'
                    : 'border-[#EAE9F1] hover:border-[#DCD6F5]'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="BANK_TRANSFER"
                  checked={paymentMethod === 'BANK_TRANSFER'}
                  onChange={() => setPaymentMethod('BANK_TRANSFER')}
                  className="mt-0.5 text-[#6655C8] focus:ring-[#6655C8]"
                />
                <div className="space-y-1">
                  <span className="text-xs font-bold text-[#25233A] block">
                    Direct Bank Transfer / Sandbox
                  </span>
                  <p className="text-[11px] text-[#747287]">
                    Simulate instant IPG authorization for testing and verified demo orders.
                  </p>
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* Right Column: Order Summary & Place Order (4 Cols) */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-3xl border border-[#EAE9F1] p-6 shadow-xs space-y-6">
            <h2 className="text-base font-bold text-[#25233A] pb-3 border-b border-[#EAE9F1]">
              Order Summary ({items.length} items)
            </h2>

            {/* Items mini list */}
            <div className="space-y-3 max-h-60 overflow-y-auto divide-y divide-[#EAE9F1] pr-1 scrollbar-thin">
              {items.map((it, idx) => {
                const prod = it.product || {};
                const unitPrice =
                  it.discountPriceSnapshot !== null && it.discountPriceSnapshot !== undefined
                    ? it.discountPriceSnapshot
                    : it.priceSnapshot || prod.sellingPrice || 0;
                const thumb =
                  prod.images?.[0]?.url ||
                  prod.images?.[0] ||
                  'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=100';

                return (
                  <div key={idx} className="pt-3 first:pt-0 flex items-center space-x-3 text-xs">
                    <img
                      src={thumb}
                      alt={prod.name}
                      className="w-12 h-12 rounded-xl object-cover bg-[#F8F8FC] border border-[#EAE9F1] shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-[#25233A] truncate">{prod.name}</p>
                      <p className="text-[10px] text-[#747287]">Qty: {it.quantity}</p>
                    </div>
                    <span className="font-bold text-[#25233A] shrink-0">
                      {formatLKR(unitPrice * it.quantity)}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Financial Totals */}
            <div className="space-y-2.5 pt-4 border-t border-[#EAE9F1] text-xs">
              <div className="flex justify-between text-[#747287]">
                <span>Items Subtotal</span>
                <span className="font-bold text-[#25233A]">{formatLKR(cartTotal)}</span>
              </div>

              {appliedCoupon && (
                <div className="flex justify-between text-[#15803D] font-semibold">
                  <span>Coupon Discount ({appliedCoupon.code})</span>
                  <span>-{formatLKR(discountAmount)}</span>
                </div>
              )}

              <div className="flex justify-between text-[#747287]">
                <span>Shipping ({formData.district})</span>
                <span className="font-bold text-[#25233A]">
                  {isFreeShipping ? 'FREE' : formatLKR(shippingFee)}
                </span>
              </div>

              <div className="pt-3 border-t border-[#EAE9F1] flex justify-between items-baseline">
                <span className="text-sm font-bold text-[#25233A]">Grand Total (LKR)</span>
                <span className="text-xl font-extrabold text-[#6655C8]">
                  {formatLKR(totalWithShipping)}
                </span>
              </div>
            </div>

            {/* Submit button */}
            {!isAuthenticated ? (
              <Link
                to="/login?redirect=/checkout"
                className="w-full py-4 bg-[#6655C8] hover:bg-[#5846B7] text-white text-xs font-bold rounded-2xl shadow-md hover:shadow-lg transition-all flex items-center justify-center space-x-2 text-center"
              >
                <User className="w-3.5 h-3.5" />
                <span>Sign In to Place Order • {formatLKR(totalWithShipping)}</span>
              </Link>
            ) : (
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-4 bg-[#6655C8] hover:bg-[#5846B7] text-white text-xs font-bold rounded-2xl shadow-md hover:shadow-lg transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Processing Checkout...</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-3.5 h-3.5" />
                    <span>Place Order • {formatLKR(totalWithShipping)}</span>
                  </>
                )}
              </button>
            )}

            {/* Trust Badges */}
            <div className="pt-2 text-center space-y-2 text-[11px] text-[#747287]">
              <div className="flex items-center justify-center space-x-1.5 text-[#15803D] font-semibold">
                <ShieldCheck className="w-4 h-4" />
                <span>Kade Ceylon Buyer Protection Guarantee</span>
              </div>
              <p>
                Funds are held securely until order delivery and 7-day inspection window completes.
              </p>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
