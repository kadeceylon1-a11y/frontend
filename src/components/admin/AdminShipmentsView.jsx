import { useState, useEffect } from 'react';
import {
  Truck,
  Search,
  Filter,
  RefreshCw,
  AlertTriangle,
  Clock,
  CheckCircle2,
  XCircle,
  ExternalLink,
  MapPin,
  Store,
  Calendar,
  X,
  History,
  ShieldAlert
} from 'lucide-react';
import adminService from '../../services/adminService.js';
import { formatLKR, formatDateTime } from '../../utils/formatters.js';

export default function AdminShipmentsView({ onShowToast }) {
  const [shipments, setShipments] = useState([]);
  const [counts, setCounts] = useState({
    TOTAL: 0,
    PENDING: 0,
    DISPATCHED: 0,
    IN_TRANSIT: 0,
    OUT_FOR_DELIVERY: 0,
    DELIVERED: 0,
    FAILED: 0,
    RETURNED: 0,
    DELAYED: 0
  });
  const [meta, setMeta] = useState({ page: 1, limit: 15, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [courier, setCourier] = useState('');
  const [status, setStatus] = useState('');
  const [isDelayedOnly, setIsDelayedOnly] = useState(false);
  const [page, setPage] = useState(1);

  // Active Shipment for Status Tracking Modal
  const [selectedShipment, setSelectedShipment] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  // Status Update Form State
  const [newStatus, setNewStatus] = useState('');
  const [eventLocation, setEventLocation] = useState('');
  const [eventNotes, setEventNotes] = useState('');
  const [mandatoryReason, setMandatoryReason] = useState('');

  const fetchShipments = async () => {
    try {
      setLoading(true);
      const params = {
        page,
        limit: 15
      };
      if (search.trim()) params.search = search.trim();
      if (courier) params.courier = courier;
      if (status) params.status = status;
      if (isDelayedOnly) params.isDelayed = 'true';

      const res = await adminService.listShipments(params);
      setShipments(res.data?.shipments || []);
      if (res.data?.counts) setCounts(res.data.counts);
      if (res.meta) setMeta(res.meta);
    } catch (err) {
      onShowToast?.(err.response?.data?.message || 'Failed to fetch shipments', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchShipments();
  }, [page, status, courier, isDelayedOnly]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchShipments();
  };

  const handleOpenModal = async (shipment) => {
    try {
      setModalLoading(true);
      setSelectedShipment(shipment);
      const details = await adminService.getShipmentDetails(shipment._id);
      setSelectedShipment(details);
      setNewStatus(details.status);
      setEventLocation('');
      setEventNotes('');
      setMandatoryReason('');
    } catch (err) {
      onShowToast?.(err.response?.data?.message || 'Failed to load tracking history', 'error');
    } finally {
      setModalLoading(false);
    }
  };

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    if (!mandatoryReason || mandatoryReason.trim().length < 5) {
      onShowToast?.('A mandatory reason of at least 5 characters is required for audit recording', 'error');
      return;
    }

    try {
      setActionLoading(true);
      const updated = await adminService.updateShipmentStatus(selectedShipment._id, {
        status: newStatus,
        location: eventLocation.trim(),
        notes: eventNotes.trim(),
        reason: mandatoryReason.trim()
      });
      onShowToast?.(`Shipment tracking updated to ${newStatus}`);
      setSelectedShipment(updated);
      fetchShipments();
    } catch (err) {
      onShowToast?.(err.response?.data?.message || 'Failed to update tracking', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusBadge = (s) => {
    switch (s) {
      case 'DELIVERED':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'OUT_FOR_DELIVERY':
        return 'bg-[#F3F0FF] text-[#6655C8] border-[#DCD6F5]';
      case 'IN_TRANSIT':
      case 'DISPATCHED':
        return 'bg-[#F3F0FF] text-[#6655C8] border-[#DCD6F5]';
      case 'FAILED':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'RETURNED':
        return 'bg-[#F3F0FF] text-[#6655C8] border-[#DCD6F5]';
      default:
        return 'bg-[#F3F0FF] text-[#6655C8] border-[#DCD6F5]';
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-[#25233A] tracking-tight">
            Logistics & Shipment Monitoring
          </h1>
          <p className="text-xs text-[#747287]">
            Carrier consignment tracking, transit exception alerts & delivery verification
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            type="button"
            onClick={fetchShipments}
            className="flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-[#F3F0FF] text-[#6655C8] border border-[#DCD6F5] hover:bg-[#EBE5FF] transition-colors shadow-xs"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* KPI Status Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div
          onClick={() => { setStatus(''); setIsDelayedOnly(false); setPage(1); }}
          className={`cursor-pointer p-3 rounded-2xl border transition-all ${
            status === '' && !isDelayedOnly
              ? 'bg-[#6655C8] text-white border-[#6655C8] shadow-sm'
              : 'bg-white text-[#25233A] border-[#DCD6F5] hover:bg-[#FAF9FD]'
          }`}
        >
          <span className={`text-[10px] font-bold block ${status === '' && !isDelayedOnly ? 'text-white/80' : 'text-[#747287]'}`}>
            Total Shipments
          </span>
          <span className="text-lg font-black">{counts.TOTAL}</span>
        </div>

        <div
          onClick={() => { setStatus('DISPATCHED'); setIsDelayedOnly(false); setPage(1); }}
          className={`cursor-pointer p-3 rounded-2xl border transition-all ${
            status === 'DISPATCHED' && !isDelayedOnly
              ? 'bg-[#6655C8] text-white border-[#6655C8] shadow-sm'
              : 'bg-white text-[#25233A] border-[#DCD6F5] hover:bg-[#FAF9FD]'
          }`}
        >
          <span className={`text-[10px] font-bold block ${status === 'DISPATCHED' && !isDelayedOnly ? 'text-white/80' : 'text-[#747287]'}`}>
            Dispatched
          </span>
          <span className="text-lg font-black text-[#6655C8]">{counts.DISPATCHED}</span>
        </div>

        <div
          onClick={() => { setStatus('IN_TRANSIT'); setIsDelayedOnly(false); setPage(1); }}
          className={`cursor-pointer p-3 rounded-2xl border transition-all ${
            status === 'IN_TRANSIT' && !isDelayedOnly
              ? 'bg-[#6655C8] text-white border-[#6655C8] shadow-sm'
              : 'bg-white text-[#25233A] border-[#DCD6F5] hover:bg-[#FAF9FD]'
          }`}
        >
          <span className={`text-[10px] font-bold block ${status === 'IN_TRANSIT' && !isDelayedOnly ? 'text-white/80' : 'text-[#747287]'}`}>
            In Transit
          </span>
          <span className="text-lg font-black text-[#6655C8]">{counts.IN_TRANSIT}</span>
        </div>

        <div
          onClick={() => { setStatus('DELIVERED'); setIsDelayedOnly(false); setPage(1); }}
          className={`cursor-pointer p-3 rounded-2xl border transition-all ${
            status === 'DELIVERED' && !isDelayedOnly
              ? 'bg-[#6655C8] text-white border-[#6655C8] shadow-sm'
              : 'bg-white text-[#25233A] border-[#DCD6F5] hover:bg-[#FAF9FD]'
          }`}
        >
          <span className={`text-[10px] font-bold block ${status === 'DELIVERED' && !isDelayedOnly ? 'text-white/80' : 'text-[#747287]'}`}>
            Delivered
          </span>
          <span className="text-lg font-black text-emerald-600">{counts.DELIVERED}</span>
        </div>

        <div
          onClick={() => { setStatus('FAILED'); setIsDelayedOnly(false); setPage(1); }}
          className={`cursor-pointer p-3 rounded-2xl border transition-all ${
            status === 'FAILED' && !isDelayedOnly
              ? 'bg-[#6655C8] text-white border-[#6655C8] shadow-sm'
              : 'bg-white text-[#25233A] border-[#DCD6F5] hover:bg-[#FAF9FD]'
          }`}
        >
          <span className={`text-[10px] font-bold block ${status === 'FAILED' && !isDelayedOnly ? 'text-white/80' : 'text-[#747287]'}`}>
            Failed Exceptions
          </span>
          <span className="text-lg font-black text-rose-600">{counts.FAILED}</span>
        </div>

        {/* Delayed Alert Card */}
        <div
          onClick={() => { setIsDelayedOnly(true); setStatus(''); setPage(1); }}
          className={`cursor-pointer p-3 rounded-2xl border transition-all ${
            isDelayedOnly
              ? 'bg-amber-600 text-white border-amber-600 shadow-sm'
              : 'bg-amber-50 text-amber-900 border-amber-200 hover:bg-amber-100'
          }`}
        >
          <div className="flex items-center space-x-1">
            <AlertTriangle className={`w-3.5 h-3.5 ${isDelayedOnly ? 'text-white' : 'text-amber-600'}`} />
            <span className={`text-[10px] font-bold block ${isDelayedOnly ? 'text-white/90' : 'text-amber-700'}`}>
              Delayed (&gt; 72h)
            </span>
          </div>
          <span className="text-lg font-black">{counts.DELAYED}</span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white border border-[#DCD6F5] rounded-3xl p-4 shadow-xs space-y-3">
        <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#747287] absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Shipment #, Tracking #, Customer..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-[#DCD6F5] focus:outline-none focus:border-[#6655C8] bg-[#FAF9FD]"
            />
          </div>

          <div>
            <select
              value={courier}
              onChange={(e) => { setCourier(e.target.value); setPage(1); }}
              className="w-full px-3 py-2 text-xs rounded-xl border border-[#DCD6F5] focus:outline-none focus:border-[#6655C8] bg-[#FAF9FD]"
            >
              <option value="">All Couriers</option>
              <option value="Domex">Domex Courier</option>
              <option value="Pronto">Pronto Lanka</option>
              <option value="Koombiyo">Koombiyo Delivery</option>
              <option value="Prompt">PromptX Logistics</option>
              <option value="Fardar">Fardar Express</option>
              <option value="Sri Lanka Post">Sri Lanka Post SpeedPost</option>
              <option value="Certis Lanka">Certis Lanka Express</option>
            </select>
          </div>

          <div>
            <select
              value={status}
              onChange={(e) => { setStatus(e.target.value); setPage(1); }}
              className="w-full px-3 py-2 text-xs rounded-xl border border-[#DCD6F5] focus:outline-none focus:border-[#6655C8] bg-[#FAF9FD]"
            >
              <option value="">All Tracking Statuses</option>
              <option value="PENDING">PENDING</option>
              <option value="DISPATCHED">DISPATCHED</option>
              <option value="IN_TRANSIT">IN_TRANSIT</option>
              <option value="OUT_FOR_DELIVERY">OUT_FOR_DELIVERY</option>
              <option value="DELIVERED">DELIVERED</option>
              <option value="FAILED">FAILED</option>
              <option value="RETURNED">RETURNED</option>
            </select>
          </div>

          <div className="flex items-center">
            <button
              type="button"
              onClick={() => setIsDelayedOnly(!isDelayedOnly)}
              className={`w-full py-2 px-3 rounded-xl text-xs font-bold border transition-colors flex items-center justify-center space-x-1.5 ${
                isDelayedOnly
                  ? 'bg-amber-600 text-white border-amber-600'
                  : 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>{isDelayedOnly ? 'Showing Delayed Only' : 'Filter Delayed (>72h)'}</span>
            </button>
          </div>

          <div className="flex items-center space-x-2">
            <button
              type="submit"
              className="flex-1 px-4 py-2 text-xs font-bold bg-[#6655C8] text-white rounded-xl hover:bg-[#5645B2] transition-colors"
            >
              Search
            </button>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setCourier('');
                setStatus('');
                setIsDelayedOnly(false);
                setPage(1);
              }}
              className="px-3 py-2 text-xs font-semibold text-[#747287] hover:text-[#25233A] bg-[#F3F0FF] rounded-xl hover:bg-[#EBE5FF] transition-colors"
            >
              Reset
            </button>
          </div>
        </form>
      </div>

      {/* Shipments Table */}
      <div className="bg-white border border-[#DCD6F5] rounded-3xl shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-[#25233A]">
            <thead className="bg-[#FAF9FD] border-b border-[#DCD6F5] text-[11px] font-bold text-[#747287] uppercase tracking-wider">
              <tr>
                <th className="px-5 py-3.5">Consignment #</th>
                <th className="px-4 py-3.5">Courier & Tracking</th>
                <th className="px-4 py-3.5">Merchant Store</th>
                <th className="px-4 py-3.5">Destination</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Delivery Fee</th>
                <th className="px-4 py-3.5 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3F0FF]">
              {loading ? (
                <tr>
                  <td colSpan="7" className="px-6 py-16 text-center text-[#747287]">
                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-[#6655C8] border-t-transparent mb-2" />
                    <p>Loading carrier shipments...</p>
                  </td>
                </tr>
              ) : shipments.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-6 py-16 text-center text-[#747287]">
                    <Truck className="w-10 h-10 text-[#DCD6F5] mx-auto mb-2" />
                    <p className="font-semibold text-sm text-[#25233A]">No shipments found</p>
                    <p className="text-xs">Try selecting a different courier or clearing filters</p>
                  </td>
                </tr>
              ) : (
                shipments.map((s) => (
                  <tr key={s._id} className="hover:bg-[#FAF9FD] transition-colors">
                    <td className="px-5 py-4 font-mono font-bold text-[#25233A]">
                      <div className="flex items-center space-x-1.5">
                        <span>{s.shipmentNumber}</span>
                      </div>
                      <span className="text-[11px] text-[#747287] block font-sans font-normal">
                        Order #{s.order?.orderNumber || '...'}
                      </span>
                    </td>

                    <td className="px-4 py-4">
                      <p className="font-semibold text-[#25233A]">
                        {s.courierName || 'Pending Courier'}
                      </p>
                      <p className="text-[11px] font-mono text-[#6655C8]">
                        {s.trackingNumber || 'Unassigned'}
                      </p>
                    </td>

                    <td className="px-4 py-4">
                      <p className="font-semibold text-[#25233A]">
                        {s.seller?.storeName || 'Merchant'}
                      </p>
                      <p className="text-[11px] text-[#747287]">
                        {s.seller?.businessAddress?.city || 'Warehouse'}
                      </p>
                    </td>

                    <td className="px-4 py-4">
                      <p className="font-semibold text-[#25233A]">
                        {s.shippingAddress?.city || s.customer?.name}
                      </p>
                      <p className="text-[11px] text-[#747287]">
                        {s.shippingAddress?.district} ({s.shippingAddress?.province})
                      </p>
                    </td>

                    <td className="px-4 py-4">
                      <div className="space-y-1">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border inline-block ${getStatusBadge(s.status)}`}>
                          {s.status}
                        </span>
                        {s.isDelayed && (
                          <div className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[9px] font-bold bg-amber-50 text-amber-800 border border-amber-300">
                            <Clock className="w-2.5 h-2.5" />
                            <span>Delayed &gt; 72h</span>
                          </div>
                        )}
                      </div>
                    </td>

                    <td className="px-4 py-4 text-right font-semibold text-emerald-700">
                      {formatLKR(s.shippingFee || 0)}
                    </td>

                    <td className="px-4 py-4 text-center">
                      <button
                        type="button"
                        onClick={() => handleOpenModal(s)}
                        className="inline-flex items-center space-x-1 px-3 py-1.5 text-xs font-semibold text-[#6655C8] bg-[#F3F0FF] hover:bg-[#EBE5FF] border border-[#DCD6F5] rounded-xl transition-colors shadow-xs"
                      >
                        <History className="w-3.5 h-3.5" />
                        <span>Timeline & Update</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        {meta.totalPages > 1 && (
          <div className="px-6 py-4 bg-[#FAF9FD] border-t border-[#DCD6F5] flex items-center justify-between text-xs text-[#747287]">
            <span>
              Showing Page {meta.page} of {meta.totalPages} ({meta.total} shipments total)
            </span>
            <div className="flex items-center space-x-2">
              <button
                type="button"
                disabled={meta.page <= 1}
                onClick={() => setPage(meta.page - 1)}
                className="px-3 py-1.5 rounded-lg border border-[#DCD6F5] bg-white text-[#25233A] font-semibold disabled:opacity-40"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={meta.page >= meta.totalPages}
                onClick={() => setPage(meta.page + 1)}
                className="px-3 py-1.5 rounded-lg border border-[#DCD6F5] bg-white text-[#25233A] font-semibold disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Shipment Status & Event History Modal */}
      {selectedShipment && (
        <div className="fixed inset-0 z-50 bg-[#25233A]/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-[#DCD6F5] shadow-2xl flex flex-col my-auto">
            {/* Modal Header */}
            <div className="sticky top-0 bg-white z-10 px-6 py-4 border-b border-[#DCD6F5] flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-2xl bg-[#F3F0FF] text-[#6655C8] flex items-center justify-center">
                  <Truck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#25233A]">
                    Shipment #{selectedShipment.shipmentNumber}
                  </h3>
                  <p className="text-[11px] text-[#747287]">
                    Carrier: {selectedShipment.courierName} • Tracking: {selectedShipment.trackingNumber}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedShipment(null)}
                className="p-2 rounded-xl text-[#747287] hover:bg-[#F3F0FF] hover:text-[#25233A]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-6 flex-1">
              {modalLoading ? (
                <div className="py-12 text-center text-[#747287]">
                  <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-[#6655C8] border-t-transparent mb-2" />
                  <p className="text-xs">Loading event timeline...</p>
                </div>
              ) : (
                <>
                  {/* Delayed Alert Banner */}
                  {selectedShipment.isDelayed && (
                    <div className="p-3 bg-amber-50 border border-amber-300 rounded-2xl flex items-center space-x-2.5 text-xs text-amber-900">
                      <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
                      <div>
                        <p className="font-bold">Shipment Exceeds 72-Hour Transit SLA</p>
                        <p className="text-[11px] text-amber-800">
                          This parcel has been dispatched for {selectedShipment.transitHours || 'over 72'} hours without confirmation of delivery. Follow up with {selectedShipment.courierName}.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Tracking Event Timeline */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold text-[#25233A] uppercase tracking-wider flex items-center space-x-1.5">
                      <History className="w-4 h-4 text-[#6655C8]" />
                      <span>Tracking Event History</span>
                    </h4>

                    {selectedShipment.events?.length === 0 ? (
                      <p className="text-xs text-[#747287] italic p-3 bg-[#FAF9FD] rounded-xl border border-[#F3F0FF]">
                        No tracking milestones logged yet.
                      </p>
                    ) : (
                      <div className="relative pl-6 space-y-4 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-[#DCD6F5]">
                        {selectedShipment.events?.map((ev, evIdx) => (
                          <div key={evIdx} className="relative space-y-0.5">
                            <span className="absolute -left-6 top-1 w-3.5 h-3.5 rounded-full bg-white border-2 border-[#6655C8]" />
                            <div className="flex items-center space-x-2">
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadge(ev.status)}`}>
                                {ev.status}
                              </span>
                              <span className="text-[10px] text-[#747287]">
                                {formatDateTime(ev.timestamp)}
                              </span>
                            </div>
                            <p className="text-xs font-semibold text-[#25233A]">{ev.location || 'In Transit'}</p>
                            {ev.notes && <p className="text-[11px] text-[#747287]">{ev.notes}</p>}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Administrative Tracking Update Form */}
                  <div className="border border-[#DCD6F5] rounded-2xl p-4 bg-[#FAF9FD] space-y-3">
                    <h4 className="text-xs font-bold text-[#25233A] uppercase tracking-wider">
                      Update Tracking Milestone
                    </h4>

                    <form onSubmit={handleUpdateStatus} className="space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="text-[11px] font-semibold text-[#25233A] block mb-1">
                            New Tracking Status
                          </label>
                          <select
                            value={newStatus}
                            onChange={(e) => setNewStatus(e.target.value)}
                            className="w-full text-xs px-3 py-2 rounded-xl border border-[#DCD6F5] bg-white focus:outline-none focus:border-[#6655C8]"
                          >
                            <option value="DISPATCHED">DISPATCHED</option>
                            <option value="IN_TRANSIT">IN_TRANSIT</option>
                            <option value="OUT_FOR_DELIVERY">OUT_FOR_DELIVERY</option>
                            <option value="DELIVERED">DELIVERED</option>
                            <option value="FAILED">FAILED (Exception)</option>
                            <option value="RETURNED">RETURNED</option>
                          </select>
                        </div>

                        <div>
                          <label className="text-[11px] font-semibold text-[#25233A] block mb-1">
                            Current Location / Hub
                          </label>
                          <input
                            type="text"
                            value={eventLocation}
                            onChange={(e) => setEventLocation(e.target.value)}
                            placeholder="e.g. Kandy Sorting Hub"
                            className="w-full text-xs px-3 py-2 rounded-xl border border-[#DCD6F5] bg-white focus:outline-none focus:border-[#6655C8]"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="text-[11px] font-semibold text-[#25233A] block mb-1">
                          Milestone Notes (Customer Facing)
                        </label>
                        <input
                          type="text"
                          value={eventNotes}
                          onChange={(e) => setEventNotes(e.target.value)}
                          placeholder="e.g. Out with courier delivery agent for Colombo area"
                          className="w-full text-xs px-3 py-2 rounded-xl border border-[#DCD6F5] bg-white focus:outline-none focus:border-[#6655C8]"
                        />
                      </div>

                      <div>
                        <label className="text-[11px] font-semibold text-[#25233A] block mb-1">
                          Mandatory Reason (Super Admin Audit Log)
                        </label>
                        <input
                          type="text"
                          value={mandatoryReason}
                          onChange={(e) => setMandatoryReason(e.target.value)}
                          placeholder="Operational reason for manual milestone update (min 5 chars)"
                          className="w-full text-xs px-3 py-2 rounded-xl border border-[#DCD6F5] bg-white focus:outline-none focus:border-[#6655C8]"
                          required
                          minLength={5}
                        />
                      </div>

                      <div className="flex justify-end space-x-2 pt-2">
                        <button
                          type="button"
                          onClick={() => setSelectedShipment(null)}
                          className="px-4 py-2 text-xs font-semibold text-[#747287] hover:bg-white rounded-xl"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={actionLoading || !mandatoryReason.trim()}
                          className="px-5 py-2 text-xs font-bold bg-[#6655C8] text-white rounded-xl hover:bg-[#5645B2] transition-colors disabled:opacity-50"
                        >
                          {actionLoading ? 'Logging...' : 'Log Tracking Event'}
                        </button>
                      </div>
                    </form>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
