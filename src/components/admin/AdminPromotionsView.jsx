import { useState, useEffect } from 'react';
import {
  Tag,
  Plus,
  Search,
  Filter,
  Eye,
  Edit2,
  Pause,
  Play,
  Archive,
  Copy,
  Layers,
  Image as ImageIcon,
  BarChart3,
  CheckCircle2,
  AlertCircle,
  Percent,
  DollarSign,
  Truck,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  X
} from 'lucide-react';
import adminService from '../../services/adminService.js';
import { formatLKR } from '../../utils/formatters.js';
import AdminPromotionForm from './AdminPromotionForm.jsx';
import AdminPromotionDetails from './AdminPromotionDetails.jsx';
import AdminPromotionAnalytics from './AdminPromotionAnalytics.jsx';

export default function AdminPromotionsView({ onShowToast }) {
  const [activeTab, setActiveTab] = useState('promotions'); // 'promotions' | 'coupons' | 'banners' | 'analytics'

  // Promotions State
  const [promotions, setPromotions] = useState([]);
  const [promotionsMeta, setPromotionsMeta] = useState(null);
  const [promoPage, setPromoPage] = useState(1);
  const [promoSearch, setPromoSearch] = useState('');
  const [promoStatusFilter, setPromoStatusFilter] = useState('');
  const [promoTypeFilter, setPromoTypeFilter] = useState('');
  const [promoFundingFilter, setPromoFundingFilter] = useState('');
  const [loadingPromos, setLoadingPromos] = useState(false);

  // Selected promotion for Details / Edit
  const [selectedPromotion, setSelectedPromotion] = useState(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formInitialData, setFormInitialData] = useState(null);

  // Coupons State
  const [coupons, setCoupons] = useState([]);
  const [couponsMeta, setCouponsMeta] = useState(null);
  const [couponPage, setCouponPage] = useState(1);
  const [couponSearch, setCouponSearch] = useState('');
  const [loadingCoupons, setLoadingCoupons] = useState(false);
  const [isCouponModalOpen, setIsCouponModalOpen] = useState(false);
  const [couponFormData, setCouponFormData] = useState({
    code: '',
    description: '',
    discountType: 'PERCENTAGE',
    discountValue: '',
    minPurchaseAmount: '',
    maxDiscountAmount: '',
    startDate: '',
    expiryDate: '',
    usageLimit: '',
    perCustomerLimit: 1,
    fundingType: 'PLATFORM'
  });

  // Banners State
  const [banners, setBanners] = useState([]);
  const [bannersMeta, setBannersMeta] = useState(null);
  const [bannerPage, setBannerPage] = useState(1);
  const [loadingBanners, setLoadingBanners] = useState(false);
  const [isBannerModalOpen, setIsBannerModalOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState(null);
  const [bannerFormData, setBannerFormData] = useState({
    title: '',
    description: '',
    desktopImage: '',
    mobileImage: '',
    ctaText: 'Shop Now',
    targetUrl: '/promotions',
    placement: 'HOMEPAGE_HERO',
    displayPriority: 1,
    isActive: true
  });

  // ==========================================
  // Data Loaders
  // ==========================================

  const loadPromotions = async () => {
    setLoadingPromos(true);
    try {
      const params = {
        page: promoPage,
        limit: 10
      };
      if (promoSearch) params.search = promoSearch;
      if (promoStatusFilter) params.status = promoStatusFilter;
      if (promoTypeFilter) params.promotionType = promoTypeFilter;
      if (promoFundingFilter) params.fundingType = promoFundingFilter;

      const res = await adminService.listPromotions(params);
      setPromotions(res.data?.promotions || []);
      setPromotionsMeta(res.meta);
    } catch (err) {
      console.error('Failed to load promotions:', err);
      onShowToast?.('Failed to load promotions', 'error');
    } finally {
      setLoadingPromos(false);
    }
  };

  const loadCoupons = async () => {
    setLoadingCoupons(true);
    try {
      const params = { page: couponPage, limit: 10 };
      if (couponSearch) params.search = couponSearch;
      const res = await adminService.listCoupons(params);
      setCoupons(res.data?.coupons || []);
      setCouponsMeta(res.meta);
    } catch (err) {
      console.error('Failed to load coupons:', err);
      onShowToast?.('Failed to load coupon vouchers', 'error');
    } finally {
      setLoadingCoupons(false);
    }
  };

  const loadBanners = async () => {
    setLoadingBanners(true);
    try {
      const res = await adminService.listCampaignBanners({ page: bannerPage, limit: 10 });
      setBanners(res.data?.banners || []);
      setBannersMeta(res.meta);
    } catch (err) {
      console.error('Failed to load banners:', err);
      onShowToast?.('Failed to load campaign banners', 'error');
    } finally {
      setLoadingBanners(false);
    }
  };

  // Load Data on Tab / Filter change
  useEffect(() => {
    if (activeTab === 'promotions') {
      loadPromotions();
    } else if (activeTab === 'coupons') {
      loadCoupons();
    } else if (activeTab === 'banners') {
      loadBanners();
    }
  }, [
    activeTab,
    promoPage,
    promoSearch,
    promoStatusFilter,
    promoTypeFilter,
    promoFundingFilter,
    couponPage,
    couponSearch,
    bannerPage
  ]);

  const handleOpenCreatePromo = () => {
    setFormInitialData(null);
    setIsFormOpen(true);
  };

  const handleOpenEditPromo = (promo) => {
    setFormInitialData(promo);
    setIsDetailsOpen(false);
    setIsFormOpen(true);
  };

  const handleOpenViewPromo = (promo) => {
    setSelectedPromotion(promo);
    setIsDetailsOpen(true);
  };

  const handleQuickPauseResume = async (promo) => {
    try {
      if (promo.status === 'ACTIVE') {
        const updated = await adminService.pausePromotion(promo._id);
        onShowToast?.('Promotion paused', 'info');
        setPromotions((prev) => prev.map((p) => (p._id === promo._id ? updated : p)));
      } else if (promo.status === 'PAUSED') {
        const updated = await adminService.resumePromotion(promo._id);
        onShowToast?.('Promotion resumed', 'success');
        setPromotions((prev) => prev.map((p) => (p._id === promo._id ? updated : p)));
      }
    } catch (err) {
      onShowToast?.(err.response?.data?.message || 'Failed to update promotion status', 'error');
    }
  };

  const handleCreateCouponSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        code: couponFormData.code.trim().toUpperCase(),
        description: couponFormData.description.trim(),
        discountType: couponFormData.discountType,
        discountValue: Number(couponFormData.discountValue),
        minPurchaseAmount: couponFormData.minPurchaseAmount
          ? Math.round(Number(couponFormData.minPurchaseAmount) * 100)
          : 0,
        maxDiscountAmount: couponFormData.maxDiscountAmount
          ? Math.round(Number(couponFormData.maxDiscountAmount) * 100)
          : null,
        startDate: new Date(couponFormData.startDate).toISOString(),
        expiryDate: new Date(couponFormData.expiryDate).toISOString(),
        usageLimit: couponFormData.usageLimit ? Number(couponFormData.usageLimit) : null,
        perCustomerLimit: Number(couponFormData.perCustomerLimit) || 1,
        fundingType: couponFormData.fundingType
      };

      await adminService.createCoupon(payload);
      onShowToast?.('Coupon voucher created successfully!', 'success');
      setIsCouponModalOpen(false);
      loadCoupons();
    } catch (err) {
      onShowToast?.(err.response?.data?.message || err.message || 'Failed to create coupon', 'error');
    }
  };

  const handleSaveBannerSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingBanner) {
        await adminService.updateCampaignBanner(editingBanner._id, bannerFormData);
        onShowToast?.('Campaign banner updated successfully!', 'success');
      } else {
        await adminService.createCampaignBanner(bannerFormData);
        onShowToast?.('Campaign banner created successfully!', 'success');
      }
      setIsBannerModalOpen(false);
      loadBanners();
    } catch (err) {
      onShowToast?.(err.response?.data?.message || err.message || 'Failed to save banner', 'error');
    }
  };

  const handleDeleteBanner = async (id) => {
    if (!window.confirm('Are you sure you want to delete this campaign banner?')) return;
    try {
      await adminService.deleteCampaignBanner(id);
      onShowToast?.('Campaign banner deleted', 'info');
      loadBanners();
    } catch (err) {
      onShowToast?.(err.response?.data?.message || 'Failed to delete banner', 'error');
    }
  };

  // Status badge styling helper
  const renderStatusBadge = (status) => {
    const map = {
      ACTIVE: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      SCHEDULED: 'bg-blue-50 text-blue-700 border-blue-200',
      PAUSED: 'bg-amber-50 text-amber-700 border-amber-200',
      EXPIRED: 'bg-zinc-100 text-zinc-600 border-zinc-200',
      PENDING_APPROVAL: 'bg-purple-50 text-purple-700 border-purple-200',
      REJECTED: 'bg-red-50 text-red-700 border-red-200',
      DRAFT: 'bg-zinc-50 text-zinc-600 border-zinc-200',
      ARCHIVED: 'bg-zinc-100 text-zinc-400 border-zinc-200'
    };
    return (
      <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${map[status] || 'bg-zinc-100'}`}>
        {status}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#25233A] tracking-tight flex items-center gap-2">
            <Tag className="w-6 h-6 text-[#6655C8]" />
            Promotions & Marketing Command
          </h1>
          <p className="text-xs text-[#747287] mt-1">
            Authorised marketplace promotion engine, multi-seller budget subsidies and marketing placements
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={() => {
              const now = new Date();
              const inTwoWeeks = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);
              setCouponFormData({
                code: '',
                description: '',
                discountType: 'PERCENTAGE',
                discountValue: '',
                minPurchaseAmount: '',
                maxDiscountAmount: '',
                startDate: now.toISOString().slice(0, 16),
                expiryDate: inTwoWeeks.toISOString().slice(0, 16),
                usageLimit: '',
                perCustomerLimit: 1,
                fundingType: 'PLATFORM'
              });
              setIsCouponModalOpen(true);
            }}
            className="px-3.5 py-2 text-xs font-semibold text-[#6655C8] bg-[#F3F0FF] hover:bg-[#DCD6F5] rounded-xl transition-colors flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            Create Coupon
          </button>

          <button
            onClick={() => {
              setEditingBanner(null);
              setBannerFormData({
                title: '',
                description: '',
                desktopImage: '',
                mobileImage: '',
                ctaText: 'Shop Now',
                targetUrl: '/promotions',
                placement: 'HOMEPAGE_HERO',
                displayPriority: 1,
                isActive: true
              });
              setIsBannerModalOpen(true);
            }}
            className="px-3.5 py-2 text-xs font-semibold text-[#6655C8] bg-[#F3F0FF] hover:bg-[#DCD6F5] rounded-xl transition-colors flex items-center gap-1.5"
          >
            <ImageIcon className="w-4 h-4" />
            Create Banner
          </button>

          <button
            onClick={handleOpenCreatePromo}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#6655C8] hover:bg-[#5242b6] rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            Create Promotion
          </button>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex items-center gap-2 border-b border-[#DCD6F5] pb-px overflow-x-auto">
        <button
          onClick={() => setActiveTab('promotions')}
          className={`px-4 py-2.5 text-xs font-bold transition-colors border-b-2 whitespace-nowrap flex items-center gap-2 ${
            activeTab === 'promotions'
              ? 'border-[#6655C8] text-[#6655C8]'
              : 'border-transparent text-[#747287] hover:text-[#25233A]'
          }`}
        >
          <Tag className="w-4 h-4" />
          Promotions & Campaigns
        </button>

        <button
          onClick={() => setActiveTab('coupons')}
          className={`px-4 py-2.5 text-xs font-bold transition-colors border-b-2 whitespace-nowrap flex items-center gap-2 ${
            activeTab === 'coupons'
              ? 'border-[#6655C8] text-[#6655C8]'
              : 'border-transparent text-[#747287] hover:text-[#25233A]'
          }`}
        >
          <Layers className="w-4 h-4" />
          Coupon Vouchers
        </button>

        <button
          onClick={() => setActiveTab('banners')}
          className={`px-4 py-2.5 text-xs font-bold transition-colors border-b-2 whitespace-nowrap flex items-center gap-2 ${
            activeTab === 'banners'
              ? 'border-[#6655C8] text-[#6655C8]'
              : 'border-transparent text-[#747287] hover:text-[#25233A]'
          }`}
        >
          <ImageIcon className="w-4 h-4" />
          Campaign Banners
        </button>

        <button
          onClick={() => setActiveTab('analytics')}
          className={`px-4 py-2.5 text-xs font-bold transition-colors border-b-2 whitespace-nowrap flex items-center gap-2 ${
            activeTab === 'analytics'
              ? 'border-[#6655C8] text-[#6655C8]'
              : 'border-transparent text-[#747287] hover:text-[#25233A]'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          Performance Analytics
        </button>
      </div>

      {/* ========================================== */}
      {/* TAB 1: PROMOTIONS & CAMPAIGNS              */}
      {/* ========================================== */}
      {activeTab === 'promotions' && (
        <div className="space-y-4">
          {/* Filters Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 bg-white p-3.5 rounded-2xl border border-[#DCD6F5]">
            <div className="relative">
              <input
                type="text"
                placeholder="Search promotions by name or code..."
                value={promoSearch}
                onChange={(e) => setPromoSearch(e.target.value)}
                className="w-full pl-9 pr-3.5 py-2 text-xs rounded-xl border border-[#DCD6F5] focus:outline-hidden focus:border-[#6655C8]"
              />
              <Search className="w-4 h-4 text-[#747287] absolute left-3 top-2.5" />
            </div>

            <select
              value={promoStatusFilter}
              onChange={(e) => setPromoStatusFilter(e.target.value)}
              className="px-3 py-2 text-xs rounded-xl border border-[#DCD6F5] bg-white text-[#25233A] focus:outline-hidden focus:border-[#6655C8]"
            >
              <option value="">All Statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="SCHEDULED">Scheduled</option>
              <option value="PAUSED">Paused</option>
              <option value="PENDING_APPROVAL">Pending Review</option>
              <option value="EXPIRED">Expired</option>
              <option value="DRAFT">Draft</option>
              <option value="ARCHIVED">Archived</option>
            </select>

            <select
              value={promoTypeFilter}
              onChange={(e) => setPromoTypeFilter(e.target.value)}
              className="px-3 py-2 text-xs rounded-xl border border-[#DCD6F5] bg-white text-[#25233A] focus:outline-hidden focus:border-[#6655C8]"
            >
              <option value="">All Types</option>
              <option value="PERCENTAGE">Percentage (%)</option>
              <option value="FIXED_AMOUNT">Fixed Amount (LKR)</option>
              <option value="FREE_SHIPPING">Free Shipping</option>
              <option value="BUY_X_GET_Y">Buy X Get Y</option>
              <option value="TIERED">Tiered Spend</option>
            </select>

            <select
              value={promoFundingFilter}
              onChange={(e) => setPromoFundingFilter(e.target.value)}
              className="px-3 py-2 text-xs rounded-xl border border-[#DCD6F5] bg-white text-[#25233A] focus:outline-hidden focus:border-[#6655C8]"
            >
              <option value="">All Funding Sources</option>
              <option value="PLATFORM">Platform Funded</option>
              <option value="SELLER">Seller Funded</option>
            </select>
          </div>

          {/* Promotions Table */}
          <div className="bg-white rounded-2xl border border-[#DCD6F5] overflow-hidden shadow-xs">
            {loadingPromos ? (
              <div className="p-12 text-center text-[#747287]">
                <div className="w-8 h-8 border-3 border-[#6655C8] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                <p className="text-xs">Loading marketplace promotions...</p>
              </div>
            ) : promotions.length === 0 ? (
              <div className="p-12 text-center text-[#747287]">
                <Tag className="w-10 h-10 mx-auto text-[#DCD6F5] mb-2" />
                <p className="text-sm font-semibold text-[#25233A]">No promotions found</p>
                <p className="text-xs text-[#747287] mt-1">Try adjusting your filters or create a new campaign</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F3F0FF]/60 text-[#747287] uppercase text-[10px] tracking-wider border-b border-[#DCD6F5]">
                    <tr>
                      <th className="py-3 px-4 font-bold">Campaign Details</th>
                      <th className="py-3 px-4 font-bold">Type & Discount</th>
                      <th className="py-3 px-4 font-bold">Funding</th>
                      <th className="py-3 px-4 font-bold">Active Period</th>
                      <th className="py-3 px-4 font-bold">Usage</th>
                      <th className="py-3 px-4 font-bold">Status</th>
                      <th className="py-3 px-4 font-bold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DCD6F5]/50">
                    {promotions.map((promo) => (
                      <tr key={promo._id} className="hover:bg-[#F3F0FF]/30 transition-colors">
                        <td className="py-3 px-4">
                          <span className="font-bold text-[#25233A] block">{promo.name}</span>
                          <span className="text-[11px] font-mono text-[#747287]">/{promo.slug}</span>
                        </td>
                        <td className="py-3 px-4">
                          <span className="font-semibold text-[#25233A] block">
                            {promo.promotionType === 'PERCENTAGE'
                              ? `${promo.discountValue}% Off`
                              : promo.promotionType === 'FIXED_AMOUNT'
                              ? formatLKR(promo.discountValue * 100)
                              : promo.promotionType}
                          </span>
                          {promo.maxDiscountAmount && (
                            <span className="text-[10px] text-[#747287]">Cap: {formatLKR(promo.maxDiscountAmount)}</span>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                              promo.fundingType === 'PLATFORM'
                                ? 'bg-violet-100 text-violet-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {promo.fundingType}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-[#747287]">
                          <span className="block text-[11px]">
                            {new Date(promo.startDate).toLocaleDateString('en-GB')}
                          </span>
                          <span className="text-[10px] text-[#747287]">
                            to {new Date(promo.endDate).toLocaleDateString('en-GB')}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-medium text-[#25233A]">
                          {promo.timesUsed} {promo.usageLimit ? `/ ${promo.usageLimit}` : ''}
                        </td>
                        <td className="py-3 px-4">{renderStatusBadge(promo.status)}</td>
                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => handleOpenViewPromo(promo)}
                              className="p-1.5 text-[#747287] hover:text-[#6655C8] hover:bg-[#F3F0FF] rounded-lg transition-colors"
                              title="View Details"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleOpenEditPromo(promo)}
                              className="p-1.5 text-[#747287] hover:text-[#6655C8] hover:bg-[#F3F0FF] rounded-lg transition-colors"
                              title="Edit Promotion"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            {(promo.status === 'ACTIVE' || promo.status === 'PAUSED') && (
                              <button
                                onClick={() => handleQuickPauseResume(promo)}
                                className="p-1.5 text-[#747287] hover:text-amber-700 hover:bg-amber-50 rounded-lg transition-colors"
                                title={promo.status === 'ACTIVE' ? 'Pause' : 'Resume'}
                              >
                                {promo.status === 'ACTIVE' ? (
                                  <Pause className="w-4 h-4" />
                                ) : (
                                  <Play className="w-4 h-4" />
                                )}
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Pagination */}
            {promotionsMeta && promotionsMeta.totalPages > 1 && (
              <div className="p-3.5 bg-zinc-50/50 border-t border-[#DCD6F5] flex items-center justify-between text-xs text-[#747287]">
                <span>
                  Page {promotionsMeta.page} of {promotionsMeta.totalPages} ({promotionsMeta.total} campaigns)
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    disabled={promoPage <= 1}
                    onClick={() => setPromoPage((p) => Math.max(1, p - 1))}
                    className="p-1.5 border border-[#DCD6F5] rounded-lg hover:bg-white disabled:opacity-40"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    disabled={promoPage >= promotionsMeta.totalPages}
                    onClick={() => setPromoPage((p) => p + 1)}
                    className="p-1.5 border border-[#DCD6F5] rounded-lg hover:bg-white disabled:opacity-40"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================== */}
      {/* TAB 2: COUPON VOUCHERS                     */}
      {/* ========================================== */}
      {activeTab === 'coupons' && (
        <div className="space-y-4">
          <div className="bg-white p-3.5 rounded-2xl border border-[#DCD6F5] flex items-center justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <input
                type="text"
                placeholder="Search coupons by code or description..."
                value={couponSearch}
                onChange={(e) => setCouponSearch(e.target.value)}
                className="w-full pl-9 pr-3.5 py-2 text-xs rounded-xl border border-[#DCD6F5] focus:outline-hidden focus:border-[#6655C8]"
              />
              <Search className="w-4 h-4 text-[#747287] absolute left-3 top-2.5" />
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#DCD6F5] overflow-hidden shadow-xs">
            {loadingCoupons ? (
              <div className="p-12 text-center text-[#747287]">
                <div className="w-8 h-8 border-3 border-[#6655C8] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                <p className="text-xs">Loading coupon vouchers...</p>
              </div>
            ) : coupons.length === 0 ? (
              <div className="p-12 text-center text-[#747287]">
                <Layers className="w-10 h-10 mx-auto text-[#DCD6F5] mb-2" />
                <p className="text-sm font-semibold text-[#25233A]">No coupon vouchers found</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F3F0FF]/60 text-[#747287] uppercase text-[10px] tracking-wider border-b border-[#DCD6F5]">
                    <tr>
                      <th className="py-3 px-4 font-bold">Voucher Code</th>
                      <th className="py-3 px-4 font-bold">Discount Value</th>
                      <th className="py-3 px-4 font-bold">Min Spend</th>
                      <th className="py-3 px-4 font-bold">Expiry</th>
                      <th className="py-3 px-4 font-bold">Redemptions</th>
                      <th className="py-3 px-4 font-bold">Funding</th>
                      <th className="py-3 px-4 font-bold text-right">Active Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DCD6F5]/50">
                    {coupons.map((c) => (
                      <tr key={c._id} className="hover:bg-[#F3F0FF]/30 transition-colors">
                        <td className="py-3 px-4 font-mono font-bold text-[#25233A] tracking-wider">
                          {c.code}
                        </td>
                        <td className="py-3 px-4 font-semibold text-[#25233A]">
                          {c.discountType === 'PERCENTAGE' ? `${c.discountValue}% Off` : formatLKR(c.discountValue)}
                        </td>
                        <td className="py-3 px-4 text-[#747287]">
                          {c.minPurchaseAmount ? formatLKR(c.minPurchaseAmount) : 'None'}
                        </td>
                        <td className="py-3 px-4 text-[#747287]">
                          {new Date(c.expiryDate).toLocaleDateString('en-GB')}
                        </td>
                        <td className="py-3 px-4 font-semibold text-[#25233A]">
                          {c.timesUsed} {c.usageLimit ? `/ ${c.usageLimit}` : ''}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                              c.fundingType === 'PLATFORM'
                                ? 'bg-violet-100 text-violet-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {c.fundingType}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                              c.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-zinc-100 text-zinc-500'
                            }`}
                          >
                            {c.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {couponsMeta && couponsMeta.totalPages > 1 && (
              <div className="p-3.5 bg-zinc-50/50 border-t border-[#DCD6F5] flex items-center justify-between text-xs text-[#747287]">
                <span>
                  Page {couponsMeta.page} of {couponsMeta.totalPages} ({couponsMeta.total} coupons)
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    disabled={couponPage <= 1}
                    onClick={() => setCouponPage((p) => Math.max(1, p - 1))}
                    className="p-1.5 border border-[#DCD6F5] rounded-lg hover:bg-white disabled:opacity-40"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    disabled={couponPage >= couponsMeta.totalPages}
                    onClick={() => setCouponPage((p) => p + 1)}
                    className="p-1.5 border border-[#DCD6F5] rounded-lg hover:bg-white disabled:opacity-40"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================== */}
      {/* TAB 3: CAMPAIGN BANNERS                    */}
      {/* ========================================== */}
      {activeTab === 'banners' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-[#DCD6F5] overflow-hidden shadow-xs">
            {loadingBanners ? (
              <div className="p-12 text-center text-[#747287]">
                <div className="w-8 h-8 border-3 border-[#6655C8] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                <p className="text-xs">Loading campaign banners...</p>
              </div>
            ) : banners.length === 0 ? (
              <div className="p-12 text-center text-[#747287]">
                <ImageIcon className="w-10 h-10 mx-auto text-[#DCD6F5] mb-2" />
                <p className="text-sm font-semibold text-[#25233A]">No campaign banners placed</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F3F0FF]/60 text-[#747287] uppercase text-[10px] tracking-wider border-b border-[#DCD6F5]">
                    <tr>
                      <th className="py-3 px-4 font-bold">Banner Graphic</th>
                      <th className="py-3 px-4 font-bold">Title & Placement</th>
                      <th className="py-3 px-4 font-bold">Target Route</th>
                      <th className="py-3 px-4 font-bold">Priority</th>
                      <th className="py-3 px-4 font-bold">Performance</th>
                      <th className="py-3 px-4 font-bold">Status</th>
                      <th className="py-3 px-4 font-bold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DCD6F5]/50">
                    {banners.map((b) => (
                      <tr key={b._id} className="hover:bg-[#F3F0FF]/30 transition-colors">
                        <td className="py-3 px-4">
                          <img
                            src={b.desktopImage}
                            alt={b.title}
                            className="w-24 h-12 object-cover rounded-lg border border-[#DCD6F5]"
                            onError={(e) => {
                              e.target.style.display = 'none';
                            }}
                          />
                        </td>
                        <td className="py-3 px-4">
                          <span className="font-bold text-[#25233A] block">{b.title}</span>
                          <span className="text-[10px] font-mono text-[#6655C8] bg-[#F3F0FF] px-1.5 py-0.5 rounded">
                            {b.placement}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-mono text-[11px] text-[#747287]">{b.targetUrl}</td>
                        <td className="py-3 px-4 font-bold text-[#25233A]">#{b.displayPriority}</td>
                        <td className="py-3 px-4 text-[#747287]">
                          <span className="block text-[11px] font-semibold text-[#25233A]">
                            {b.clicksCount || 0} Clicks
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                              b.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-zinc-100 text-zinc-500'
                            }`}
                          >
                            {b.isActive ? 'Visible' : 'Hidden'}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => {
                                setEditingBanner(b);
                                setBannerFormData({
                                  title: b.title,
                                  description: b.description || '',
                                  desktopImage: b.desktopImage,
                                  mobileImage: b.mobileImage || '',
                                  ctaText: b.ctaText || 'Shop Now',
                                  targetUrl: b.targetUrl,
                                  placement: b.placement,
                                  displayPriority: b.displayPriority || 1,
                                  isActive: b.isActive
                                });
                                setIsBannerModalOpen(true);
                              }}
                              className="p-1.5 text-[#747287] hover:text-[#6655C8] hover:bg-[#F3F0FF] rounded-lg transition-colors"
                              title="Edit Banner"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteBanner(b._id)}
                              className="p-1.5 text-[#747287] hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                              title="Delete Banner"
                            >
                              <Archive className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {bannersMeta && bannersMeta.totalPages > 1 && (
              <div className="p-3.5 bg-zinc-50/50 border-t border-[#DCD6F5] flex items-center justify-between text-xs text-[#747287]">
                <span>
                  Page {bannersMeta.page} of {bannersMeta.totalPages} ({bannersMeta.total} banners)
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    disabled={bannerPage <= 1}
                    onClick={() => setBannerPage((p) => Math.max(1, p - 1))}
                    className="p-1.5 border border-[#DCD6F5] rounded-lg hover:bg-white disabled:opacity-40"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    disabled={bannerPage >= bannersMeta.totalPages}
                    onClick={() => setBannerPage((p) => p + 1)}
                    className="p-1.5 border border-[#DCD6F5] rounded-lg hover:bg-white disabled:opacity-40"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================== */}
      {/* TAB 4: PERFORMANCE ANALYTICS              */}
      {/* ========================================== */}
      {activeTab === 'analytics' && <AdminPromotionAnalytics onShowToast={onShowToast} />}

      {/* Modals */}
      <AdminPromotionForm
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        initialData={formInitialData}
        onSaved={() => {
          loadPromotions();
        }}
        onShowToast={onShowToast}
      />

      <AdminPromotionDetails
        isOpen={isDetailsOpen}
        onClose={() => setIsDetailsOpen(false)}
        promotion={selectedPromotion}
        onStatusChanged={(updated) => {
          setSelectedPromotion(updated);
          loadPromotions();
        }}
        onEdit={(promo) => handleOpenEditPromo(promo)}
        onShowToast={onShowToast}
      />

      {/* Standalone Coupon Creation Modal */}
      {isCouponModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-[#DCD6F5]">
            <div className="flex items-center justify-between pb-3 border-b border-[#DCD6F5]">
              <h3 className="text-base font-bold text-[#25233A]">Create Direct Coupon Voucher</h3>
              <button
                onClick={() => setIsCouponModalOpen(false)}
                className="p-1 text-[#747287] hover:bg-[#F3F0FF] rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCouponSubmit} className="pt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#25233A] mb-1">Coupon Voucher Code *</label>
                <input
                  type="text"
                  required
                  value={couponFormData.code}
                  onChange={(e) => setCouponFormData({ ...couponFormData, code: e.target.value.toUpperCase() })}
                  placeholder="e.g., MEGA50"
                  className="w-full px-3.5 py-2 text-xs font-mono font-bold uppercase rounded-xl border border-[#DCD6F5]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#25233A] mb-1">Discount Type</label>
                  <select
                    value={couponFormData.discountType}
                    onChange={(e) => setCouponFormData({ ...couponFormData, discountType: e.target.value })}
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-[#DCD6F5] bg-white"
                  >
                    <option value="PERCENTAGE">Percentage (%)</option>
                    <option value="FIXED">Fixed Amount (LKR)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#25233A] mb-1">Discount Value *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={couponFormData.discountValue}
                    onChange={(e) => setCouponFormData({ ...couponFormData, discountValue: e.target.value })}
                    placeholder={couponFormData.discountType === 'PERCENTAGE' ? '15' : '1000'}
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-[#DCD6F5]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#25233A] mb-1">Start Date *</label>
                  <input
                    type="datetime-local"
                    required
                    value={couponFormData.startDate}
                    onChange={(e) => setCouponFormData({ ...couponFormData, startDate: e.target.value })}
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-[#DCD6F5]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#25233A] mb-1">Expiry Date *</label>
                  <input
                    type="datetime-local"
                    required
                    value={couponFormData.expiryDate}
                    onChange={(e) => setCouponFormData({ ...couponFormData, expiryDate: e.target.value })}
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-[#DCD6F5]"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-[#DCD6F5]">
                <button
                  type="button"
                  onClick={() => setIsCouponModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-[#747287] hover:bg-[#F3F0FF] rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#6655C8] hover:bg-[#5242b6] rounded-xl"
                >
                  Create Voucher
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Banner Create / Edit Modal */}
      {isBannerModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-[#DCD6F5]">
            <div className="flex items-center justify-between pb-3 border-b border-[#DCD6F5]">
              <h3 className="text-base font-bold text-[#25233A]">
                {editingBanner ? 'Edit Campaign Banner' : 'Create Campaign Banner'}
              </h3>
              <button
                onClick={() => setIsBannerModalOpen(false)}
                className="p-1 text-[#747287] hover:bg-[#F3F0FF] rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveBannerSubmit} className="pt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#25233A] mb-1">Banner Title *</label>
                <input
                  type="text"
                  required
                  value={bannerFormData.title}
                  onChange={(e) => setBannerFormData({ ...bannerFormData, title: e.target.value })}
                  placeholder="e.g., Big Spring Savings Festival"
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-[#DCD6F5]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#25233A] mb-1">Desktop Image URL *</label>
                <input
                  type="url"
                  required
                  value={bannerFormData.desktopImage}
                  onChange={(e) => setBannerFormData({ ...bannerFormData, desktopImage: e.target.value })}
                  placeholder="https://.../banner-desktop.jpg"
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-[#DCD6F5]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#25233A] mb-1">Placement Slot</label>
                  <select
                    value={bannerFormData.placement}
                    onChange={(e) => setBannerFormData({ ...bannerFormData, placement: e.target.value })}
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-[#DCD6F5] bg-white"
                  >
                    <option value="HOMEPAGE_HERO">Homepage Hero Carousel</option>
                    <option value="HOMEPAGE_SECTION">Homepage Mid-Section</option>
                    <option value="CATEGORY_PAGE">Category Header</option>
                    <option value="CAMPAIGN_PAGE">Campaign Landing Page</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#25233A] mb-1">Display Priority</label>
                  <input
                    type="number"
                    min="1"
                    value={bannerFormData.displayPriority}
                    onChange={(e) =>
                      setBannerFormData({ ...bannerFormData, displayPriority: Number(e.target.value) })
                    }
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-[#DCD6F5]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#25233A] mb-1">Target Click URL *</label>
                <input
                  type="text"
                  required
                  value={bannerFormData.targetUrl}
                  onChange={(e) => setBannerFormData({ ...bannerFormData, targetUrl: e.target.value })}
                  placeholder="/shop?category=electronics or /promotions/..."
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-[#DCD6F5]"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-[#DCD6F5]">
                <button
                  type="button"
                  onClick={() => setIsBannerModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-[#747287] hover:bg-[#F3F0FF] rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#6655C8] hover:bg-[#5242b6] rounded-xl"
                >
                  {editingBanner ? 'Save Changes' : 'Create Banner'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
