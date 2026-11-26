import { useState, useEffect } from 'react';
import {
  Navigation,
  Plus,
  RefreshCw,
  Edit2,
  ExternalLink,
  Phone,
  Mail,
  CheckCircle2,
  XCircle,
  Truck,
  Percent,
  Clock,
  MapPin,
  X,
  Copy,
  ToggleLeft,
  ToggleRight
} from 'lucide-react';
import adminService from '../../services/adminService.js';
import { formatLKR } from '../../utils/formatters.js';

export default function AdminCouriersView({ onShowToast }) {
  const [couriers, setCouriers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeModal, setActiveModal] = useState(null); // 'create' or courier object for edit
  const [actionLoading, setActionLoading] = useState(false);

  // Form states
  const [formName, setFormName] = useState('');
  const [formCode, setFormCode] = useState('');
  const [formWebsite, setFormWebsite] = useState('');
  const [formTrackingUrl, setFormTrackingUrl] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formBaseRate, setFormBaseRate] = useState(350);
  const [formPerKgRate, setFormPerKgRate] = useState(50);
  const [formDaysMin, setFormDaysMin] = useState(1);
  const [formDaysMax, setFormDaysMax] = useState(3);
  const [formIsActive, setFormIsActive] = useState(true);

  const fetchCouriers = async () => {
    try {
      setLoading(true);
      const res = await adminService.listCouriers();
      setCouriers(res?.couriers || []);
    } catch (err) {
      onShowToast?.(err.response?.data?.message || 'Failed to load courier partners', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCouriers();
  }, []);

  const openCreateModal = () => {
    setFormName('');
    setFormCode('');
    setFormWebsite('');
    setFormTrackingUrl('https://example.com/track/{{trackingNumber}}');
    setFormPhone('');
    setFormEmail('');
    setFormBaseRate(350);
    setFormPerKgRate(50);
    setFormDaysMin(1);
    setFormDaysMax(3);
    setFormIsActive(true);
    setActiveModal('create');
  };

  const openEditModal = (courier) => {
    setFormName(courier.name);
    setFormCode(courier.code);
    setFormWebsite(courier.website || '');
    setFormTrackingUrl(courier.trackingUrlTemplate || '');
    setFormPhone(courier.contactPhone || '');
    setFormEmail(courier.contactEmail || '');
    setFormBaseRate((courier.baseRate || 35000) / 100);
    setFormPerKgRate((courier.perKgRate || 5000) / 100);
    setFormDaysMin(courier.estimatedDaysMin || 1);
    setFormDaysMax(courier.estimatedDaysMax || 3);
    setFormIsActive(courier.isActive);
    setActiveModal(courier);
  };

  const handleToggleStatus = async (courier) => {
    try {
      await adminService.toggleCourier(courier._id);
      onShowToast?.(`Courier partner ${courier.isActive ? 'deactivated' : 'activated'} successfully`);
      fetchCouriers();
    } catch (err) {
      onShowToast?.(err.response?.data?.message || 'Failed to toggle status', 'error');
    }
  };

  const handleSaveCourier = async (e) => {
    e.preventDefault();
    if (!formName.trim() || !formCode.trim()) {
      onShowToast?.('Name and code are required', 'error');
      return;
    }

    try {
      setActionLoading(true);
      const payload = {
        name: formName.trim(),
        code: formCode.trim().toUpperCase(),
        website: formWebsite.trim(),
        trackingUrlTemplate: formTrackingUrl.trim(),
        contactPhone: formPhone.trim(),
        contactEmail: formEmail.trim(),
        baseRate: Math.round(Number(formBaseRate) * 100),
        perKgRate: Math.round(Number(formPerKgRate) * 100),
        estimatedDaysMin: Number(formDaysMin),
        estimatedDaysMax: Number(formDaysMax),
        isActive: formIsActive
      };

      if (activeModal === 'create') {
        await adminService.createCourier(payload);
        onShowToast?.('New courier partner registered successfully');
      } else {
        await adminService.updateCourier(activeModal._id, payload);
        onShowToast?.('Courier partner configuration updated successfully');
      }
      setActiveModal(null);
      fetchCouriers();
    } catch (err) {
      onShowToast?.(err.response?.data?.message || 'Failed to save courier partner', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-[#25233A] tracking-tight">
            Courier Partners & Rate Management
          </h1>
          <p className="text-xs text-[#747287]">
            Official Sri Lankan carrier network, tracking URL templates, base rates & service area policies
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            type="button"
            onClick={openCreateModal}
            className="flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-[#6655C8] text-white hover:bg-[#5645B2] transition-colors shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Register Courier</span>
          </button>
          <button
            type="button"
            onClick={fetchCouriers}
            className="flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-[#F3F0FF] text-[#6655C8] border border-[#DCD6F5] hover:bg-[#EBE5FF] transition-colors shadow-xs"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Courier Partners Grid */}
      {loading ? (
        <div className="py-20 text-center text-[#747287] bg-white rounded-3xl border border-[#DCD6F5]">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-[#6655C8] border-t-transparent mb-2" />
          <p className="text-xs">Loading courier partner network...</p>
        </div>
      ) : couriers.length === 0 ? (
        <div className="py-16 text-center text-[#747287] bg-white rounded-3xl border border-[#DCD6F5]">
          <Navigation className="w-10 h-10 text-[#DCD6F5] mx-auto mb-2" />
          <p className="font-semibold text-sm text-[#25233A]">No courier partners registered</p>
          <p className="text-xs">Click Register Courier to add carrier configurations</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {couriers.map((c) => (
            <div
              key={c._id}
              className={`bg-white border rounded-3xl p-5 shadow-xs flex flex-col justify-between transition-all ${
                c.isActive ? 'border-[#DCD6F5] hover:shadow-md' : 'border-gray-200 opacity-60'
              }`}
            >
              <div className="space-y-4">
                {/* Header */}
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-2xl bg-[#F3F0FF] text-[#6655C8] flex items-center justify-center font-bold text-sm">
                      <Truck className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-sm text-[#25233A] leading-tight">
                        {c.name}
                      </h3>
                      <span className="inline-block px-2 py-0.5 mt-0.5 rounded-full text-[10px] font-mono font-bold bg-[#FAF9FD] text-[#6655C8] border border-[#DCD6F5]">
                        {c.code}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleToggleStatus(c)}
                    className="p-1 rounded-xl text-[#747287] hover:text-[#6655C8] transition-colors"
                    title={c.isActive ? 'Click to Deactivate' : 'Click to Activate'}
                  >
                    {c.isActive ? (
                      <ToggleRight className="w-7 h-7 text-emerald-600" />
                    ) : (
                      <ToggleLeft className="w-7 h-7 text-gray-400" />
                    )}
                  </button>
                </div>

                {/* Rates & Transit Cards */}
                <div className="grid grid-cols-2 gap-2 bg-[#FAF9FD] p-3 rounded-2xl border border-[#F3F0FF] text-xs">
                  <div>
                    <span className="text-[10px] text-[#747287] block">Base Rate (Up to 1kg):</span>
                    <span className="font-bold text-emerald-700">
                      {formatLKR(c.baseRate || 35000)}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#747287] block">Extra Weight / kg:</span>
                    <span className="font-bold text-[#6655C8]">
                      +{formatLKR(c.perKgRate || 5000)}
                    </span>
                  </div>
                  <div className="col-span-2 pt-1 border-t border-[#F3F0FF] flex items-center justify-between text-[11px] text-[#747287]">
                    <span className="flex items-center space-x-1">
                      <Clock className="w-3 h-3 text-[#6655C8]" />
                      <span>Transit: {c.estimatedDaysMin || 1} - {c.estimatedDaysMax || 3} Days</span>
                    </span>
                    <span className="font-semibold text-emerald-700">
                      Success: {c.successRate || 100}%
                    </span>
                  </div>
                </div>

                {/* Details */}
                <div className="space-y-1.5 text-xs text-[#747287]">
                  {c.contactPhone && (
                    <p className="flex items-center space-x-2">
                      <Phone className="w-3.5 h-3.5 text-[#6655C8]" />
                      <span>{c.contactPhone}</span>
                    </p>
                  )}
                  {c.contactEmail && (
                    <p className="flex items-center space-x-2">
                      <Mail className="w-3.5 h-3.5 text-[#6655C8]" />
                      <span className="truncate">{c.contactEmail}</span>
                    </p>
                  )}
                  {c.website && (
                    <p className="flex items-center space-x-2">
                      <ExternalLink className="w-3.5 h-3.5 text-[#6655C8]" />
                      <a
                        href={c.website}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[#6655C8] hover:underline truncate"
                      >
                        {c.website.replace('https://', '')}
                      </a>
                    </p>
                  )}
                </div>

                {/* Tracking Template Snippet */}
                {c.trackingUrlTemplate && (
                  <div className="bg-[#FAF9FD] p-2 rounded-xl border border-[#DCD6F5] text-[10px] text-[#747287]">
                    <span className="font-semibold block text-[#25233A]">Tracking Template:</span>
                    <span className="font-mono truncate block text-[9px] text-[#6655C8]">
                      {c.trackingUrlTemplate}
                    </span>
                  </div>
                )}
              </div>

              {/* Card Footer Actions */}
              <div className="pt-4 mt-4 border-t border-[#F3F0FF] flex items-center justify-between">
                <span className="text-[10px] text-[#747287]">
                  Handled: <strong>{c.totalHandled || 0}</strong> parcels
                </span>
                <button
                  type="button"
                  onClick={() => openEditModal(c)}
                  className="inline-flex items-center space-x-1 px-3 py-1.5 text-xs font-semibold text-[#6655C8] bg-[#F3F0FF] hover:bg-[#EBE5FF] border border-[#DCD6F5] rounded-xl transition-colors"
                >
                  <Edit2 className="w-3 h-3" />
                  <span>Configure Rates</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Register / Edit Courier Modal */}
      {activeModal && (
        <div className="fixed inset-0 z-50 bg-[#25233A]/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto border border-[#DCD6F5] shadow-2xl flex flex-col my-auto">
            {/* Modal Header */}
            <div className="sticky top-0 bg-white z-10 px-6 py-4 border-b border-[#DCD6F5] flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Truck className="w-5 h-5 text-[#6655C8]" />
                <h3 className="text-sm font-bold text-[#25233A]">
                  {activeModal === 'create' ? 'Register Courier Partner' : `Configure ${activeModal.name}`}
                </h3>
              </div>
              <button
                onClick={() => setActiveModal(null)}
                className="p-1 rounded-xl text-[#747287] hover:bg-[#F3F0FF] hover:text-[#25233A]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSaveCourier} className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-[#25233A] block mb-1">
                    Courier Name *
                  </label>
                  <input
                    type="text"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="e.g. Domex Courier"
                    className="w-full px-3 py-2 rounded-xl border border-[#DCD6F5] focus:outline-none focus:border-[#6655C8]"
                    required
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-[#25233A] block mb-1">
                    Partner Code *
                  </label>
                  <input
                    type="text"
                    value={formCode}
                    onChange={(e) => setFormCode(e.target.value)}
                    placeholder="e.g. DOMEX"
                    className="w-full px-3 py-2 rounded-xl border border-[#DCD6F5] focus:outline-none focus:border-[#6655C8] uppercase font-mono"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-[#25233A] block mb-1">
                    Base Delivery Rate (LKR) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formBaseRate}
                    onChange={(e) => setFormBaseRate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#DCD6F5] focus:outline-none focus:border-[#6655C8]"
                    required
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-[#25233A] block mb-1">
                    Extra Per Kg Rate (LKR) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formPerKgRate}
                    onChange={(e) => setFormPerKgRate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#DCD6F5] focus:outline-none focus:border-[#6655C8]"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-[#25233A] block mb-1">
                    Min Transit Days
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={formDaysMin}
                    onChange={(e) => setFormDaysMin(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#DCD6F5] focus:outline-none focus:border-[#6655C8]"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-[#25233A] block mb-1">
                    Max Transit Days
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={formDaysMax}
                    onChange={(e) => setFormDaysMax(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#DCD6F5] focus:outline-none focus:border-[#6655C8]"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-[#25233A] block mb-1">
                  Tracking URL Template
                </label>
                <input
                  type="text"
                  value={formTrackingUrl}
                  onChange={(e) => setFormTrackingUrl(e.target.value)}
                  placeholder="https://example.com/track/{{trackingNumber}}"
                  className="w-full px-3 py-2 rounded-xl border border-[#DCD6F5] focus:outline-none focus:border-[#6655C8] font-mono text-[11px]"
                />
                <p className="text-[10px] text-[#747287] mt-1">
                  Use <code>{'{{trackingNumber}}'}</code> as the placeholder in the carrier tracking URL.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-[#25233A] block mb-1">
                    Customer Service Phone
                  </label>
                  <input
                    type="text"
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    placeholder="0112345678"
                    className="w-full px-3 py-2 rounded-xl border border-[#DCD6F5] focus:outline-none focus:border-[#6655C8]"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-[#25233A] block mb-1">
                    Operational Email
                  </label>
                  <input
                    type="email"
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    placeholder="support@carrier.lk"
                    className="w-full px-3 py-2 rounded-xl border border-[#DCD6F5] focus:outline-none focus:border-[#6655C8]"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-[#25233A] block mb-1">
                  Carrier Website
                </label>
                <input
                  type="url"
                  value={formWebsite}
                  onChange={(e) => setFormWebsite(e.target.value)}
                  placeholder="https://carrier.lk"
                  className="w-full px-3 py-2 rounded-xl border border-[#DCD6F5] focus:outline-none focus:border-[#6655C8]"
                />
              </div>

              <div className="flex items-center space-x-2 pt-2">
                <input
                  type="checkbox"
                  id="carrierActiveCheckbox"
                  checked={formIsActive}
                  onChange={(e) => setFormIsActive(e.target.checked)}
                  className="rounded text-[#6655C8] focus:ring-[#6655C8]"
                />
                <label htmlFor="carrierActiveCheckbox" className="text-xs font-semibold text-[#25233A]">
                  Enable this carrier for merchant parcel dispatch and automatic rate computation
                </label>
              </div>

              {/* Modal Actions */}
              <div className="flex justify-end space-x-2 pt-4 border-t border-[#DCD6F5]">
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="px-4 py-2 text-xs font-semibold text-[#747287] hover:bg-[#F3F0FF] rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-5 py-2 text-xs font-bold bg-[#6655C8] text-white rounded-xl hover:bg-[#5645B2] transition-colors disabled:opacity-50"
                >
                  {actionLoading ? 'Saving...' : 'Save Configuration'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
