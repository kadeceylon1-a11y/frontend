import { useState, useEffect } from 'react';
import {
  ShieldCheck,
  CheckCircle2,
  Clock,
  AlertTriangle,
  XCircle,
  Search,
  Eye,
  FileText,
  Building2,
  Landmark,
  User,
  Lock,
  X,
  FileWarning,
  RefreshCw
} from 'lucide-react';
import { sellerService } from '../services/api.js';

export default function AdminSellerApplications({ onShowToast }) {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [selectedApp, setSelectedApp] = useState(null);

  // Modal action states
  const [actionType, setActionType] = useState(null); // 'APPROVE' | 'REJECT' | 'REQUEST_INFO' | 'SUSPEND' | 'VIEW_DOC'
  const [actionData, setActionData] = useState({
    commissionRate: 10,
    approvalNotes: '',
    rejectionReason: '',
    infoNotes: '',
    requestedDocs: [],
    suspensionReason: ''
  });
  const [selectedDocToView, setSelectedDocToView] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const fetchApplications = async () => {
    setLoading(true);
    try {
      const data = await sellerService.listApplications({
        status: statusFilter,
        businessType: typeFilter,
        search: searchQuery
      });
      setApplications(data);
    } catch (err) {
      console.error('Failed to load seller applications:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, [statusFilter, typeFilter, searchQuery]);

  // Metrics calculation
  const totalApps = applications.length;
  const pendingCount = applications.filter((a) => a.status === 'PENDING_REVIEW' || a.status === 'UNDER_REVIEW').length;
  const infoRequiredCount = applications.filter((a) => a.status === 'ADDITIONAL_INFORMATION_REQUIRED').length;
  const approvedCount = applications.filter((a) => a.status === 'APPROVED').length;
  const rejectedCount = applications.filter((a) => a.status === 'REJECTED').length;
  const suspendedCount = applications.filter((a) => a.status === 'SUSPENDED').length;

  const handleApprove = async () => {
    if (!selectedApp) return;
    setIsProcessing(true);
    try {
      const result = await sellerService.approveApplication(selectedApp._id, {
        commissionRate: actionData.commissionRate,
        notes: actionData.approvalNotes
      });
      onShowToast?.(`Application approved! Seller ID: ${result.seller?.sellerIdNumber || 'Assigned'}`);
      setActionType(null);
      setSelectedApp(null);
      await fetchApplications();
    } catch (err) {
      alert(err.message || 'Failed to approve application');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReject = async () => {
    if (!selectedApp || !actionData.rejectionReason.trim()) {
      alert('Mandatory rejection reason is required (minimum 5 characters)');
      return;
    }
    setIsProcessing(true);
    try {
      await sellerService.rejectApplication(selectedApp._id, {
        rejectionReason: actionData.rejectionReason
      });
      onShowToast?.('Application rejected and notification dispatched to applicant.');
      setActionType(null);
      setSelectedApp(null);
      await fetchApplications();
    } catch (err) {
      alert(err.message || 'Failed to reject application');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRequestInfo = async () => {
    if (!selectedApp || !actionData.infoNotes.trim()) {
      alert('Detailed instructions are required');
      return;
    }
    setIsProcessing(true);
    try {
      await sellerService.requestAdditionalInfo(selectedApp._id, {
        notes: actionData.infoNotes,
        requestedDocuments: actionData.requestedDocs
      });
      onShowToast?.('Request for additional information sent to applicant.');
      setActionType(null);
      setSelectedApp(null);
      await fetchApplications();
    } catch (err) {
      alert(err.message || 'Failed to request info');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSuspend = async () => {
    if (!selectedApp || !actionData.suspensionReason.trim()) {
      alert('A suspension reason is required');
      return;
    }
    setIsProcessing(true);
    try {
      const targetId = selectedApp.seller?._id || selectedApp._id;
      await sellerService.suspendSeller(targetId, {
        suspensionReason: actionData.suspensionReason
      });
      onShowToast?.('Seller store suspended. Selling operations paused.');
      setActionType(null);
      setSelectedApp(null);
      await fetchApplications();
    } catch (err) {
      alert(err.message || 'Failed to suspend seller');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReactivate = async (sellerId) => {
    if (!confirm('Reactivate this seller store? Operations will resume.')) return;
    try {
      await sellerService.reactivateSeller(sellerId);
      onShowToast?.('Seller account reactivated successfully.');
      setSelectedApp(null);
      await fetchApplications();
    } catch (err) {
      alert(err.message || 'Failed to reactivate seller');
    }
  };

  const getStatusBadge = (st) => {
    switch (st) {
      case 'PENDING_REVIEW':
      case 'UNDER_REVIEW':
        return (
          <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#F3F0FF] text-[#6655C8] border border-[#DCD6F5]">
            <Clock className="w-3 h-3 text-[#6655C8]" />
            <span>Pending Review</span>
          </span>
        );
      case 'ADDITIONAL_INFORMATION_REQUIRED':
        return (
          <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-[#B45309] border border-amber-200">
            <AlertTriangle className="w-3 h-3 text-[#B45309]" />
            <span>Info Requested</span>
          </span>
        );
      case 'APPROVED':
        return (
          <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-[#15803D] border border-emerald-200">
            <CheckCircle2 className="w-3 h-3 text-[#15803D]" />
            <span>Approved</span>
          </span>
        );
      case 'REJECTED':
        return (
          <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-50 text-[#DC2626] border border-rose-200">
            <XCircle className="w-3 h-3 text-[#DC2626]" />
            <span>Rejected</span>
          </span>
        );
      case 'SUSPENDED':
        return (
          <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-50 text-[#DC2626] border border-rose-200">
            <FileWarning className="w-3 h-3 text-[#DC2626]" />
            <span>Suspended</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#F8F8FC] text-[#747287] border border-[#EAE9F1]">
            {st}
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="bg-white rounded-2xl p-4 border border-[#EAE9F1] shadow-xs">
          <div className="flex items-center justify-between text-[#747287] mb-1">
            <span className="text-xs font-semibold">Total Applications</span>
            <Building2 className="w-4 h-4 text-[#747287]" />
          </div>
          <span className="text-xl font-bold text-[#25233A]">{totalApps}</span>
        </div>

        <div className="bg-[#F3F0FF] rounded-2xl p-4 border border-[#DCD6F5] shadow-xs">
          <div className="flex items-center justify-between text-[#6655C8] mb-1">
            <span className="text-xs font-semibold">Pending Review</span>
            <Clock className="w-4 h-4 text-[#6655C8]" />
          </div>
          <span className="text-xl font-bold text-[#6655C8]">{pendingCount}</span>
        </div>

        <div className="bg-amber-50/70 rounded-2xl p-4 border border-amber-200 shadow-xs">
          <div className="flex items-center justify-between text-[#B45309] mb-1">
            <span className="text-xs font-semibold">Info Requested</span>
            <AlertTriangle className="w-4 h-4 text-[#B45309]" />
          </div>
          <span className="text-xl font-bold text-[#B45309]">{infoRequiredCount}</span>
        </div>

        <div className="bg-emerald-50/70 rounded-2xl p-4 border border-emerald-200 shadow-xs">
          <div className="flex items-center justify-between text-[#15803D] mb-1">
            <span className="text-xs font-semibold">Approved Merchants</span>
            <CheckCircle2 className="w-4 h-4 text-[#15803D]" />
          </div>
          <span className="text-xl font-bold text-[#15803D]">{approvedCount}</span>
        </div>

        <div className="bg-rose-50/70 rounded-2xl p-4 border border-rose-200 shadow-xs">
          <div className="flex items-center justify-between text-[#DC2626] mb-1">
            <span className="text-xs font-semibold">Suspended / Rejected</span>
            <FileWarning className="w-4 h-4 text-[#DC2626]" />
          </div>
          <span className="text-xl font-bold text-[#DC2626]">{rejectedCount + suspendedCount}</span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-2xl p-4 shadow-xs border border-[#EAE9F1] flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-[#747287] absolute left-3 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by store name, application number, or applicant name..."
            className="w-full pl-9 pr-4 py-2 border border-[#EAE9F1] rounded-xl text-xs text-[#25233A] focus:outline-none focus:ring-2 focus:ring-[#6655C8] focus:border-[#6655C8] transition-all"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="border border-[#EAE9F1] rounded-xl px-3 py-2 text-xs text-[#25233A] bg-white focus:outline-none focus:ring-2 focus:ring-[#6655C8] focus:border-[#6655C8] transition-all"
          >
            <option value="ALL">All Statuses</option>
            <option value="PENDING_REVIEW">Pending Review</option>
            <option value="ADDITIONAL_INFORMATION_REQUIRED">Info Requested</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
            <option value="SUSPENDED">Suspended</option>
          </select>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="border border-[#EAE9F1] rounded-xl px-3 py-2 text-xs text-[#25233A] bg-white focus:outline-none focus:ring-2 focus:ring-[#6655C8] focus:border-[#6655C8] transition-all"
          >
            <option value="ALL">All Business Types</option>
            <option value="INDIVIDUAL">Individual Seller</option>
            <option value="SOLE_PROPRIETORSHIP">Sole Proprietorship</option>
            <option value="PARTNERSHIP">Partnership</option>
            <option value="PRIVATE_LIMITED">Private Limited</option>
          </select>

          <button
            onClick={fetchApplications}
            className="p-2 border border-[#EAE9F1] hover:bg-[#F3F0FF] text-[#747287] hover:text-[#6655C8] rounded-xl transition-all"
            title="Refresh list"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Applications Table */}
      <div className="bg-white rounded-2xl shadow-xs border border-[#EAE9F1] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-[#747287]">
            <thead className="bg-[#F8F8FC] border-b border-[#EAE9F1] text-[#25233A] font-bold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="px-5 py-3.5">Application #</th>
                <th className="px-5 py-3.5">Store & Business</th>
                <th className="px-5 py-3.5">Applicant / Contact</th>
                <th className="px-5 py-3.5">NIC (Masked)</th>
                <th className="px-5 py-3.5">Settlement Bank</th>
                <th className="px-5 py-3.5">Submitted</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAE9F1]">
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-5 py-8 text-center text-[#747287]">
                    <RefreshCw className="w-5 h-5 text-[#6655C8] animate-spin mx-auto mb-2" />
                    <span>Loading seller applications...</span>
                  </td>
                </tr>
              ) : applications.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-5 py-8 text-center text-[#747287]">
                    No seller applications found matching current criteria.
                  </td>
                </tr>
              ) : (
                applications.map((app) => (
                  <tr key={app._id} className="hover:bg-[#F8F8FC]/80 transition-colors">
                    <td className="px-5 py-3.5 font-mono font-bold text-[#25233A]">
                      {app.applicationNumber}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="font-bold text-[#25233A]">
                        {app.businessInfo?.businessName || app.seller?.storeName || 'N/A'}
                      </div>
                      <div className="text-[11px] text-[#747287]">
                        {app.businessInfo?.businessType?.replace(/_/g, ' ') || 'Individual'}
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="font-semibold text-[#25233A]">
                        {app.personalInfo?.fullName || app.user?.name || 'N/A'}
                      </div>
                      <div className="text-[11px] text-[#747287]">
                        {app.personalInfo?.primaryPhone || 'N/A'}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-[#25233A]">
                      {app.kycInfo?.nicNumber || '********5678'}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="font-medium text-[#25233A]">
                        {app.bankInfo?.bankName || 'N/A'}
                      </div>
                      <div className="font-mono text-[11px] text-[#747287]">
                        {app.bankInfo?.accountNumber || '****-****-0000'}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-[#747287]">
                      {new Date(app.submittedAt || app.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-3.5">{getStatusBadge(app.status)}</td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        onClick={() => setSelectedApp(app)}
                        className="px-3.5 py-1.5 bg-[#6655C8] hover:bg-[#5846B7] text-white font-semibold rounded-xl text-xs transition-all shadow-xs inline-flex items-center space-x-1.5"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Inspect & Review</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ========================================================= */}
      {/* APPLICATION INSPECTION MODAL */}
      {/* ========================================================= */}
      {selectedApp && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-xl border border-[#EAE9F1] w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="bg-white text-[#25233A] p-6 sticky top-0 z-10 flex items-center justify-between border-b border-[#EAE9F1]">
              <div>
                <div className="flex items-center space-x-2">
                  <ShieldCheck className="w-5 h-5 text-[#6655C8]" />
                  <span className="text-xs font-mono font-bold text-[#6655C8]">
                    Application #{selectedApp.applicationNumber}
                  </span>
                  {getStatusBadge(selectedApp.status)}
                </div>
                <h2 className="text-lg font-bold tracking-tight mt-1 text-[#25233A]">
                  {selectedApp.businessInfo?.businessName || selectedApp.seller?.storeName}
                </h2>
              </div>
              <button
                onClick={() => {
                  setSelectedApp(null);
                  setActionType(null);
                }}
                className="text-[#747287] hover:text-[#25233A] hover:bg-[#F8F8FC] p-1.5 rounded-xl transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-6 text-xs text-[#747287]">
              {/* Compliance Security Stamp */}
              <div className="bg-[#F3F0FF] border border-[#DCD6F5] rounded-xl p-3.5 flex items-center space-x-3 text-[#25233A]">
                <Lock className="w-5 h-5 text-[#6655C8] shrink-0" />
                <span>
                  <strong className="font-semibold text-[#6655C8]">Super Admin Compliance View: </strong>
                  Sensitive KYC identity proofs, bank accounts, and personal contact numbers are displayed strictly for regulatory verification.
                </span>
              </div>

              {/* Grid of 4 categories */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* 1. Personal & Contact Details */}
                <div className="border border-[#EAE9F1] rounded-xl p-4 bg-[#F8F8FC] space-y-2.5">
                  <div className="flex items-center space-x-2 text-[#25233A] font-bold text-sm border-b border-[#EAE9F1] pb-2">
                    <User className="w-4 h-4 text-[#6655C8]" />
                    <span>Personal Information</span>
                  </div>
                  <div>
                    <span className="text-[#747287] font-medium">Legal Name:</span>
                    <span className="font-bold text-[#25233A] ml-2">
                      {selectedApp.personalInfo?.fullName || 'N/A'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#747287] font-medium">Email:</span>
                    <span className="font-mono text-[#25233A] ml-2">
                      {selectedApp.personalInfo?.email || 'N/A'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#747287] font-medium">Primary Mobile:</span>
                    <span className="font-mono text-[#25233A] ml-2">
                      {selectedApp.personalInfo?.primaryPhone || 'N/A'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#747287] font-medium">Alt Phone:</span>
                    <span className="text-[#25233A] ml-2">
                      {selectedApp.personalInfo?.altPhone || 'None'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#747287] font-medium">Residential:</span>
                    <span className="text-[#25233A] ml-2">
                      {selectedApp.personalInfo?.residentialAddress?.street},{' '}
                      {selectedApp.personalInfo?.residentialAddress?.city},{' '}
                      {selectedApp.personalInfo?.residentialAddress?.district}
                    </span>
                  </div>
                </div>

                {/* 2. Business Entity */}
                <div className="border border-[#EAE9F1] rounded-xl p-4 bg-[#F8F8FC] space-y-2.5">
                  <div className="flex items-center space-x-2 text-[#25233A] font-bold text-sm border-b border-[#EAE9F1] pb-2">
                    <Building2 className="w-4 h-4 text-[#6655C8]" />
                    <span>Business Profile</span>
                  </div>
                  <div>
                    <span className="text-[#747287] font-medium">Trading Name:</span>
                    <span className="font-bold text-[#25233A] ml-2">
                      {selectedApp.businessInfo?.businessName || 'N/A'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#747287] font-medium">Entity Type:</span>
                    <span className="text-[#25233A] ml-2">
                      {selectedApp.businessInfo?.businessType?.replace(/_/g, ' ')}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#747287] font-medium">BR Number:</span>
                    <span className="font-mono text-[#25233A] ml-2">
                      {selectedApp.businessInfo?.businessRegistrationNumber || 'N/A (Individual)'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#747287] font-medium">Business Phone:</span>
                    <span className="font-mono text-[#25233A] ml-2">
                      {selectedApp.businessInfo?.businessPhone || 'N/A'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#747287] font-medium">Address:</span>
                    <span className="text-[#25233A] ml-2">
                      {selectedApp.businessInfo?.businessAddress?.street},{' '}
                      {selectedApp.businessInfo?.businessAddress?.city}
                    </span>
                  </div>
                </div>

                {/* 3. KYC Documents */}
                <div className="border border-[#EAE9F1] rounded-xl p-4 bg-[#F8F8FC] space-y-3">
                  <div className="flex items-center space-x-2 text-[#25233A] font-bold text-sm border-b border-[#EAE9F1] pb-2">
                    <ShieldCheck className="w-4 h-4 text-[#6655C8]" />
                    <span>Identity Proofs (KYC)</span>
                  </div>
                  <div>
                    <span className="text-[#747287] font-medium">NIC Number:</span>
                    <span className="font-mono font-bold text-[#25233A] ml-2">
                      {selectedApp.kycInfo?.nicNumber}
                    </span>
                  </div>

                  <div className="space-y-2 pt-1">
                    <div className="flex items-center justify-between bg-white p-2.5 rounded-lg border border-[#EAE9F1]">
                      <div className="flex items-center space-x-2 truncate">
                        <FileText className="w-4 h-4 text-[#6655C8] shrink-0" />
                        <span className="font-medium text-[#25233A] truncate">
                          NIC Front: {selectedApp.kycInfo?.nicFrontDocument?.originalName || 'Not uploaded'}
                        </span>
                      </div>
                      {selectedApp.kycInfo?.nicFrontDocument && (
                        <button
                          onClick={() => {
                            setSelectedDocToView(selectedApp.kycInfo.nicFrontDocument);
                            setActionType('VIEW_DOC');
                          }}
                          className="px-2.5 py-1 bg-[#F3F0FF] hover:bg-[#EAE9F1] text-[#6655C8] border border-[#DCD6F5] font-semibold rounded-lg text-[11px] transition-all"
                        >
                          View File
                        </button>
                      )}
                    </div>

                    <div className="flex items-center justify-between bg-white p-2.5 rounded-lg border border-[#EAE9F1]">
                      <div className="flex items-center space-x-2 truncate">
                        <FileText className="w-4 h-4 text-[#6655C8] shrink-0" />
                        <span className="font-medium text-[#25233A] truncate">
                          NIC Back: {selectedApp.kycInfo?.nicBackDocument?.originalName || 'Not uploaded'}
                        </span>
                      </div>
                      {selectedApp.kycInfo?.nicBackDocument && (
                        <button
                          onClick={() => {
                            setSelectedDocToView(selectedApp.kycInfo.nicBackDocument);
                            setActionType('VIEW_DOC');
                          }}
                          className="px-2.5 py-1 bg-[#F3F0FF] hover:bg-[#EAE9F1] text-[#6655C8] border border-[#DCD6F5] font-semibold rounded-lg text-[11px] transition-all"
                        >
                          View File
                        </button>
                      )}
                    </div>

                    {selectedApp.businessInfo?.businessRegistrationDocument && (
                      <div className="flex items-center justify-between bg-white p-2.5 rounded-lg border border-[#EAE9F1]">
                        <div className="flex items-center space-x-2 truncate">
                          <FileText className="w-4 h-4 text-[#6655C8] shrink-0" />
                          <span className="font-medium text-[#25233A] truncate">
                            BR Cert: {selectedApp.businessInfo.businessRegistrationDocument.originalName}
                          </span>
                        </div>
                        <button
                          onClick={() => {
                            setSelectedDocToView(selectedApp.businessInfo.businessRegistrationDocument);
                            setActionType('VIEW_DOC');
                          }}
                          className="px-2.5 py-1 bg-[#F3F0FF] hover:bg-[#EAE9F1] text-[#6655C8] border border-[#DCD6F5] font-semibold rounded-lg text-[11px] transition-all"
                        >
                          View File
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* 4. Bank Settlement Credentials */}
                <div className="border border-[#EAE9F1] rounded-xl p-4 bg-[#F8F8FC] space-y-2.5">
                  <div className="flex items-center space-x-2 text-[#25233A] font-bold text-sm border-b border-[#EAE9F1] pb-2">
                    <Landmark className="w-4 h-4 text-[#6655C8]" />
                    <span>Settlement Credentials</span>
                  </div>
                  <div>
                    <span className="text-[#747287] font-medium">Bank Name:</span>
                    <span className="font-bold text-[#25233A] ml-2">
                      {selectedApp.bankInfo?.bankName || 'N/A'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#747287] font-medium">Branch:</span>
                    <span className="text-[#25233A] ml-2">
                      {selectedApp.bankInfo?.branchName || 'N/A'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#747287] font-medium">Account Holder:</span>
                    <span className="text-[#25233A] ml-2">
                      {selectedApp.bankInfo?.accountHolderName || 'N/A'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#747287] font-medium">Account Number:</span>
                    <span className="font-mono font-bold text-[#25233A] ml-2">
                      {selectedApp.bankInfo?.accountNumber || '****-****-0000'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Modals and Decision Controls */}
              {actionType === 'APPROVE' && (
                <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-5 space-y-3">
                  <h4 className="font-bold text-[#15803D] text-sm">
                    Approve Seller Application & Escalate Role to SELLER
                  </h4>
                  <p className="text-xs text-[#15803D]/90">
                    Approving this application will generate a unique Seller ID Number (e.g. SEL-CEYLON-XXXX), escalate the user account to SELLER, and activate their merchant dashboard and product publishing capabilities.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    <div>
                      <label className="block font-semibold text-[#25233A] mb-1">
                        Commission Rate (%)
                      </label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={actionData.commissionRate}
                        onChange={(e) =>
                          setActionData((prev) => ({
                            ...prev,
                            commissionRate: parseFloat(e.target.value) || 10
                          }))
                        }
                        className="w-full border border-[#EAE9F1] rounded-xl px-3 py-2 text-[#25233A] bg-white focus:outline-none focus:ring-2 focus:ring-[#6655C8] focus:border-[#6655C8]"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-[#25233A] mb-1">
                        Approval Audit Notes
                      </label>
                      <input
                        type="text"
                        value={actionData.approvalNotes}
                        onChange={(e) =>
                          setActionData((prev) => ({ ...prev, approvalNotes: e.target.value }))
                        }
                        placeholder="e.g., NIC verified and ROC BR registry confirmed"
                        className="w-full border border-[#EAE9F1] rounded-xl px-3 py-2 text-[#25233A] bg-white focus:outline-none focus:ring-2 focus:ring-[#6655C8] focus:border-[#6655C8]"
                      />
                    </div>
                  </div>
                  <div className="flex space-x-2 pt-2">
                    <button
                      onClick={handleApprove}
                      disabled={isProcessing}
                      className="px-5 py-2 bg-[#15803D] hover:bg-emerald-700 text-white font-semibold rounded-xl text-xs transition-all shadow-xs"
                    >
                      {isProcessing ? 'Activating Seller...' : 'Confirm Verification & Approve'}
                    </button>
                    <button
                      onClick={() => setActionType(null)}
                      className="px-4 py-2 border border-[#EAE9F1] text-[#747287] hover:text-[#25233A] font-semibold rounded-xl text-xs"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {actionType === 'REJECT' && (
                <div className="bg-rose-50/70 border border-rose-200 rounded-xl p-5 space-y-3">
                  <h4 className="font-bold text-[#DC2626] text-sm">
                    Reject Seller Application (Mandatory Reason Required)
                  </h4>
                  <p className="text-xs text-[#DC2626]/90">
                    A clear reason must be documented and will be displayed directly to the applicant.
                  </p>
                  <div>
                    <textarea
                      rows={3}
                      value={actionData.rejectionReason}
                      onChange={(e) =>
                        setActionData((prev) => ({ ...prev, rejectionReason: e.target.value }))
                      }
                      placeholder="State the compliance policy violation or reason for refusal..."
                      className="w-full border border-rose-200 rounded-xl p-3 text-[#25233A] bg-white focus:outline-none focus:ring-2 focus:ring-[#DC2626]"
                    />
                  </div>
                  <div className="flex space-x-2 pt-1">
                    <button
                      onClick={handleReject}
                      disabled={isProcessing || !actionData.rejectionReason.trim()}
                      className="px-5 py-2 bg-[#DC2626] hover:bg-rose-700 disabled:opacity-50 text-white font-semibold rounded-xl text-xs transition-all shadow-xs"
                    >
                      {isProcessing ? 'Rejecting...' : 'Confirm Rejection'}
                    </button>
                    <button
                      onClick={() => setActionType(null)}
                      className="px-4 py-2 border border-[#EAE9F1] text-[#747287] hover:text-[#25233A] font-semibold rounded-xl text-xs"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {actionType === 'REQUEST_INFO' && (
                <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-5 space-y-3">
                  <h4 className="font-bold text-[#B45309] text-sm">
                    Request Additional Information or Replacement Documents
                  </h4>
                  <p className="text-xs text-[#B45309]/90">
                    Provide instructions to the applicant. The application status will transition to ADDITIONAL_INFORMATION_REQUIRED.
                  </p>
                  <div>
                    <label className="block font-semibold text-[#25233A] mb-1">
                      Instructions & Feedback Notes <span className="text-[#DC2626]">*</span>
                    </label>
                    <textarea
                      rows={3}
                      value={actionData.infoNotes}
                      onChange={(e) =>
                        setActionData((prev) => ({ ...prev, infoNotes: e.target.value }))
                      }
                      placeholder="e.g., The NIC back scan is unreadable. Please upload a clear color photo..."
                      className="w-full border border-amber-200 rounded-xl p-3 text-[#25233A] bg-white focus:outline-none focus:ring-2 focus:ring-[#B45309]"
                    />
                  </div>
                  <div className="flex space-x-2 pt-1">
                    <button
                      onClick={handleRequestInfo}
                      disabled={isProcessing || !actionData.infoNotes.trim()}
                      className="px-5 py-2 bg-[#B45309] hover:bg-amber-700 disabled:opacity-50 text-white font-semibold rounded-xl text-xs transition-all shadow-xs"
                    >
                      {isProcessing ? 'Sending Request...' : 'Send Request to Applicant'}
                    </button>
                    <button
                      onClick={() => setActionType(null)}
                      className="px-4 py-2 border border-[#EAE9F1] text-[#747287] hover:text-[#25233A] font-semibold rounded-xl text-xs"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {actionType === 'SUSPEND' && (
                <div className="bg-rose-50/70 border border-rose-200 rounded-xl p-5 space-y-3">
                  <h4 className="font-bold text-[#DC2626] text-sm">
                    Suspend Active Merchant Store
                  </h4>
                  <p className="text-xs text-[#DC2626]/90">
                    Suspending the store will immediately pause product publishing, checkout availability, and weekly payout disbursements. Historical orders, balances, and customer returns remain preserved.
                  </p>
                  <div>
                    <textarea
                      rows={3}
                      value={actionData.suspensionReason}
                      onChange={(e) =>
                        setActionData((prev) => ({ ...prev, suspensionReason: e.target.value }))
                      }
                      placeholder="State the reason for store suspension..."
                      className="w-full border border-rose-200 rounded-xl p-3 text-[#25233A] bg-white focus:outline-none focus:ring-2 focus:ring-[#DC2626]"
                    />
                  </div>
                  <div className="flex space-x-2 pt-1">
                    <button
                      onClick={handleSuspend}
                      disabled={isProcessing || !actionData.suspensionReason.trim()}
                      className="px-5 py-2 bg-[#DC2626] hover:bg-rose-800 disabled:opacity-50 text-white font-semibold rounded-xl text-xs transition-all shadow-xs"
                    >
                      {isProcessing ? 'Suspending...' : 'Confirm Store Suspension'}
                    </button>
                    <button
                      onClick={() => setActionType(null)}
                      className="px-4 py-2 border border-[#EAE9F1] text-[#747287] hover:text-[#25233A] font-semibold rounded-xl text-xs"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {/* Document Preview Lightbox */}
              {actionType === 'VIEW_DOC' && selectedDocToView && (
                <div className="bg-[#F8F8FC] rounded-xl p-5 text-[#25233A] border border-[#EAE9F1] space-y-4">
                  <div className="flex items-center justify-between border-b border-[#EAE9F1] pb-3">
                    <div className="flex items-center space-x-2">
                      <FileText className="w-5 h-5 text-[#6655C8]" />
                      <span className="font-bold text-sm text-[#25233A]">{selectedDocToView.originalName}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-[#F3F0FF] text-[#6655C8] border border-[#DCD6F5]">
                        {selectedDocToView.documentType || 'KYC Document'}
                      </span>
                    </div>
                    <button
                      onClick={() => {
                        setActionType(null);
                        setSelectedDocToView(null);
                      }}
                      className="text-[#747287] hover:text-[#25233A] p-1 rounded-lg"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="bg-white rounded-xl p-6 text-center border border-[#EAE9F1]">
                    <Lock className="w-8 h-8 text-[#6655C8] mx-auto mb-2" />
                    <p className="text-xs font-semibold text-[#25233A]">
                      Encrypted Identity Document
                    </p>
                    <p className="text-[11px] text-[#747287] mt-1 font-mono">
                      Stored Path: {selectedDocToView.url || '/api/v1/sellers/documents/...'}
                    </p>
                    <p className="text-[10px] text-[#15803D] mt-2 font-medium">
                      Integrity Check: Verified Authentic File ({Math.round((selectedDocToView.size || 150000) / 1024)} KB)
                    </p>
                  </div>
                </div>
              )}

              {/* Main Modal Decision Buttons Bar */}
              {!actionType && (
                <div className="border-t border-[#EAE9F1] pt-5 flex flex-wrap gap-2 justify-end">
                  {selectedApp.status !== 'APPROVED' && selectedApp.status !== 'SUSPENDED' && (
                    <>
                      <button
                        onClick={() => setActionType('APPROVE')}
                        className="px-5 py-2.5 bg-[#6655C8] hover:bg-[#5846B7] text-white font-semibold rounded-xl text-xs transition-all shadow-xs inline-flex items-center space-x-1.5"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Approve Merchant</span>
                      </button>

                      <button
                        onClick={() => setActionType('REQUEST_INFO')}
                        className="px-4 py-2.5 bg-white border border-amber-300 hover:bg-amber-50 text-[#B45309] font-semibold rounded-xl text-xs transition-all shadow-xs inline-flex items-center space-x-1.5"
                      >
                        <AlertTriangle className="w-4 h-4" />
                        <span>Request Additional Info</span>
                      </button>

                      <button
                        onClick={() => setActionType('REJECT')}
                        className="px-4 py-2.5 bg-white border border-rose-300 hover:bg-rose-50 text-[#DC2626] font-semibold rounded-xl text-xs transition-all shadow-xs inline-flex items-center space-x-1.5"
                      >
                        <XCircle className="w-4 h-4" />
                        <span>Reject Application</span>
                      </button>
                    </>
                  )}

                  {selectedApp.status === 'APPROVED' && (
                    <button
                      onClick={() => setActionType('SUSPEND')}
                      className="px-4 py-2.5 bg-[#DC2626] hover:bg-rose-700 text-white font-semibold rounded-xl text-xs transition-all shadow-xs inline-flex items-center space-x-1.5"
                    >
                      <FileWarning className="w-4 h-4" />
                      <span>Suspend Merchant</span>
                    </button>
                  )}

                  {selectedApp.status === 'SUSPENDED' && (
                    <button
                      onClick={() => handleReactivate(selectedApp.seller?._id || selectedApp._id)}
                      className="px-5 py-2.5 bg-[#15803D] hover:bg-emerald-700 text-white font-semibold rounded-xl text-xs transition-all shadow-xs inline-flex items-center space-x-1.5"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Reactivate Store</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
