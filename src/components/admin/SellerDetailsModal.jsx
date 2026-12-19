import { useState, useEffect } from 'react';
import {
  Store,
  Building2,
  FileText,
  Package,
  ShoppingBag,
  TrendingUp,
  Landmark,
  History,
  ShieldCheck,
  X,
  RefreshCw,
  ExternalLink,
  Percent,
  DollarSign
} from 'lucide-react';
import adminService from '../../services/adminService.js';

export default function SellerDetailsModal({ sellerId, onClose }) {
  const [activeTab, setActiveTab] = useState('overview');
  const [details, setDetails] = useState(null);
  const [performance, setPerformance] = useState(null);
  const [history, setHistory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [loadingDocId, setLoadingDocId] = useState(null);

  const handleOpenDocument = async (fileId) => {
    if (!fileId) return;
    setLoadingDocId(fileId);
    setError(null);
    try {
      const blob = await adminService.getSellerKycDocumentBlob(sellerId, fileId);
      const blobUrl = URL.createObjectURL(blob);
      window.open(blobUrl, '_blank', 'noopener,noreferrer');
      setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);
    } catch (err) {
      setError(err?.message || 'Failed to open KYC document');
    } finally {
      setLoadingDocId(null);
    }
  };

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      setError(null);
      try {
        const [det, perf, hist] = await Promise.all([
          adminService.getSellerDetails(sellerId),
          adminService.getSellerPerformance(sellerId),
          adminService.getSellerHistory(sellerId)
        ]);
        setDetails(det);
        setPerformance(perf);
        setHistory(hist);
      } catch (err) {
        setError(err?.response?.data?.message || err.message || 'Failed to load seller details');
      } finally {
        setLoading(false);
      }
    }
    if (sellerId) {
      loadData();
    }
  }, [sellerId]);

  const formatLkr = (val) => {
    if (val === undefined || val === null) return 'LKR 0';
    return `LKR ${Number(val).toLocaleString('en-US')}`;
  };

  if (loading) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#25233A]/60 backdrop-blur-xs p-4">
        <div className="bg-white p-6 rounded-3xl flex items-center space-x-3 shadow-xl">
          <RefreshCw className="w-5 h-5 text-[#6655C8] animate-spin" />
          <span className="text-xs font-bold text-[#25233A]">Loading comprehensive seller dossier...</span>
        </div>
      </div>
    );
  }

  const { seller, application, counts } = details || {};

  const TABS = [
    { id: 'overview', label: 'Overview', icon: Store },
    { id: 'business', label: 'Business Info', icon: Building2 },
    { id: 'kyc', label: 'KYC Documents', icon: FileText },
    { id: 'products', label: 'Products', icon: Package },
    { id: 'orders', label: 'Orders & Fulfillment', icon: ShoppingBag },
    { id: 'performance', label: 'Performance', icon: TrendingUp },
    { id: 'financials', label: 'Financial Summary', icon: Landmark },
    { id: 'history', label: 'Verification History', icon: History },
    { id: 'audits', label: 'Admin Activity', icon: ShieldCheck }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#25233A]/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white border border-[#DCD6F5] rounded-3xl max-w-4xl w-full p-6 shadow-2xl relative my-8 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#EAE9F1] pb-4">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 rounded-2xl bg-[#6655C8] text-white flex items-center justify-center font-bold text-lg shadow-xs">
              <Store className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-lg font-extrabold text-[#25233A] tracking-tight">{seller?.storeName}</h3>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                    seller?.status === 'APPROVED'
                      ? 'bg-emerald-100 text-emerald-800'
                      : seller?.status === 'SUSPENDED'
                      ? 'bg-rose-100 text-rose-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {seller?.status}
                </span>
              </div>
              <p className="text-xs text-[#747287]">
                ID: {seller?.sellerIdNumber || 'Pending'} • Slug: /{seller?.storeSlug} • Owner: {seller?.user?.name}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-[#747287] hover:bg-[#F3F0FF] hover:text-[#25233A] transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="p-3 my-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
            {error}
          </div>
        )}

        {/* Tab Navigation */}
        <div className="flex items-center space-x-1 border-b border-[#EAE9F1] overflow-x-auto py-2 scrollbar-none">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-[#6655C8] text-white shadow-xs'
                    : 'text-[#747287] hover:text-[#25233A] hover:bg-[#F3F0FF]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content Body */}
        <div className="overflow-y-auto space-y-4 py-4 flex-1 pr-1 text-xs text-[#25233A]">
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 rounded-2xl bg-[#F8F8FC] border border-[#DCD6F5]">
                  <span className="text-[10px] text-[#747287] uppercase font-bold">Catalog Items</span>
                  <div className="text-base font-extrabold text-[#25233A]">{counts?.totalProducts || 0}</div>
                  <span className="text-[10px] text-emerald-600 font-semibold">{counts?.activeProducts} active</span>
                </div>
                <div className="p-3 rounded-2xl bg-[#F8F8FC] border border-[#DCD6F5]">
                  <span className="text-[10px] text-[#747287] uppercase font-bold">Total Orders</span>
                  <div className="text-base font-extrabold text-[#25233A]">{counts?.totalOrders || 0}</div>
                  <span className="text-[10px] text-[#747287]">Lifetime suborders</span>
                </div>
                <div className="p-3 rounded-2xl bg-[#F8F8FC] border border-[#DCD6F5]">
                  <span className="text-[10px] text-[#747287] uppercase font-bold">Gross Sales</span>
                  <div className="text-base font-extrabold text-[#25233A]">
                    {formatLkr(seller?.earnings?.totalSales)}
                  </div>
                  <span className="text-[10px] text-[#747287]">Goods value</span>
                </div>
                <div className="p-3 rounded-2xl bg-[#F8F8FC] border border-[#DCD6F5]">
                  <span className="text-[10px] text-[#747287] uppercase font-bold">Commission Rate</span>
                  <div className="text-base font-extrabold text-[#6655C8]">
                    {seller?.commissionRate !== null ? `${seller?.commissionRate}%` : '10% (Default)'}
                  </div>
                  <span className="text-[10px] text-[#747287]">0% courier fee</span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#F8F8FC] border border-[#DCD6F5] space-y-2">
                <h4 className="font-bold text-[#25233A] uppercase tracking-wider text-[11px]">Store Description</h4>
                <p className="text-xs text-[#747287] leading-relaxed">
                  {seller?.storeDescription || 'No merchant description provided.'}
                </p>
              </div>

              {seller?.suspensionReason && (
                <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 space-y-1">
                  <h4 className="font-bold text-rose-800 text-[11px]">Suspension Note</h4>
                  <p className="text-xs text-rose-700">{seller.suspensionReason}</p>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: BUSINESS INFORMATION */}
          {activeTab === 'business' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-[#F8F8FC] border border-[#DCD6F5] space-y-2">
                <h4 className="font-bold text-[#6655C8] uppercase tracking-wider text-[11px]">
                  Business Registration Dossier
                </h4>
                <div className="space-y-1.5">
                  <div><span className="text-[#747287]">Store Name:</span> <span className="font-bold">{seller?.storeName}</span></div>
                  <div><span className="text-[#747287]">Business Type:</span> {seller?.businessType}</div>
                  <div><span className="text-[#747287]">Registration Number:</span> <span className="font-mono">{seller?.businessRegistrationNumber || 'N/A'}</span></div>
                  <div><span className="text-[#747287]">NIC Number:</span> <span className="font-mono">{seller?.maskedNicNumber || 'N/A'}</span></div>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#F8F8FC] border border-[#DCD6F5] space-y-2">
                <h4 className="font-bold text-[#6655C8] uppercase tracking-wider text-[11px]">
                  Operating Address & Contact
                </h4>
                <div className="space-y-1.5">
                  <div><span className="text-[#747287]">Business Email:</span> {seller?.businessEmail}</div>
                  <div><span className="text-[#747287]">Business Phone:</span> {seller?.businessPhone}</div>
                  <div>
                    <span className="text-[#747287]">Street Address:</span> {seller?.businessAddress?.street}, {seller?.businessAddress?.city}
                  </div>
                  <div>
                    <span className="text-[#747287]">District / Province:</span> {seller?.businessAddress?.district}, {seller?.businessAddress?.province}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: KYC DOCUMENTS */}
          {activeTab === 'kyc' && (
            <div className="space-y-3">
              <h4 className="font-bold text-[#25233A] text-xs">Submitted Verification Files</h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3 rounded-2xl border border-[#DCD6F5] bg-white space-y-2">
                  <span className="font-bold">NIC Front Side</span>
                  <div className="text-[11px] text-[#747287]">
                    National Identity Card front scan.
                  </div>
                  {application?.kycInfo?.nicFrontDocument?.fileId ? (
                    <button
                      type="button"
                      disabled={loadingDocId === application.kycInfo.nicFrontDocument.fileId}
                      onClick={() => handleOpenDocument(application.kycInfo.nicFrontDocument.fileId)}
                      className="inline-flex items-center space-x-1 text-xs font-bold text-[#6655C8] hover:text-[#5846B7] disabled:opacity-50"
                    >
                      <span>{loadingDocId === application.kycInfo.nicFrontDocument.fileId ? 'Opening...' : 'View NIC Front'}</span>
                      <ExternalLink className="w-3 h-3" />
                    </button>
                  ) : (
                    <span className="text-[10px] text-amber-600">Pending upload</span>
                  )}
                </div>

                <div className="p-3 rounded-2xl border border-[#DCD6F5] bg-white space-y-2">
                  <span className="font-bold">NIC Back Side</span>
                  <div className="text-[11px] text-[#747287]">
                    National Identity Card reverse scan.
                  </div>
                  {application?.kycInfo?.nicBackDocument?.fileId ? (
                    <button
                      type="button"
                      disabled={loadingDocId === application.kycInfo.nicBackDocument.fileId}
                      onClick={() => handleOpenDocument(application.kycInfo.nicBackDocument.fileId)}
                      className="inline-flex items-center space-x-1 text-xs font-bold text-[#6655C8] hover:text-[#5846B7] disabled:opacity-50"
                    >
                      <span>{loadingDocId === application.kycInfo.nicBackDocument.fileId ? 'Opening...' : 'View NIC Back'}</span>
                      <ExternalLink className="w-3 h-3" />
                    </button>
                  ) : (
                    <span className="text-[10px] text-amber-600">Pending upload</span>
                  )}
                </div>

                <div className="p-3 rounded-2xl border border-[#DCD6F5] bg-white space-y-2">
                  <span className="font-bold">Business Registration Form</span>
                  <div className="text-[11px] text-[#747287]">
                    Registered Business Certificate.
                  </div>
                  {application?.businessInfo?.businessRegistrationDocument?.fileId ? (
                    <button
                      type="button"
                      disabled={loadingDocId === application.businessInfo.businessRegistrationDocument.fileId}
                      onClick={() => handleOpenDocument(application.businessInfo.businessRegistrationDocument.fileId)}
                      className="inline-flex items-center space-x-1 text-xs font-bold text-[#6655C8] hover:text-[#5846B7] disabled:opacity-50"
                    >
                      <span>{loadingDocId === application.businessInfo.businessRegistrationDocument.fileId ? 'Opening...' : 'View Certificate'}</span>
                      <ExternalLink className="w-3 h-3" />
                    </button>
                  ) : (
                    <span className="text-[10px] text-[#747287]">Unregistered / Individual</span>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: PRODUCTS */}
          {activeTab === 'products' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-[#25233A] text-xs">Merchandise Summary</h4>
                <span className="text-[11px] text-[#747287]">{counts?.totalProducts} items cataloged</span>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800">
                  <span className="text-[10px] font-bold">Active Live</span>
                  <div className="text-base font-extrabold">{counts?.activeProducts}</div>
                </div>
                <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800">
                  <span className="text-[10px] font-bold">Pending Review</span>
                  <div className="text-base font-extrabold">{counts?.pendingProducts}</div>
                </div>
                <div className="p-3 rounded-2xl bg-[#F3F0FF] border border-[#DCD6F5] text-[#25233A]">
                  <span className="text-[10px] font-bold">Total Catalog</span>
                  <div className="text-base font-extrabold">{counts?.totalProducts}</div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: ORDERS & FULFILLMENT */}
          {activeTab === 'orders' && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 rounded-2xl bg-[#F8F8FC] border border-[#DCD6F5]">
                  <span className="text-[10px] text-[#747287] font-bold">Total Suborders</span>
                  <div className="text-base font-extrabold">{performance?.totalOrders || 0}</div>
                </div>
                <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800">
                  <span className="text-[10px] font-bold">Completed</span>
                  <div className="text-base font-extrabold">{performance?.completedOrders || 0}</div>
                </div>
                <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800">
                  <span className="text-[10px] font-bold">Cancelled</span>
                  <div className="text-base font-extrabold">{performance?.cancelledOrders || 0}</div>
                </div>
                <div className="p-3 rounded-2xl bg-[#F3F0FF] border border-[#DCD6F5] text-[#25233A]">
                  <span className="text-[10px] font-bold">Fulfillment Rate</span>
                  <div className="text-base font-extrabold">{performance?.fulfillmentRate || 100}%</div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: PERFORMANCE */}
          {activeTab === 'performance' && (
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3 rounded-2xl bg-[#F8F8FC] border border-[#DCD6F5]">
                  <span className="text-[10px] text-[#747287] font-bold">Average Order Value</span>
                  <div className="text-base font-extrabold">{formatLkr(performance?.avgOrderValue)}</div>
                </div>
                <div className="p-3 rounded-2xl bg-[#F8F8FC] border border-[#DCD6F5]">
                  <span className="text-[10px] text-[#747287] font-bold">Return Invocations</span>
                  <div className="text-base font-extrabold">{performance?.returnRequestsCount || 0}</div>
                  <span className="text-[10px] text-[#747287]">{performance?.returnRate || 0}% rate</span>
                </div>
                <div className="p-3 rounded-2xl bg-[#F8F8FC] border border-[#DCD6F5]">
                  <span className="text-[10px] text-[#747287] font-bold">Courier Dispatched</span>
                  <div className="text-base font-extrabold">
                    {formatLkr(performance?.financials?.shippingReimbursed)}
                  </div>
                  <span className="text-[10px] text-emerald-600 font-bold">100% reimbursed</span>
                </div>
              </div>
            </div>
          )}

          {/* TAB 7: FINANCIAL SUMMARY */}
          {activeTab === 'financials' && (
            <div className="p-4 rounded-2xl bg-[#F8F8FC] border border-[#DCD6F5] space-y-3">
              <div className="flex items-center justify-between border-b border-[#DCD6F5] pb-2">
                <span className="font-bold text-xs uppercase text-[#6655C8]">Authoritative Ledger Overview</span>
                <span className="text-[10px] text-[#747287]">Currency: LKR</span>
              </div>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#747287]">Eligible Product Selling Total:</span>
                  <span className="font-bold">{formatLkr(seller?.earnings?.totalSales)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#747287]">Platform Commission Deducted:</span>
                  <span className="font-bold text-[#6655C8]">
                    - {formatLkr(seller?.earnings?.totalCommission)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#747287]">Courier Charges Reimbursed:</span>
                  <span className="font-bold text-emerald-600">
                    + {formatLkr(performance?.financials?.shippingReimbursed)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-[#DCD6F5] pt-2">
                  <span className="font-bold">Total Net Seller Earned:</span>
                  <span className="font-extrabold text-[#25233A]">
                    {formatLkr(seller?.earnings?.totalEarned)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-[#DCD6F5] pt-2 text-[11px]">
                  <span className="text-[#747287]">Pending Payout Balance:</span>
                  <span className="font-bold text-amber-600">{formatLkr(seller?.earnings?.pendingBalance)}</span>
                </div>
                <div className="flex justify-between text-[11px]">
                  <span className="text-[#747287]">Total Settled & Paid:</span>
                  <span className="font-bold text-emerald-600">{formatLkr(seller?.earnings?.paidBalance)}</span>
                </div>
              </div>
            </div>
          )}

          {/* TAB 8: VERIFICATION HISTORY */}
          {activeTab === 'history' && (
            <div className="space-y-3">
              <h4 className="font-bold text-[#25233A] text-xs">Application & State Transition Timeline</h4>
              {history?.history?.length > 0 ? (
                <div className="divide-y divide-[#EAE9F1] space-y-2">
                  {history.history.map((event, idx) => (
                    <div key={idx} className="pt-2 text-xs flex items-start justify-between">
                      <div>
                        <span className="font-bold text-[#25233A] font-mono text-[11px]">{event.action}</span>
                        <p className="text-[11px] text-[#747287]">{event.notes || event.reason || 'Event recorded'}</p>
                      </div>
                      <span className="text-[10px] text-[#747287] shrink-0 ml-3">
                        {new Date(event.timestamp).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-[#747287] text-xs">No history recorded.</p>
              )}
            </div>
          )}

          {/* TAB 9: ADMINISTRATIVE ACTIVITY */}
          {activeTab === 'audits' && (
            <div className="space-y-3">
              <h4 className="font-bold text-[#25233A] text-xs">Administrative Audit Log Stream</h4>
              {history?.history?.filter((e) => e.source === 'SYSTEM_AUDIT_LOG').length > 0 ? (
                <div className="divide-y divide-[#EAE9F1] space-y-2">
                  {history.history
                    .filter((e) => e.source === 'SYSTEM_AUDIT_LOG')
                    .map((item, idx) => (
                      <div key={idx} className="pt-2 text-xs flex items-start justify-between">
                        <div>
                          <span className="font-bold text-[#6655C8] font-mono text-[11px]">{item.action}</span>
                          <span className="text-[11px] text-[#747287] ml-2">by {item.user?.name || item.userRole}</span>
                          <p className="text-[11px] text-[#747287] mt-0.5">{item.reason}</p>
                        </div>
                        <span className="text-[10px] text-[#747287] shrink-0">
                          {new Date(item.timestamp).toLocaleString()}
                        </span>
                      </div>
                    ))}
                </div>
              ) : (
                <p className="text-[#747287] text-xs">No system audit actions for this seller.</p>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-[#EAE9F1] pt-3 flex items-center justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-[#DCD6F5] text-[#747287] hover:bg-[#F3F0FF] text-xs font-semibold rounded-xl transition-all"
          >
            Close Dossier
          </button>
        </div>
      </div>
    </div>
  );
}
