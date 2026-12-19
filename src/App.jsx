import { useState, useEffect, useCallback, lazy, Suspense } from 'react';
import { Routes, Route, Navigate, useNavigate, useLocation, Link } from 'react-router-dom';
import Header from './components/Header.jsx';
import HomePage from './components/pages/HomePage.jsx';
import ProductCataloguePage from './components/pages/ProductCataloguePage.jsx';
import ProductDetailPage from './components/pages/ProductDetailPage.jsx';
import CartPage from './components/pages/CartPage.jsx';
import CheckoutPage from './components/pages/CheckoutPage.jsx';
import OrderSuccessPage from './components/pages/OrderSuccessPage.jsx';
import CustomerAccountPage from './components/pages/CustomerAccountPage.jsx';
import SellerStorefrontPage from './components/pages/SellerStorefrontPage.jsx';
import AdminReturnManagement from './components/AdminReturnManagement.jsx';
import AdminPayoutManagement from './components/AdminPayoutManagement.jsx';
import SellerRegistrationWizard from './components/SellerRegistrationWizard.jsx';
import SellerRegistrationStatus from './components/SellerRegistrationStatus.jsx';
import CustomerDashboard from './components/CustomerDashboard.jsx';
import LoginPage from './components/pages/LoginPage.jsx';
import AdminLoginPage from './components/pages/AdminLoginPage.jsx';
import MerchantLoginPage from './components/pages/MerchantLoginPage.jsx';
import RegisterPage from './components/pages/RegisterPage.jsx';
import ForgotPasswordPage from './components/pages/ForgotPasswordPage.jsx';
import ResetPasswordPage from './components/pages/ResetPasswordPage.jsx';
import VerifyEmailPage from './components/pages/VerifyEmailPage.jsx';
import Footer from './components/Footer.jsx';
import NotFoundPage from './components/pages/NotFoundPage.jsx';
import ProtectedRoute from './components/routes/ProtectedRoute.jsx';
import AdminRoute from './components/routes/AdminRoute.jsx';
import SellerRoute from './components/routes/SellerRoute.jsx';
import { useAuth } from './context/AuthContext.jsx';
import { returnService, payoutService } from './services/api.js';
import { downloadCsv } from './utils/formatters.js';
import { getActivePortalHost, PORTAL_TYPES } from './utils/portalHost.js';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

// Phase 3: Seller Portal Code-Split Views
const SellerPortalLayout = lazy(() => import('./components/seller/SellerPortalLayout.jsx'));
const SellerDashboardOverview = lazy(() => import('./components/seller/SellerDashboardOverview.jsx'));
const SellerProductList = lazy(() => import('./components/seller/SellerProductList.jsx'));
const SellerProductForm = lazy(() => import('./components/seller/SellerProductForm.jsx'));
const SellerInventoryView = lazy(() => import('./components/seller/SellerInventoryView.jsx'));
const SellerOrdersView = lazy(() => import('./components/seller/SellerOrdersView.jsx'));
const SellerShipmentsView = lazy(() => import('./components/seller/SellerShipmentsView.jsx'));
const SellerReturnsView = lazy(() => import('./components/seller/SellerReturnsView.jsx'));
const SellerFinancesView = lazy(() => import('./components/seller/SellerFinancesView.jsx'));
const SellerStoreSettingsView = lazy(() => import('./components/seller/SellerStoreSettingsView.jsx'));
const SellerProfileView = lazy(() => import('./components/seller/SellerProfileView.jsx'));

// Phase 4: Super Admin Command Centre Views (Lazy loaded with code-splitting)
const AdminLayout = lazy(() => import('./components/admin/AdminLayout.jsx'));
const AdminDashboardOverview = lazy(() => import('./components/admin/AdminDashboardOverview.jsx'));
const AdminStaffView = lazy(() => import('./components/admin/AdminStaffView.jsx'));
const AdminAuditLogsView = lazy(() => import('./components/admin/AdminAuditLogsView.jsx'));
const SellerManagement = lazy(() => import('./components/admin/SellerManagement.jsx'));
const ProductModerationQueue = lazy(() => import('./components/admin/ProductModerationQueue.jsx'));
const CategoryManagementView = lazy(() => import('./components/admin/CategoryManagementView.jsx'));
const BrandManagementView = lazy(() => import('./components/admin/BrandManagementView.jsx'));
const AdminOrdersView = lazy(() => import('./components/admin/AdminOrdersView.jsx'));
const AdminShipmentsView = lazy(() => import('./components/admin/AdminShipmentsView.jsx'));
const AdminCouriersView = lazy(() => import('./components/admin/AdminCouriersView.jsx'));

