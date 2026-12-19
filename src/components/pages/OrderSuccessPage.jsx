import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import KadeCeylonLogo from '../brand/KadeCeylonLogo.jsx';
import useDocumentTitle from '../../utils/useDocumentTitle.js';
import {
  CheckCircle2,
  Package,
  Truck,
  ArrowRight,
  Copy,
  Check,
  ShieldCheck
} from 'lucide-react';

export default function OrderSuccessPage() {
  const { orderNumber } = useParams();
  const [copied, setCopied] = useState(false);

  useDocumentTitle(
    'Order Confirmed • Kade Ceylon',
    'Your multi-merchant order has been placed successfully.'
  );

  const handleCopyOrderNumber = async () => {
    if (!orderNumber) return;
    try {
      await navigator.clipboard.writeText(orderNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="py-6 sm:py-10">
      <div className="w-full">
        <div className="max-w-2xl mx-auto bg-white rounded-3xl border border-[#EAE9F1] shadow-sm overflow-hidden">
          {/* Dark Editorial Confirmation Banner */}
          <div className="bg-[#141028] text-white px-6 sm:px-10 py-8 text-center space-y-4">
            <KadeCeylonLogo variant="transparent" size="sm" className="mx-auto" />
            <div className="w-16 h-16 mx-auto rounded-2xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-emerald-300">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <div className="space-y-1.5">
              <span className="text-[11px] font-bold uppercase tracking-widest text-[#DCD6F5]">
                Payment Authorized &amp; Confirmed
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                Thank You for Shopping With Kade Ceylon
              </h1>
              <p className="text-xs sm:text-sm text-white/75 max-w-md mx-auto leading-relaxed">
                Your order has been dispatched to the assigned Sri Lankan merchants for immediate fulfillment.
              </p>
            </div>
          </div>

          {/* Order Reference & Next Steps */}
          <div className="p-6 sm:p-10 space-y-6">
            <div className="rounded-2xl bg-[#F3F0FF]/70 border border-[#DCD6F5] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#6655C8] block">
                  Order Reference Number
                </span>
                <span className="text-lg sm:text-xl font-extrabold text-[#25233A] font-mono">
                  {orderNumber || 'CONFIRMED'}
                </span>
              </div>
              {orderNumber && (
                <button
                  type="button"
                  onClick={handleCopyOrderNumber}
                  className="px-3.5 py-2 rounded-xl bg-white border border-[#DCD6F5] hover:border-[#6655C8] text-xs font-bold text-[#25233A] inline-flex items-center gap-1.5 self-start sm:self-auto"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#15803D]" />
                      <span className="text-[#15803D]">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-[#6655C8]" />
                      <span>Copy Reference</span>
                    </>
                  )}
                </button>
              )}
            </div>

            {/* Fulfillment Timeline Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="rounded-2xl bg-[#F8F8FC] border border-[#EAE9F1] p-4 space-y-1.5">
                <Package className="w-5 h-5 text-[#6655C8]" />
                <h2 className="font-extrabold text-[#25233A]">1. Merchant Packing</h2>
                <p className="text-[#747287] text-[11px] leading-relaxed">
                  Verified sellers prepare and seal each parcel for courier handoff.
                </p>
              </div>
              <div className="rounded-2xl bg-[#F8F8FC] border border-[#EAE9F1] p-4 space-y-1.5">
                <Truck className="w-5 h-5 text-[#D97706]" />
                <h2 className="font-extrabold text-[#25233A]">2. Tracked Dispatch</h2>
                <p className="text-[#747287] text-[11px] leading-relaxed">
                  Monitor real-time courier status directly from My Account Orders.
                </p>
              </div>
              <div className="rounded-2xl bg-[#F8F8FC] border border-[#EAE9F1] p-4 space-y-1.5">
                <ShieldCheck className="w-5 h-5 text-[#15803D]" />
                <h2 className="font-extrabold text-[#25233A]">3. 7-Day Coverage</h2>
                <p className="text-[#747287] text-[11px] leading-relaxed">
                  Return &amp; refund protection stays active after parcel arrival.
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <Link
                to="/account/orders"
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#6655C8] hover:bg-[#5846B7] text-white text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 transition-colors"
              >
                <span>Track Order in My Account</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/products"
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#F8F8FC] hover:bg-[#F3F0FF] border border-[#EAE9F1] hover:border-[#DCD6F5] text-xs sm:text-sm font-extrabold text-[#25233A] text-center transition-colors"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
