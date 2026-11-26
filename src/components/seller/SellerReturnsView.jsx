import { useState, useEffect, useCallback } from 'react';
import sellerPortalService from '../../services/sellerPortalService.js';
import { formatLKR, formatDate } from '../../utils/formatters.js';
import {
  RotateCcw,
  Search,
  Filter,
  Eye,
  CheckCircle2,
  AlertCircle,
  Clock,
  Package,
  ShieldCheck,
  RefreshCw,
  X,
  FileText,
  AlertTriangle,
  Info
} from 'lucide-react';

export default function SellerReturnsView() {
  const [returns, setReturns] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedReturn, setSelectedReturn] = useState(null);

  const fetchReturns = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await sellerPortalService.getReturns();
      const list = Array.isArray(res) ? res : res?.returns || [];
      setReturns(list);
    } catch (err) {
      console.error('Failed to load seller returns:', err);
      setError(err.message || 'Unable to load return requests.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReturns();
  }, [fetchReturns]);

  const filteredReturns = returns.filter((r) => {
    if (statusFilter !== 'ALL' && r.status !== statusFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const rNum = r.returnNumber?.toLowerCase() || '';
      const oNum = r.order?.orderNumber?.toLowerCase() || '';
      const prod = r.product?.title?.toLowerCase() || '';
      return rNum.includes(q) || oNum.includes(q) || prod.includes(q);
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-3xl border border-[#EAE9F1] p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-[#25233A] tracking-tight">
            Customer Returns &amp; Hub Inspections
          </h1>
          <p className="text-xs text-[#747287] mt-1">
            7-day return policy tracking, physical hub inspection outcomes, and commission ledger adjustments.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchReturns}
          className="inline-flex items-center space-x-2 px-3.5 py-2 rounded-xl border border-[#EAE9F1] text-xs font-semibold text-[#747287] hover:bg-[#F8F8FC]"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh</span>
        </button>
      </div>

      {/* Info Notice Box */}
      <div className="p-4 rounded-3xl bg-[#F3F0FF] border border-[#DCD6F5] text-[#25233A] text-xs flex items-start space-x-3">
        <Info className="w-4 h-4 text-[#6655C8] mt-0.5 shrink-0" />
        <div className="space-y-1">
          <span className="font-bold block">Authoritative Inspection &amp; Refund Protection</span>
          <p className="text-[11px] leading-relaxed text-[#747287]">
            All returns are verified at Kade Ceylon&apos;s physical Colombo inspection hub. In cases of approved customer returns, the item price deduction is matched by an immediate reversal of the platform commission, ensuring sellers are never charged commission for refunded merchandise.
          </p>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-3xl border border-[#EAE9F1] p-4 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-[#747287] absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search return reference or order number..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs bg-[#F8F8FC] border border-[#EAE9F1] rounded-2xl text-[#25233A] focus:outline-hidden focus:border-[#6655C8] focus:bg-white"
          />
        </div>

        <div className="w-full sm:w-auto">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full sm:w-auto px-3.5 py-2 text-xs bg-[#F8F8FC] border border-[#EAE9F1] rounded-2xl text-[#25233A] focus:outline-hidden focus:border-[#6655C8] focus:bg-white"
          >
            <option value="ALL">All Return Statuses</option>
            <option value="REQUESTED">Requested by Customer</option>
            <option value="UNDER_REVIEW">Under Review</option>
            <option value="APPROVED">Approved for Hub Return</option>
            <option value="AWAITING_RETURNED_PRODUCT">Awaiting Product</option>
            <option value="PRODUCT_RECEIVED">Received at Hub</option>
            <option value="INSPECTION_COMPLETED">Inspection Completed</option>
            <option value="REFUNDED">Refund Completed</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>
      </div>

      {/* Returns Table */}
      <div className="bg-white rounded-3xl border border-[#EAE9F1] p-6 shadow-xs">
        {isLoading ? (
          <div className="space-y-3 py-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-14 bg-[#F8F8FC] rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : error ? (
          <div className="py-12 text-center text-xs text-rose-600 space-y-2">
            <p>{error}</p>
            <button
              onClick={fetchReturns}
              className="px-3 py-1.5 bg-[#6655C8] text-white rounded-xl font-bold"
            >
              Retry
            </button>
          </div>
        ) : filteredReturns.length === 0 ? (
          <div className="py-16 text-center space-y-3">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-[#F3F0FF] text-[#6655C8] flex items-center justify-center">
              <RotateCcw className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-sm text-[#25233A]">No Returns on File</h3>
            <p className="text-xs text-[#747287] max-w-sm mx-auto">
              Your store currently has zero pending return disputes or hub inspection cases.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8F8FC] text-[#747287] uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="px-4 py-3 rounded-l-xl">Return Ref</th>
                  <th className="px-4 py-3">Order Ref</th>
                  <th className="px-4 py-3">Returned Product</th>
                  <th className="px-4 py-3">Item Value</th>
                  <th className="px-4 py-3">Inspection Status</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3 rounded-r-xl text-right">View Case</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAE9F1]">
                {filteredReturns.map((r) => (
                  <tr key={r._id} className="hover:bg-[#F8F8FC] transition-colors">
                    <td className="px-4 py-3 font-mono font-bold text-[#6655C8]">
                      {r.returnNumber}
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] text-[#25233A]">
                      {r.order?.orderNumber || '—'}
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-bold text-[#25233A] block truncate max-w-xs">
                        {r.product?.title || 'Returned Item'}
                      </span>
                      <span className="text-[11px] text-[#747287]">
                        Reason: {r.reasonCategory || r.reason || 'General return'}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-bold text-[#25233A]">
                      {formatLKR((r.refundAmount || r.product?.sellingPrice || 0) / 100)}
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#F3F0FF] text-[#6655C8]">
                        {r.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[#747287] text-[11px]">
                      {formatDate(r.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedReturn(r)}
                        className="px-3 py-1.5 rounded-xl bg-[#F3F0FF] text-[#6655C8] font-bold text-xs hover:bg-[#DCD6F5]/50"
                      >
                        Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Return Detail Modal */}
      {selectedReturn && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#25233A]/40 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl border border-[#EAE9F1] space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-[#EAE9F1]">
              <div>
                <h3 className="font-extrabold text-sm text-[#25233A]">
                  Return Case #{selectedReturn.returnNumber}
                </h3>
                <p className="text-[11px] text-[#747287]">
                  Order Ref: {selectedReturn.order?.orderNumber || '—'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedReturn(null)}
                className="p-1 rounded-lg text-[#747287] hover:bg-[#F8F8FC]"
              >
                &times;
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="p-3 rounded-2xl bg-[#F8F8FC] border border-[#EAE9F1] space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-[#747287]">Product</span>
                  <span className="font-bold text-[#25233A] truncate max-w-xs">
                    {selectedReturn.product?.title}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#747287]">Customer Reason</span>
                  <span className="font-semibold text-[#25233A]">
                    {selectedReturn.customerNotes || selectedReturn.reason || 'Not specified'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#747287]">Item Refund Value</span>
                  <span className="font-black text-[#25233A]">
                    {formatLKR((selectedReturn.refundAmount || selectedReturn.product?.sellingPrice || 0) / 100)}
                  </span>
                </div>
              </div>

              {/* Hub Inspection Notes */}
              <div className="p-4 rounded-2xl bg-amber-50/60 border border-amber-200 space-y-1.5">
                <span className="font-bold text-amber-900 block text-xs">
                  Physical Hub Inspection Result
                </span>
                <p className="text-[11px] text-amber-800 leading-relaxed">
                  {selectedReturn.inspectionNotes ||
                    'Product currently scheduled for arrival and physical assessment at Kade Ceylon central Colombo hub.'}
                </p>
                {selectedReturn.inspectionCondition && (
                  <div className="text-[10px] text-amber-900 font-semibold pt-1">
                    Condition: {selectedReturn.inspectionCondition}
                  </div>
                )}
              </div>
            </div>

            <div className="pt-2 border-t border-[#EAE9F1] flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedReturn(null)}
                className="px-4 py-2 rounded-xl bg-[#6655C8] text-white text-xs font-bold"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