// Phase 4.4: Financial Management, Seller Wallets & Reconciliation Centre
const AdminFinancialOverview = lazy(() => import('./components/admin/AdminFinancialOverview.jsx'));
const AdminFinancialLedgerView = lazy(() => import('./components/admin/AdminFinancialLedgerView.jsx'));
const AdminSellerWalletsView = lazy(() => import('./components/admin/AdminSellerWalletsView.jsx'));
const AdminSettlementsView = lazy(() => import('./components/admin/AdminSettlementsView.jsx'));
const AdminFinancialReconciliation = lazy(() => import('./components/admin/AdminFinancialReconciliation.jsx'));
const AdminFinancialReports = lazy(() => import('./components/admin/AdminFinancialReports.jsx'));

// Phase 4.5: Customer Management, Support & Returns Command Centre
const AdminCustomersView = lazy(() => import('./components/admin/AdminCustomersView.jsx'));
const AdminSupportTicketsView = lazy(() => import('./components/admin/AdminSupportTicketsView.jsx'));
const AdminReturnsManagementView = lazy(() => import('./components/admin/AdminReturnsManagementView.jsx'));
const AdminCustomerAnalytics = lazy(() => import('./components/admin/AdminCustomerAnalytics.jsx'));

// Phase 4.6: Promotions, Discounts & Marketing Management
const AdminPromotionsView = lazy(() => import('./components/admin/AdminPromotionsView.jsx'));

function SellerViewFallback() {
  return (
    <div className="p-12 text-center space-y-3">
      <div className="w-8 h-8 border-3 border-[#6655C8] border-t-transparent rounded-full animate-spin mx-auto" />
      <span className="text-xs text-[#747287]">Loading merchant operations...</span>
    </div>
  );
}

function AdminViewFallback() {
  return (
    <div className="p-12 text-center space-y-3">
      <div className="w-8 h-8 border-3 border-[#6655C8] border-t-transparent rounded-full animate-spin mx-auto" />
      <span className="text-xs text-[#747287]">Loading Command Centre...</span>
    </div>
  );
}

