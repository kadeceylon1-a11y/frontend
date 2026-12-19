import { useState, useEffect, useCallback } from 'react';
import sellerPortalService from '../../services/sellerPortalService.js';
import { formatLKR, formatDate } from '../../utils/formatters.js';
import {
  Truck,
  Package,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  MapPin,
  RefreshCw,
  ExternalLink,
  ChevronRight,
  AlertCircle,
  FileText,
  Boxes
} from 'lucide-react';

export default function SellerShipmentsView() {
  const [shipments, setShipments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [error, setError] = useState(null);
  const [selectedShipment, setSelectedShipment] = useState(null);

  const fetchShipments = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await sellerPortalService.getShipments();
      const list = Array.isArray(res) ? res : res?.shipments || [];
      setShipments(list);
    } catch (err) {
      console.error('Failed to load seller shipments:', err);
      setError(err.message || 'Unable to load shipments from shipping service.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchShipments();
  }, [fetchShipments]);

  const filteredShipments = shipments.filter((s) => {
    if (statusFilter !== 'ALL' && s.status !== statusFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const track = s.trackingNumber?.toLowerCase() || '';
      const courier = s.courierName?.toLowerCase() || '';
      const orderRef = s.order?.orderNumber?.toLowerCase() || '';
      return track.includes(q) || courier.includes(q) || orderRef.includes(q);
    }
    return true;
  });

  const getShipmentStatusBadge = (status) => {
    switch (status) {
      case 'DELIVERED':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
            Delivered
          </span>
        );
      case 'IN_TRANSIT':
      case 'OUT_FOR_DELIVERY':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#F3F0FF] text-[#6655C8] border border-[#DCD6F5]">
            In Transit
          </span>
        );
      case 'PICKED_UP':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#F3F0FF] text-[#6655C8] border border-[#DCD6F5]">
            Courier Picked Up
          </span>
        );
      case 'FAILED_ATTEMPT':
      case 'RETURNED_TO_SELLER':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
            {status}
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-gray-100 text-gray-700">
            {status || 'LABEL_CREATED'}
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-3xl border border-[#EAE9F1] p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-[#25233A] tracking-tight">
            Independent Shipment Dispatches
          </h1>
          <p className="text-xs text-[#747287] mt-1">
            Tracking every seller package dispatched directly to customers across Sri Lanka&apos;s 9 provinces.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchShipments}
          className="inline-flex items-center space-x-2 px-3.5 py-2 rounded-xl border border-[#EAE9F1] text-xs font-semibold text-[#747287] hover:bg-[#F8F8FC]"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Shipments</span>
        </button>
      </div>

      {/* Filter / Search Bar */}
      <div className="bg-white rounded-3xl border border-[#EAE9F1] p-4 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-[#747287] absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search by tracking number, courier, or order..."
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
            <option value="ALL">All Shipment Statuses</option>
            <option value="LABEL_CREATED">Label Created</option>
            <option value="PICKED_UP">Picked Up</option>
            <option value="IN_TRANSIT">In Transit</option>
            <option value="OUT_FOR_DELIVERY">Out for Delivery</option>
            <option value="DELIVERED">Delivered</option>
            <option value="RETURNED_TO_SELLER">Returned</option>
          </select>
        </div>
      </div>

      {/* Shipments Table */}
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
              onClick={fetchShipments}
              className="px-3 py-1.5 bg-[#6655C8] text-white rounded-xl font-bold"
            >
              Retry
            </button>
          </div>
        ) : filteredShipments.length === 0 ? (
          <div className="py-16 text-center space-y-3">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-[#F3F0FF] text-[#6655C8] flex items-center justify-center">
              <Truck className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-sm text-[#25233A]">No Shipments Found</h3>
            <p className="text-xs text-[#747287] max-w-sm mx-auto">
              Once you confirm dispatch on processing orders, independent courier tracking records will be listed here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8F8FC] text-[#747287] uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="px-4 py-3 rounded-l-xl">Tracking Number</th>
                  <th className="px-4 py-3">Order Ref</th>
                  <th className="px-4 py-3">Courier Partner</th>
                  <th className="px-4 py-3">Destination</th>
                  <th className="px-4 py-3">Reimbursed Fee</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 rounded-r-xl text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAE9F1]">
                {filteredShipments.map((s) => (
                  <tr key={s._id} className="hover:bg-[#F8F8FC] transition-colors">
                    <td className="px-4 py-3 font-mono font-bold text-[#6655C8]">
                      {s.trackingNumber || 'PENDING-AWB'}
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] text-[#25233A]">
                      {s.order?.orderNumber || '—'}
                    </td>
                    <td className="px-4 py-3 font-semibold text-[#25233A]">
                      {s.courierName || 'Standard Islandwide'}
                    </td>
                    <td className="px-4 py-3 text-[#747287]">
                      {s.order?.shippingAddress?.district || 'Western'}, Sri Lanka
                    </td>
                    <td className="px-4 py-3 font-bold text-emerald-700">
                      {formatLKR((s.shippingCharge || 35000) / 100)}
                    </td>
                    <td className="px-4 py-3">{getShipmentStatusBadge(s.status)}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedShipment(s)}
                        className="px-3 py-1.5 rounded-xl bg-[#F3F0FF] text-[#6655C8] font-bold text-xs hover:bg-[#DCD6F5]/50"
                      >
                        Timeline
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Shipment Timeline Modal */}
      {selectedShipment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#25233A]/40 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl border border-[#EAE9F1] space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-[#EAE9F1]">
              <div>
                <h3 className="font-extrabold text-sm text-[#25233A]">
                  Shipment Tracking Details
                </h3>
                <p className="text-[11px] text-[#747287] font-mono">
                  AWB: {selectedShipment.trackingNumber || 'PENDING'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedShipment(null)}
                className="p-1 rounded-lg text-[#747287] hover:bg-[#F8F8FC]"
              >
                &times;
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-2xl bg-[#F8F8FC] border border-[#EAE9F1] space-y-1">
                <div className="flex justify-between">
                  <span className="text-[#747287]">Courier Partner</span>
                  <span className="font-bold text-[#25233A]">{selectedShipment.courierName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#747287]">Courier Reimbursement Paid</span>
                  <span className="font-bold text-emerald-700">
                    {formatLKR((selectedShipment.shippingCharge || 35000) / 100)} (100% to seller)
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <span className="font-bold text-[11px] text-[#25233A] uppercase tracking-wider block">
                  Transit Events
                </span>
                <div className="border-l-2 border-[#DCD6F5] ml-2 pl-4 space-y-4 py-1">
                  {(selectedShipment.trackingHistory || [
                    { status: selectedShipment.status || 'SHIPPED', location: 'Merchant Dispatch Warehouse', timestamp: selectedShipment.createdAt }
                  ]).map((event, idx) => (
                    <div key={idx} className="relative text-xs">
                      <div className="absolute -left-[23px] top-1 w-3 h-3 rounded-full bg-[#6655C8] ring-4 ring-white" />
                      <div className="font-bold text-[#25233A]">{event.status}</div>
                      <div className="text-[11px] text-[#747287]">{event.location || 'In Transit'}</div>
                      <div className="text-[10px] text-[#747287] font-mono">
                        {formatDate(event.timestamp || new Date())}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-[#EAE9F1] flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedShipment(null)}
                className="px-4 py-2 rounded-xl bg-[#6655C8] text-white text-xs font-bold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
