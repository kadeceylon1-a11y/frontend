import { useParams, Link } from 'react-router-dom';
import useDocumentTitle from '../../utils/useDocumentTitle.js';
import {
  CheckCircle2,
  Package,
  Truck,
  ShieldCheck,
  RefreshCw,
  ShoppingBag
} from 'lucide-react';

export default function OrderSuccessPage() {
  const { orderNumber } = useParams();
  useDocumentTitle('Order Confirmed • Kade Ceylon', 'Your multi-vendor order has been placed successfully.');

  return (
    <div className="max-w-2xl mx-auto py-12 px-4 space-y-8">
      {/* Success Card */}
      <div className="bg-white rounded-3xl border border-[#EAE9F1] p-8 sm:p-10 shadow-xs text-center space-y-6">
        <div className="w-20 h-20 rounded-full bg-emerald-50 border-2 border-emerald-200 text-[#15803D] flex items-center justify-center mx-auto shadow-xs">
          <CheckCircle2 className="w-10 h-10" />
        </div>

        <div className="space-y-2">
          <span className="text-xs font-bold text-[#6655C8] uppercase tracking-wider">
            Payment & Order Confirmed
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#25233A] tracking-tight">
            Thank you for your order!
          </h1>
          <p className="text-xs sm:text-sm text-[#747287] max-w-md mx-auto">
            Your payment was authorized and your order has been dispatched to our verified merchants for packing.
          </p>
        </div>

        {/* Order Reference Box */}
        <div className="p-4 rounded-2xl bg-[#F8F8FC] border border-[#DCD6F5] inline-block text-center max-w-sm w-full">
          <span className="text-[10px] text-[#747287] uppercase tracking-wider block font-semibold">
            Order Reference
          </span>
          <span className="text-base sm:text-lg font-mono font-bold text-[#6655C8] select-all">
            #{orderNumber}
          </span>
        </div>

        {/* Multi-Vendor Courier Notification */}
        <div className="text-left p-5 rounded-2xl bg-[#F3F0FF]/50 border border-[#DCD6F5] space-y-3 text-xs">
          <div className="flex items-center space-x-2 text-[#6655C8] font-bold">
            <Truck className="w-4 h-4" />
            <span>Multi-Vendor Tracked Islandwide Dispatch</span>
          </div>
          <p className="text-[#25233A] leading-relaxed">
            As Kade Ceylon is a curated multi-vendor marketplace, your items may be fulfilled by different specialized merchants across Sri Lanka. You will receive separate SMS and email tracking links for each parcel as it gets dispatched.
          </p>
        </div>

        {/* Guarantees */}
        <div className="grid grid-cols-2 gap-3 text-left pt-2 text-xs">
          <div className="p-3 rounded-xl bg-[#F8F8FC] border border-[#EAE9F1] flex items-start space-x-2.5">
            <RefreshCw className="w-4 h-4 text-[#6655C8] shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-[#25233A] block">7-Day Hub Returns</span>
              <span className="text-[11px] text-[#747287]">
                Eligible for physical inspection & full refund upon receipt.
              </span>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-[#F8F8FC] border border-[#EAE9F1] flex items-start space-x-2.5">
            <ShieldCheck className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-[#25233A] block">Buyer Escrow Protection</span>
              <span className="text-[11px] text-[#747287]">
                Seller payouts are held until delivery satisfaction is confirmed.
              </span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            to="/account/orders"
            className="w-full sm:w-auto px-6 py-3 bg-[#6655C8] hover:bg-[#5846B7] text-white text-xs font-bold rounded-2xl shadow-xs transition-all flex items-center justify-center space-x-2"
          >
            <Package className="w-4 h-4" />
            <span>Track Order in Account</span>
          </Link>

          <Link
            to="/products"
            className="w-full sm:w-auto px-6 py-3 border border-[#DCD6F5] text-[#6655C8] hover:bg-[#F3F0FF] text-xs font-bold rounded-2xl transition-all flex items-center justify-center space-x-2"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Continue Shopping</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