export default function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, isSuperAdmin, isAdmin, refreshSellerStatus, refreshUser } = useAuth();

  // Always reset viewport scroll to top on route or query changes (preserving explicit #hash links)
  useEffect(() => {
    if (location.hash) {
      const target = document.getElementById(location.hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    document.documentElement.scrollTop = 0;
  }, [location.pathname, location.search, location.hash]);

  const activePortalHost = getActivePortalHost();
  const isAdminHost = activePortalHost === PORTAL_TYPES.ADMIN;
  const isMerchantHost = activePortalHost === PORTAL_TYPES.MERCHANT;

  const isAdminRoute = isAdminHost || location.pathname.startsWith('/admin');
  const isMerchantLoginRoute =
    location.pathname === '/merchant/login' || location.pathname === '/seller/login';
  const isSellerPortalRoute =
    isMerchantHost ||
    isMerchantLoginRoute ||
    (location.pathname.startsWith('/seller') &&
      !location.pathname.startsWith('/seller/onboarding') &&
      !location.pathname.startsWith('/seller/status'));
  const isPortalRoute = isAdminRoute || isSellerPortalRoute;

  const [returns, setReturns] = useState([]);
  const [settlements, setSettlements] = useState([]);
  const [toast, setToast] = useState(null);

  // Load initial marketplace return & settlement datasets only when authenticated with administrative privileges
  useEffect(() => {
    if (!isAuthenticated || (!isSuperAdmin && !isAdmin)) {
      return;
    }

    async function loadData() {
      try {
        const [loadedReturns, loadedSettlements] = await Promise.all([
          returnService.getAllReturns(),
          payoutService.listSettlements()
        ]);
        setReturns(loadedReturns || []);
        setSettlements(loadedSettlements || []);
      } catch (err) {
        console.error('Failed to load initial marketplace data:', err);
      }
    }
    loadData();
  }, [isAuthenticated, isSuperAdmin, isAdmin]);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4500);
  }, []);

  // Return actions (Preserved with original signatures)
  const handleRequestReturn = async (data) => {
    const newReq = await returnService.createReturnRequest(data);
    setReturns([newReq, ...returns]);
    showToast(`Return request #${newReq.returnNumber} submitted successfully!`);
  };

  // Payout actions (Preserved with original signatures)
  const handleGenerateSettlement = async (genData) => {
    const newSettlement = await payoutService.generateWeeklySettlement(genData);
    setSettlements([newSettlement, ...settlements]);
    showToast(`Weekly Settlement (${newSettlement.settlementReference}) generated successfully!`);
  };

  const handleApproveSettlement = async (id) => {
    const updated = await payoutService.approveSettlement(id);
    setSettlements(settlements.map((s) => (s._id === id ? updated : s)));
    showToast(`Settlement ${updated.settlementReference} approved for payment!`);
  };

  const handleHoldSettlement = async (id, holdReason) => {
    const updated = await payoutService.holdSettlement(id, holdReason);
    setSettlements(settlements.map((s) => (s._id === id ? updated : s)));
    showToast(`Settlement ${updated.settlementReference} placed on hold.`);
  };

  const handleReleaseHold = async (id) => {
    const updated = await payoutService.releaseSettlementHold(id);
    setSettlements(settlements.map((s) => (s._id === id ? updated : s)));
    showToast(`Hold released on settlement ${updated.settlementReference}.`);
  };

  const handleRecordManualPayout = async (id, payoutData) => {
    const updated = await payoutService.recordManualPayout(id, payoutData);
    setSettlements(settlements.map((s) => (s._id === id ? updated : s)));
    showToast(`Manual bank payout recorded for ${updated.settlementReference}!`);
  };

  const handleExportCsv = (filteredSettlements) => {
    const csvContent = payoutService.generateCsvExport(filteredSettlements);
    const filename = `Kade_Ceylon_Weekly_Payouts_${new Date().toISOString().slice(0, 10)}.csv`;
    downloadCsv(filename, csvContent);
    showToast(`Weekly payout report exported to ${filename}`);
  };

  return (
    <div className="min-h-screen bg-[#F8F8FC] flex flex-col font-sans text-[#25233A]">
      {/* Toast Notification Notification Area */}
      {toast && (
        <div className="fixed top-5 right-5 z-50 flex items-center space-x-3 bg-white text-[#25233A] px-4 py-3 rounded-2xl shadow-xl border border-[#EAE9F1] animate-fade-in max-w-md">
          {toast.type === 'success' && <CheckCircle2 className="w-5 h-5 text-[#15803D] shrink-0" />}
          {toast.type === 'error' && <AlertCircle className="w-5 h-5 text-[#DC2626] shrink-0" />}
          {toast.type === 'info' && <Info className="w-5 h-5 text-[#6655C8] shrink-0" />}
          <span className="text-xs font-medium flex-1">{toast.message}</span>
          <button
            onClick={() => setToast(null)}
            className="text-[#747287] hover:text-[#25233A] p-0.5 rounded-lg"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Skip Link for Keyboard Accessibility */}
      {!isPortalRoute && (
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
      )}

      {/* Top Header Navigation with Search, Categories & Cart Drawer (Hidden on Admin & Seller Portals) */}
      {!isPortalRoute && <Header />}

      {/* Main Content Area */}
      <main
        id="main-content"
        tabIndex={-1}
        className={
          isPortalRoute
            ? 'flex-1 w-full focus:outline-none'
            : 'flex-1 max-w-[1400px] w-full mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 focus:outline-none'
        }
      >
        <Routes>
          {/* Dedicated Subdomain Root Entrypoints (admin.kadeceylon.lk & merchant.kadeceylon.lk) */}
          {isAdminHost && (
            <>
              <Route path="/" element={<AdminLoginPage />} />
              <Route path="/login" element={<AdminLoginPage />} />
              <Route path="/admin/login" element={<AdminLoginPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />
            </>
          )}

          {isMerchantHost && (
            <>
              <Route path="/" element={<MerchantLoginPage />} />
              <Route path="/login" element={<MerchantLoginPage />} />
              <Route path="/merchant/login" element={<MerchantLoginPage />} />
              <Route path="/seller/login" element={<MerchantLoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />
              <Route path="/verify-email" element={<VerifyEmailPage />} />
            </>
          )}

          {!isAdminHost && !isMerchantHost && (
            <>
              {/* Phase 2: Marketplace Homepage */}
              <Route path="/" element={<HomePage />} />

              {/* Phase 2: Product Catalogue & Details */}
              <Route path="/products" element={<ProductCataloguePage />} />
              <Route path="/product/:slug" element={<ProductDetailPage />} />

              {/* Phase 2: Shopping Bag & Multi-Vendor Checkout */}
              <Route path="/cart" element={<CartPage />} />
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route path="/order-success/:orderNumber" element={<OrderSuccessPage />} />

              {/* Phase 2: Verified Merchant Public Storefront */}
              <Route path="/store/:slug" element={<SellerStorefrontPage />} />

              {/* Phase 2: Customer Account, Orders & Wishlist (Guarded) */}
              <Route element={<ProtectedRoute />}>
                <Route path="/account/*" element={<CustomerAccountPage />} />
              </Route>

              {/* Public Customer Authentication Routes (kadeceylon.lk/login) */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />
              <Route path="/verify-email" element={<VerifyEmailPage />} />

              {/* Dedicated Merchant Login Path Aliases (for localhost / single-domain access) */}
              <Route path="/merchant/login" element={<MerchantLoginPage />} />
              <Route path="/seller/login" element={<MerchantLoginPage />} />

              {/* Customer / Public Marketplace Return Portal */}
              <Route
                path="/customer/returns"
                element={
                  <CustomerDashboard returns={returns} onRequestReturn={handleRequestReturn} />
                }
              />
              <Route path="/returns" element={<Navigate to="/customer/returns" replace />} />
            </>
          )}

          {/* Seller Onboarding (Public entry with inline auth gate) & KYC Status Route */}
          {!isAdminHost && (
            <>
              <Route
                path="/seller/onboarding"
                element={
                  <SellerRegistrationWizard
                    onApplicationSubmitted={async () => {
                      await refreshSellerStatus();
                      navigate('/seller/status');
                      showToast('Seller application submitted successfully for Super Admin review!');
                    }}
                    onGoToStatus={() => navigate('/seller/status')}
                  />
                }
              />
              <Route element={<ProtectedRoute />}>
                <Route
                  path="/seller/status"
                  element={
                    <SellerRegistrationStatus
                      onStartRegistration={() => navigate('/seller/onboarding')}
                      onGoToDashboard={async () => {
                        await refreshUser();
                        navigate('/seller/dashboard');
                      }}
                    />
                  }
                />
              </Route>

              {/* Phase 3: Operational Seller Portal Routes (Guarded: Super Admin Approval Strictly Enforced) */}
              <Route element={<SellerRoute />}>
                <Route
                  path="/seller"
                  element={
                    <Suspense fallback={<SellerViewFallback />}>
                      <SellerPortalLayout />
                    </Suspense>
                  }
                >
                  <Route index element={<Navigate to="/seller/dashboard" replace />} />
                  <Route path="dashboard" element={<SellerDashboardOverview />} />
                  <Route path="products" element={<SellerProductList />} />
                  <Route path="products/new" element={<SellerProductForm />} />
                  <Route path="products/edit/:id" element={<SellerProductForm />} />
                  <Route path="inventory" element={<SellerInventoryView />} />
                  <Route path="orders" element={<SellerOrdersView />} />
                  <Route path="shipments" element={<SellerShipmentsView />} />
                  <Route path="returns" element={<SellerReturnsView />} />
                  <Route path="finances" element={<SellerFinancesView />} />
                  <Route path="store-settings" element={<SellerStoreSettingsView />} />
                  <Route path="profile" element={<SellerProfileView />} />
                </Route>
              </Route>
            </>
          )}

          {/* Phase 4: Enterprise Admin Login & Command Centre Routes */}
          {!isMerchantHost && (
            <>
              <Route path="/admin/login" element={<AdminLoginPage />} />
              <Route element={<AdminRoute />}>
                <Route
                  path="/admin"
                  element={
                    <Suspense fallback={<AdminViewFallback />}>
                      <AdminLayout />
                    </Suspense>
                  }
                >
                  <Route index element={<Navigate to="/admin/dashboard" replace />} />
                  <Route path="dashboard" element={<AdminDashboardOverview />} />
                  <Route
                    path="sellers"
                    element={
                      <SellerManagement onShowToast={(msg, type) => showToast(msg, type || 'success')} />
                    }
                  />
                  <Route
                    path="seller-applications"
                    element={
                      <SellerManagement onShowToast={(msg, type) => showToast(msg, type || 'success')} />
                    }
                  />
                  <Route
                    path="products"
                    element={
                      <ProductModerationQueue onShowToast={(msg, type) => showToast(msg, type || 'success')} />
                    }
                  />
                  <Route
                    path="categories"
                    element={
                      <CategoryManagementView onShowToast={(msg, type) => showToast(msg, type || 'success')} />
                    }
                  />
                  <Route
                    path="brands"
                    element={
                      <BrandManagementView onShowToast={(msg, type) => showToast(msg, type || 'success')} />
                    }
                  />
                  <Route
                    path="orders"
                    element={
                      <AdminOrdersView onShowToast={(msg, type) => showToast(msg, type || 'success')} />
                    }
                  />
                  <Route
                    path="shipments"
                    element={
                      <AdminShipmentsView onShowToast={(msg, type) => showToast(msg, type || 'success')} />
                    }
                  />
                  <Route
                    path="couriers"
                    element={
                      <AdminCouriersView onShowToast={(msg, type) => showToast(msg, type || 'success')} />
                    }
                  />
                  {/* Phase 4.4: Financial Management, Seller Wallets & Reconciliation */}
                  <Route
                    path="finances"
                    element={
                      <AdminFinancialOverview onShowToast={(msg, type) => showToast(msg, type || 'success')} />
                    }
                  />
                  <Route
                    path="finances/ledger"
                    element={
                      <AdminFinancialLedgerView onShowToast={(msg, type) => showToast(msg, type || 'success')} />
                    }
                  />
                  <Route
                    path="finances/wallets"
                    element={
                      <AdminSellerWalletsView onShowToast={(msg, type) => showToast(msg, type || 'success')} />
                    }
                  />
                  <Route
                    path="finances/settlements"
                    element={
                      <AdminSettlementsView onShowToast={(msg, type) => showToast(msg, type || 'success')} />
                    }
                  />
                  <Route
                    path="finances/reconciliation"
                    element={
                      <AdminFinancialReconciliation onShowToast={(msg, type) => showToast(msg, type || 'success')} />
                    }
                  />
                  <Route
                    path="finances/reports"
                    element={
                      <AdminFinancialReports onShowToast={(msg, type) => showToast(msg, type || 'success')} />
                    }
                  />
                  <Route path="staff" element={<AdminStaffView />} />
                  <Route path="audit-logs" element={<AdminAuditLogsView />} />
                  {/* Phase 4.5: Customer Management, Support & Returns Command Centre */}
                  <Route
                    path="customers"
                    element={
                      <AdminCustomersView onShowToast={(msg, type) => showToast(msg, type || 'success')} />
                    }
                  />
                  <Route
                    path="support"
                    element={
                      <AdminSupportTicketsView onShowToast={(msg, type) => showToast(msg, type || 'success')} />
                    }
                  />
                  <Route
                    path="returns"
                    element={
                      <AdminReturnsManagementView onShowToast={(msg, type) => showToast(msg, type || 'success')} />
                    }
                  />
                  <Route
                    path="customer-analytics"
                    element={
                      <AdminCustomerAnalytics onShowToast={(msg, type) => showToast(msg, type || 'success')} />
                    }
                  />
                  {/* Phase 4.6: Promotions, Discounts & Marketing Management */}
                  <Route
                    path="promotions"
                    element={
                      <AdminPromotionsView onShowToast={(msg, type) => showToast(msg, type || 'success')} />
                    }
                  />
                  <Route
                    path="payouts"
                    element={
                      <AdminPayoutManagement
                        settlements={settlements}
                        onGenerateSettlement={handleGenerateSettlement}
                        onApproveSettlement={handleApproveSettlement}
                        onHoldSettlement={handleHoldSettlement}
                        onReleaseHold={handleReleaseHold}
                        onRecordManualPayout={handleRecordManualPayout}
                        onExportCsv={handleExportCsv}
                      />
                    }
                  />
                </Route>
              </Route>
            </>
          )}

          {/* Fallback Route */}
          <Route
            path="*"
            element={
              isAdminHost || isMerchantHost ? <Navigate to="/" replace /> : <NotFoundPage />
            }
          />
        </Routes>
      </main>

      {/* Global Marketplace Footer */}
      {!isPortalRoute && <Footer />}
    </div>
  );
}
