import { useState, useEffect } from 'react';
import { X, Calendar, Percent, Tag, DollarSign, Layers, ShieldCheck, Check, AlertCircle } from 'lucide-react';
import adminService from '../../services/adminService.js';

export default function AdminPromotionForm({ isOpen, onClose, onSaved, initialData = null, onShowToast }) {
  const isEdit = Boolean(initialData?._id);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    promotionType: 'PERCENTAGE',
    fundingType: 'PLATFORM',
    seller: '',
    discountValue: '',
    maxDiscountAmount: '',
    minPurchaseAmount: '',
    minItemQuantity: 1,
    startDate: '',
    endDate: '',
    usageLimit: '',
    perCustomerLimit: 1,
    priority: 10,
    isStackable: false,
    firstOrderOnly: false,
    couponRequired: false,
    couponCode: '',
    buyXGetYConfig: {
      buyQuantity: 1,
      getQuantity: 1,
      getDiscountPercentage: 100
    },
    freeShippingConfig: {
      maxShippingSubsidy: '',
      fundingSource: 'PLATFORM'
    },
    tieredConfig: [
      { minSpend: 500000, discountType: 'PERCENTAGE', discountValue: 10, maxDiscountAmount: 100000 },
      { minSpend: 1000000, discountType: 'PERCENTAGE', discountValue: 15, maxDiscountAmount: 200000 }
    ]
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name || '',
        description: initialData.description || '',
        promotionType: initialData.promotionType || 'PERCENTAGE',
        fundingType: initialData.fundingType || 'PLATFORM',
        seller: initialData.seller?._id || initialData.seller || '',
        discountValue: initialData.discountValue || '',
        maxDiscountAmount: initialData.maxDiscountAmount ? (initialData.maxDiscountAmount / 100).toString() : '',
        minPurchaseAmount: initialData.minPurchaseAmount ? (initialData.minPurchaseAmount / 100).toString() : '',
        minItemQuantity: initialData.minItemQuantity || 1,
        startDate: initialData.startDate ? new Date(initialData.startDate).toISOString().slice(0, 16) : '',
        endDate: initialData.endDate ? new Date(initialData.endDate).toISOString().slice(0, 16) : '',
        usageLimit: initialData.usageLimit || '',
        perCustomerLimit: initialData.perCustomerLimit || 1,
        priority: initialData.priority || 10,
        isStackable: Boolean(initialData.isStackable),
        firstOrderOnly: Boolean(initialData.firstOrderOnly),
        couponRequired: Boolean(initialData.couponRequired),
        couponCode: initialData.couponCode || '',
        buyXGetYConfig: initialData.buyXGetYConfig || {
          buyQuantity: 1,
          getQuantity: 1,
          getDiscountPercentage: 100
        },
        freeShippingConfig: initialData.freeShippingConfig || {
          maxShippingSubsidy: '',
          fundingSource: 'PLATFORM'
        },
        tieredConfig: initialData.tieredConfig || []
      });
    } else {
      // Default dates: today to +14 days
      const now = new Date();
      const inTwoWeeks = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);
      setFormData((prev) => ({
        ...prev,
        startDate: now.toISOString().slice(0, 16),
        endDate: inTwoWeeks.toISOString().slice(0, 16)
      }));
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (!formData.name.trim()) throw new Error('Promotion name is required');
      if (!formData.startDate || !formData.endDate) throw new Error('Start and End dates are required');
      if (new Date(formData.startDate) >= new Date(formData.endDate)) {
        throw new Error('End date must be later than start date');
      }

      // Convert cents for financial fields
      const payload = {
        name: formData.name.trim(),
        description: formData.description.trim(),
        promotionType: formData.promotionType,
        fundingType: formData.fundingType,
        seller: formData.seller ? formData.seller : null,
        discountValue: Number(formData.discountValue) || 0,
        maxDiscountAmount: formData.maxDiscountAmount ? Math.round(Number(formData.maxDiscountAmount) * 100) : null,
        minPurchaseAmount: formData.minPurchaseAmount ? Math.round(Number(formData.minPurchaseAmount) * 100) : 0,
        minItemQuantity: Number(formData.minItemQuantity) || 1,
        startDate: new Date(formData.startDate).toISOString(),
        endDate: new Date(formData.endDate).toISOString(),
        usageLimit: formData.usageLimit ? Number(formData.usageLimit) : null,
        perCustomerLimit: Number(formData.perCustomerLimit) || 1,
        priority: Number(formData.priority) || 10,
        isStackable: formData.isStackable,
        firstOrderOnly: formData.firstOrderOnly,
        couponRequired: formData.couponRequired,
        couponCode: formData.couponRequired && formData.couponCode ? formData.couponCode.trim().toUpperCase() : null
      };

      if (formData.promotionType === 'BUY_X_GET_Y') {
        payload.buyXGetYConfig = {
          buyQuantity: Number(formData.buyXGetYConfig.buyQuantity) || 1,
          getQuantity: Number(formData.buyXGetYConfig.getQuantity) || 1,
          getDiscountPercentage: Number(formData.buyXGetYConfig.getDiscountPercentage) || 100
        };
      }

      if (formData.promotionType === 'FREE_SHIPPING') {
        payload.freeShippingConfig = {
          maxShippingSubsidy: formData.freeShippingConfig?.maxShippingSubsidy
            ? Math.round(Number(formData.freeShippingConfig.maxShippingSubsidy) * 100)
            : null,
          fundingSource: formData.freeShippingConfig?.fundingSource || 'PLATFORM'
        };
      }

      if (formData.promotionType === 'TIERED') {
        payload.tieredConfig = formData.tieredConfig;
      }

      let saved;
      if (isEdit) {
        saved = await adminService.updatePromotion(initialData._id, payload);
        onShowToast?.('Promotion updated successfully!', 'success');
      } else {
        saved = await adminService.createPromotion(payload);
        onShowToast?.('Promotion created successfully!', 'success');
      }

      onSaved?.(saved);
      onClose();
    } catch (err) {
      console.error('Save promotion error:', err);
      setError(err.response?.data?.message || err.message || 'Failed to save promotion');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-[#DCD6F5] my-8 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[#DCD6F5]">
          <div>
            <h2 className="text-xl font-bold text-[#25233A]">
              {isEdit ? 'Edit Campaign / Promotion' : 'Create New Promotion'}
            </h2>
            <p className="text-xs text-[#747287] mt-0.5">
              Configure marketplace discount parameters, budget subsidies and eligibility
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-[#747287] hover:text-[#25233A] hover:bg-[#F3F0FF] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto pt-4 space-y-4 pr-1">
          {/* Promotion Name & Description */}
          <div>
            <label className="block text-xs font-semibold text-[#25233A] mb-1">
              Promotion Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g., Sinhala & Tamil New Year 20% Off"
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#DCD6F5] focus:outline-hidden focus:border-[#6655C8] focus:ring-1 focus:ring-[#6655C8]"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#25233A] mb-1">Campaign Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={2}
              placeholder="Optional internal and customer-facing promotion summary"
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#DCD6F5] focus:outline-hidden focus:border-[#6655C8] focus:ring-1 focus:ring-[#6655C8]"
            />
          </div>

          {/* Promotion Type & Funding Type */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#25233A] mb-1">Promotion Type</label>
              <select
                name="promotionType"
                value={formData.promotionType}
                onChange={handleChange}
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#DCD6F5] bg-white focus:outline-hidden focus:border-[#6655C8]"
              >
                <option value="PERCENTAGE">Percentage Discount (%)</option>
                <option value="FIXED_AMOUNT">Fixed Amount Discount (LKR)</option>
                <option value="FREE_SHIPPING">Free Shipping Promotion</option>
                <option value="BUY_X_GET_Y">Buy X Get Y (Bundle)</option>
                <option value="TIERED">Tiered Spend Discount</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#25233A] mb-1">Funding Allocation</label>
              <select
                name="fundingType"
                value={formData.fundingType}
                onChange={handleChange}
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#DCD6F5] bg-white focus:outline-hidden focus:border-[#6655C8]"
              >
                <option value="PLATFORM">Platform-Funded (Marketplace Expense)</option>
                <option value="SELLER">Seller-Funded (Deducted from Seller)</option>
              </select>
            </div>
          </div>

          {/* Discount Parameters */}
          {formData.promotionType === 'PERCENTAGE' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-[#F3F0FF]/50 rounded-xl border border-[#DCD6F5]">
              <div>
                <label className="block text-xs font-semibold text-[#25233A] mb-1">
                  Discount Percentage (%) <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="number"
                    name="discountValue"
                    value={formData.discountValue}
                    onChange={handleChange}
                    min="1"
                    max="100"
                    placeholder="e.g., 15"
                    className="w-full px-3.5 py-2 pl-9 text-sm rounded-xl border border-[#DCD6F5] focus:outline-hidden focus:border-[#6655C8]"
                    required
                  />
                  <Percent className="w-4 h-4 text-[#747287] absolute left-3 top-2.5" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#25233A] mb-1">Maximum Discount Cap (LKR)</label>
                <input
                  type="number"
                  name="maxDiscountAmount"
                  value={formData.maxDiscountAmount}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                  placeholder="e.g., 2500.00 (leave blank for no cap)"
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#DCD6F5] focus:outline-hidden focus:border-[#6655C8]"
                />
              </div>
            </div>
          )}

          {formData.promotionType === 'FIXED_AMOUNT' && (
            <div className="p-4 bg-[#F3F0FF]/50 rounded-xl border border-[#DCD6F5]">
              <label className="block text-xs font-semibold text-[#25233A] mb-1">
                Fixed Discount Value (LKR) <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="number"
                  name="discountValue"
                  value={formData.discountValue}
                  onChange={handleChange}
                  min="1"
                  step="1"
                  placeholder="e.g., 1000"
                  className="w-full px-3.5 py-2 pl-9 text-sm rounded-xl border border-[#DCD6F5] focus:outline-hidden focus:border-[#6655C8]"
                  required
                />
                <DollarSign className="w-4 h-4 text-[#747287] absolute left-3 top-2.5" />
              </div>
            </div>
          )}

          {/* Min Spend & Item Quantity Requirements */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#25233A] mb-1">Minimum Eligible Spend (LKR)</label>
              <input
                type="number"
                name="minPurchaseAmount"
                value={formData.minPurchaseAmount}
                onChange={handleChange}
                min="0"
                step="0.01"
                placeholder="e.g., 5000.00 (0 for no minimum)"
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#DCD6F5] focus:outline-hidden focus:border-[#6655C8]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#25233A] mb-1">Minimum Quantity of Items</label>
              <input
                type="number"
                name="minItemQuantity"
                value={formData.minItemQuantity}
                onChange={handleChange}
                min="1"
                placeholder="1"
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#DCD6F5] focus:outline-hidden focus:border-[#6655C8]"
              />
            </div>
          </div>

          {/* Schedule Dates */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#25233A] mb-1">
                Campaign Start Date <span className="text-red-500">*</span>
              </label>
              <input
                type="datetime-local"
                name="startDate"
                value={formData.startDate}
                onChange={handleChange}
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#DCD6F5] focus:outline-hidden focus:border-[#6655C8]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#25233A] mb-1">
                Campaign End Date <span className="text-red-500">*</span>
              </label>
              <input
                type="datetime-local"
                name="endDate"
                value={formData.endDate}
                onChange={handleChange}
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#DCD6F5] focus:outline-hidden focus:border-[#6655C8]"
                required
              />
            </div>
          </div>

          {/* Coupon Code Requirement */}
          <div className="p-4 bg-white rounded-xl border border-[#DCD6F5] space-y-3">
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="couponRequired"
                name="couponRequired"
                checked={formData.couponRequired}
                onChange={handleChange}
                className="w-4 h-4 text-[#6655C8] rounded-sm focus:ring-[#6655C8]"
              />
              <label htmlFor="couponRequired" className="text-xs font-semibold text-[#25233A] cursor-pointer">
                Requires Coupon Voucher Code at Checkout
              </label>
            </div>

            {formData.couponRequired && (
              <div className="pt-2">
                <label className="block text-xs font-semibold text-[#25233A] mb-1">
                  Coupon Voucher Code <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="couponCode"
                  value={formData.couponCode}
                  onChange={handleChange}
                  placeholder="e.g., FESTIVE2026"
                  className="w-full px-3.5 py-2 text-sm font-mono uppercase tracking-wider rounded-xl border border-[#DCD6F5] focus:outline-hidden focus:border-[#6655C8]"
                  required={formData.couponRequired}
                />
              </div>
            )}
          </div>

          {/* Stacking & Eligibility Flags */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <label className="flex items-center gap-2.5 p-3 rounded-xl border border-[#DCD6F5] hover:bg-[#F3F0FF]/30 cursor-pointer">
              <input
                type="checkbox"
                name="isStackable"
                checked={formData.isStackable}
                onChange={handleChange}
                className="w-4 h-4 text-[#6655C8] rounded-sm focus:ring-[#6655C8]"
              />
              <span className="text-xs font-medium text-[#25233A]">Stackable with other promotions</span>
            </label>

            <label className="flex items-center gap-2.5 p-3 rounded-xl border border-[#DCD6F5] hover:bg-[#F3F0FF]/30 cursor-pointer">
              <input
                type="checkbox"
                name="firstOrderOnly"
                checked={formData.firstOrderOnly}
                onChange={handleChange}
                className="w-4 h-4 text-[#6655C8] rounded-sm focus:ring-[#6655C8]"
              />
              <span className="text-xs font-medium text-[#25233A]">First-order customers only</span>
            </label>
          </div>

          {/* Usage Limits */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#25233A] mb-1">Global Usage Limit</label>
              <input
                type="number"
                name="usageLimit"
                value={formData.usageLimit}
                onChange={handleChange}
                min="1"
                placeholder="Unlimited if left blank"
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#DCD6F5] focus:outline-hidden focus:border-[#6655C8]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#25233A] mb-1">Per-Customer Redemption Limit</label>
              <input
                type="number"
                name="perCustomerLimit"
                value={formData.perCustomerLimit}
                onChange={handleChange}
                min="1"
                placeholder="1"
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#DCD6F5] focus:outline-hidden focus:border-[#6655C8]"
              />
            </div>
          </div>
        </form>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#DCD6F5] mt-4">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-semibold text-[#747287] hover:text-[#25233A] hover:bg-[#F3F0FF] rounded-xl transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={loading}
            className="px-5 py-2 text-sm font-semibold text-white bg-[#6655C8] hover:bg-[#5242b6] disabled:opacity-50 rounded-xl shadow-xs transition-colors flex items-center gap-2"
          >
            {loading && <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />}
            {isEdit ? 'Save Changes' : 'Create Promotion'}
          </button>
        </div>
      </div>
    </div>
  );
}
