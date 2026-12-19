import { useState, useEffect } from 'react';
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  FileQuestion,
  FileText,
  Building2,
  User,
  Landmark,
  X,
  RefreshCw,
  ExternalLink,
  AlertTriangle
} from 'lucide-react';
import adminService from '../../services/adminService.js';

export default function SellerKycReviewModal({ sellerId, onClose, onSuccess, onShowToast }) {
  const [kycData, setKycData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Action states: 'APPROVE' | 'REJECT' | 'REQUEST_DOCS' | null
  const [activeAction, setActiveAction] = useState(null);
  const [commissionRate, setCommissionRate] = useState(10);
  const [approvalNotes, setApprovalNotes] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [docNotes, setDocNotes] = useState('');
  const [requestedDocs, setRequestedDocs] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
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

  const fetchKyc = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await adminService.getSellerKyc(sellerId);
      setKycData(result);
    } catch (err) {
      setError(err?.response?.data?.message || err.message || 'Failed to load KYC verification data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (sellerId) {
      fetchKyc();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sellerId]);

  const handleApprove = async () => {
    setIsSubmitting(true);
    setError(null);
    try {
      const parsedCommission = commissionRate === '' || commissionRate === null ? 10 : Number(commissionRate);
      const res = await adminService.approveSellerKyc(sellerId, {
        commissionRate: Number.isFinite(parsedCommission) ? parsedCommission : 10,
        notes: approvalNotes.trim()
      });
      onShowToast?.(`Seller application approved! Seller ID: ${res.seller?.sellerIdNumber || 'Assigned'}`, 'success');
      onSuccess?.();
      onClose?.();
    } catch (err) {
      setError(err?.response?.data?.message || err.message || 'Failed to approve seller KYC');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReject = async () => {
    if (rejectionReason.trim().length < 5) {
      setError('A meaningful rejection reason of at least 5 characters is required');
      return;
    }
    setIsSubmitting(true);
    setError(null);
    try {
      await adminService.rejectSellerKyc(sellerId, {
        rejectionReason: rejectionReason.trim()
      });
      onShowToast?.('Seller application rejected and feedback dispatched to applicant.', 'info');
      onSuccess?.();
      onClose?.();
    } catch (err) {
      setError(err?.response?.data?.message || err.message || 'Failed to reject seller KYC');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRequestDocs = async () => {
    if (docNotes.trim().length < 5) {
      setError('Clear instructions of at least 5 characters are required');
      return;
    }
    setIsSubmitting(true);
    setError(null);
    try {
      await adminService.requestSellerKycDocs(sellerId, {
        notes: docNotes.trim(),
        requestedDocuments: requestedDocs
      });
      onShowToast?.('Document request dispatched to seller portal.', 'info');
      onSuccess?.();
      onClose?.();
    } catch (err) {
      setError(err?.response?.data?.message || err.message || 'Failed to request additional documents');
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleDocCheckbox = (docType) => {
    setRequestedDocs((prev) =>
      prev.includes(docType) ? prev.filter((d) => d !== docType) : [...prev, docType]
    );
  };

  if (loading) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#25233A]/60 backdrop-blur-xs p-4">
        <div className="bg-white p-6 rounded-3xl flex items-center space-x-3 shadow-xl">
          <RefreshCw className="w-5 h-5 text-[#6655C8] animate-spin" />
          <span className="text-xs font-bold text-[#25233A]">Retrieving KYC verification dossiers...</span>
        </div>
      </div>
    );
  }

  const { personalInfo, businessInfo, bankInfo, kycInfo } = kycData || {};

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#25233A]/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white border border-[#DCD6F5] rounded-3xl max-w-3xl w-full p-6 shadow-2xl relative my-8 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#EAE9F1] pb-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-[#F3F0FF] text-[#6655C8] flex items-center justify-center font-bold">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-base font-extrabold text-[#25233A]">
                  KYC Verification & Onboarding Review
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#F3F0FF] text-[#6655C8]">
                  {kycData?.status}
                </span>
              </div>
              <p className="text-xs text-[#747287]">
                App #{kycData?.applicationNumber || 'N/A'} • Store: {businessInfo?.businessName || kycData?.storeName}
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

        {/* Scrollable Dossier Content */}
        <div className="overflow-y-auto space-y-6 py-4 flex-1 pr-1">
          {/* Section 1: Identity & Business Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Personal Details */}
            <div className="p-4 rounded-2xl bg-[#F8F8FC] border border-[#DCD6F5] space-y-2">
              <div className="flex items-center space-x-2 text-xs font-bold text-[#6655C8]">
                <User className="w-3.5 h-3.5" />
                <span>Applicant Identity</span>
              </div>
              <div className="text-xs space-y-1 text-[#25233A]">
                <div><span className="text-[#747287]">Full Name:</span> {personalInfo?.fullName || 'N/A'}</div>
                <div><span className="text-[#747287]">Email:</span> {personalInfo?.email || 'N/A'}</div>
                <div><span className="text-[#747287]">Phone:</span> {personalInfo?.primaryPhone || 'N/A'}</div>
                <div><span className="text-[#747287]">City:</span> {personalInfo?.residentialAddress?.city || 'N/A'}</div>
              </div>
            </div>

            {/* Business Details */}
            <div className="p-4 rounded-2xl bg-[#F8F8FC] border border-[#DCD6F5] space-y-2">
              <div className="flex items-center space-x-2 text-xs font-bold text-[#6655C8]">
                <Building2 className="w-3.5 h-3.5" />
                <span>Business Registration</span>
              </div>
              <div className="text-xs space-y-1 text-[#25233A]">
                <div><span className="text-[#747287]">Business Name:</span> {businessInfo?.businessName || 'N/A'}</div>
                <div><span className="text-[#747287]">Reg Number:</span> {businessInfo?.businessRegistrationNumber || 'N/A'}</div>
                <div><span className="text-[#747287]">Type:</span> {businessInfo?.businessType || 'INDIVIDUAL'}</div>
                <div><span className="text-[#747287]">Address:</span> {businessInfo?.businessAddress?.street || 'N/A'}, {businessInfo?.businessAddress?.city}</div>
              </div>
            </div>

            {/* Bank Details */}
            <div className="p-4 rounded-2xl bg-[#F8F8FC] border border-[#DCD6F5] space-y-2">
              <div className="flex items-center space-x-2 text-xs font-bold text-[#6655C8]">
                <Landmark className="w-3.5 h-3.5" />
                <span>Bank & Settlement</span>
              </div>
              <div className="text-xs space-y-1 text-[#25233A]">
                <div><span className="text-[#747287]">Bank:</span> {bankInfo?.bankName || 'N/A'}</div>
                <div><span className="text-[#747287]">Branch:</span> {bankInfo?.branchName || 'N/A'}</div>
                <div><span className="text-[#747287]">Holder:</span> {bankInfo?.accountHolderName || 'N/A'}</div>
                <div><span className="text-[#747287]">Account:</span> {bankInfo?.maskedAccountNumber || bankInfo?.accountNumber || '****'}</div>
              </div>
            </div>
          </div>

          {/* Section 2: Submitted Identity & Verification Documents */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-[#25233A] uppercase tracking-wider flex items-center space-x-1.5">
              <FileText className="w-3.5 h-3.5 text-[#6655C8]" />
              <span>Identity & KYC Supporting Documents</span>
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {/* NIC Front */}
              <div className="p-3 rounded-2xl border border-[#DCD6F5] bg-white flex flex-col justify-between space-y-2">
                <div>
                  <div className="text-xs font-bold text-[#25233A]">NIC Front Side</div>
                  <span className="text-[10px] text-[#747287]">
                    NIC: {kycInfo?.maskedNicNumber || kycData?.nicNumber || 'Pending'}
                  </span>
                </div>
                {kycInfo?.nicFrontDocument?.fileId ? (
                  <button
                    type="button"
                    disabled={loadingDocId === kycInfo.nicFrontDocument.fileId}
                    onClick={() => handleOpenDocument(kycInfo.nicFrontDocument.fileId)}
                    className="inline-flex items-center justify-center space-x-1 py-1.5 px-3 rounded-xl bg-[#F3F0FF] text-[#6655C8] hover:bg-[#DCD6F5] text-xs font-semibold transition-all disabled:opacity-50"
                  >
                    <span>{loadingDocId === kycInfo.nicFrontDocument.fileId ? 'Opening...' : 'View Document'}</span>
                    <ExternalLink className="w-3 h-3" />
                  </button>
                ) : (
                  <span className="text-[11px] text-amber-600 font-medium">Not provided</span>
                )}
              </div>

              {/* NIC Back */}
              <div className="p-3 rounded-2xl border border-[#DCD6F5] bg-white flex flex-col justify-between space-y-2">
                <div>
                  <div className="text-xs font-bold text-[#25233A]">NIC Back Side</div>
                  <span className="text-[10px] text-[#747287]">Barcode & Address scan</span>
                </div>
                {kycInfo?.nicBackDocument?.fileId ? (
                  <button
                    type="button"
                    disabled={loadingDocId === kycInfo.nicBackDocument.fileId}
                    onClick={() => handleOpenDocument(kycInfo.nicBackDocument.fileId)}
                    className="inline-flex items-center justify-center space-x-1 py-1.5 px-3 rounded-xl bg-[#F3F0FF] text-[#6655C8] hover:bg-[#DCD6F5] text-xs font-semibold transition-all disabled:opacity-50"
                  >
                    <span>{loadingDocId === kycInfo.nicBackDocument.fileId ? 'Opening...' : 'View Document'}</span>
                    <ExternalLink className="w-3 h-3" />
                  </button>
                ) : (
                  <span className="text-[11px] text-amber-600 font-medium">Not provided</span>
                )}
              </div>

              {/* Business Registration */}
              <div className="p-3 rounded-2xl border border-[#DCD6F5] bg-white flex flex-col justify-between space-y-2">
                <div>
                  <div className="text-xs font-bold text-[#25233A]">Business Registration</div>
                  <span className="text-[10px] text-[#747287]">
                    Reg: {businessInfo?.businessRegistrationNumber || 'N/A'}
                  </span>
                </div>
                {kycInfo?.businessRegistrationDocument?.fileId ? (
                  <button
                    type="button"
                    disabled={loadingDocId === kycInfo.businessRegistrationDocument.fileId}
                    onClick={() => handleOpenDocument(kycInfo.businessRegistrationDocument.fileId)}
                    className="inline-flex items-center justify-center space-x-1 py-1.5 px-3 rounded-xl bg-[#F3F0FF] text-[#6655C8] hover:bg-[#DCD6F5] text-xs font-semibold transition-all disabled:opacity-50"
                  >
                    <span>{loadingDocId === kycInfo.businessRegistrationDocument.fileId ? 'Opening...' : 'View Certificate'}</span>
                    <ExternalLink className="w-3 h-3" />
                  </button>
                ) : (
                  <span className="text-[11px] text-[#747287]">Individual / Unregistered</span>
                )}
              </div>
            </div>

            {kycInfo?.additionalDocuments?.length > 0 && (
              <div className="pt-2 space-y-2">
                <span className="text-[11px] font-bold text-[#747287]">Additional Supporting Documents</span>
                <div className="flex flex-wrap gap-2">
                  {kycInfo.additionalDocuments.map((doc, idx) => (
                    <button
                      key={doc.fileId || idx}
                      type="button"
                      disabled={loadingDocId === doc.fileId}
                      onClick={() => handleOpenDocument(doc.fileId)}
                      className="inline-flex items-center space-x-1.5 py-1.5 px-3 rounded-xl bg-[#F3F0FF] text-[#6655C8] hover:bg-[#DCD6F5] text-xs font-semibold border border-[#DCD6F5]"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>{doc.originalName || doc.documentType || 'Supporting File'}</span>
                      <ExternalLink className="w-3 h-3" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Action Decision Selector */}
          {kycData?.status === 'APPROVED' ? (
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between text-xs text-emerald-900">
              <div className="flex items-center space-x-2.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <div>
                  <div className="font-bold">KYC Verified &amp; Merchant Approved</div>
                  <div className="text-[11px] text-emerald-800">
                    Seller ID: <span className="font-mono font-bold">{kycData?.sellerIdNumber || 'Assigned'}</span>
                    {kycData?.commissionRate !== null && kycData?.commissionRate !== undefined
                      ? ` • Commission: ${kycData.commissionRate}%`
                      : ''}
                  </div>
                </div>
              </div>
            </div>
          ) : (
          <div className="p-4 rounded-2xl bg-[#F8F8FC] border border-[#DCD6F5] space-y-3">
            <h4 className="text-xs font-bold text-[#25233A] uppercase tracking-wider">
              Verification Decision & Actions
            </h4>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setActiveAction('APPROVE')}
                className={`flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  activeAction === 'APPROVE'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-white border border-[#DCD6F5] text-emerald-700 hover:bg-emerald-50'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Approve Store</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveAction('REJECT')}
                className={`flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  activeAction === 'REJECT'
                    ? 'bg-rose-600 text-white shadow-xs'
                    : 'bg-white border border-[#DCD6F5] text-rose-700 hover:bg-rose-50'
                }`}
              >
                <XCircle className="w-3.5 h-3.5" />
                <span>Reject Application</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveAction('REQUEST_DOCS')}
                className={`flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  activeAction === 'REQUEST_DOCS'
                    ? 'bg-amber-600 text-white shadow-xs'
                    : 'bg-white border border-[#DCD6F5] text-amber-700 hover:bg-amber-50'
                }`}
              >
                <FileQuestion className="w-3.5 h-3.5" />
                <span>Request Additional Documents</span>
              </button>
            </div>

            {/* Action Form: Approve */}
            {activeAction === 'APPROVE' && (
              <div className="p-3 bg-white rounded-xl border border-emerald-200 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[#25233A] mb-1">
                      Assigned Platform Commission Rate (%)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={commissionRate}
                      onChange={(e) => setCommissionRate(e.target.value)}
                      className="w-full text-xs p-2.5 border border-[#DCD6F5] rounded-xl bg-[#F8F8FC]"
                    />
                    <span className="text-[10px] text-[#747287]">Standard marketplace default is 10%.</span>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#25233A] mb-1">
                      Verification Approval Notes
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Identity verified against ROC registry"
                      value={approvalNotes}
                      onChange={(e) => setApprovalNotes(e.target.value)}
                      className="w-full text-xs p-2.5 border border-[#DCD6F5] rounded-xl bg-[#F8F8FC]"
                    />
                  </div>
                </div>
                <div className="text-right">
                  <button
                    onClick={handleApprove}
                    disabled={isSubmitting}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs transition-all disabled:opacity-50"
                  >
                    {isSubmitting ? 'Approving...' : 'Confirm Approval & Activate Seller'}
                  </button>
                </div>
              </div>
            )}

            {/* Action Form: Reject */}
            {activeAction === 'REJECT' && (
              <div className="p-3 bg-white rounded-xl border border-rose-200 space-y-3">
                <div>
                  <label className="block text-xs font-bold text-[#25233A] mb-1">
                    Mandatory Rejection Reason <span className="text-rose-600">*</span>
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Provide clear reasons for rejection (e.g. Ineligible documents, counterfeit verification failure)..."
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    className="w-full text-xs p-2.5 border border-[#DCD6F5] rounded-xl bg-[#F8F8FC] resize-none"
                    required
                  />
                  <span className="text-[10px] text-[#747287]">Minimum 5 characters. Emailed to applicant.</span>
                </div>
                <div className="text-right">
                  <button
                    onClick={handleReject}
                    disabled={isSubmitting}
                    className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow-xs transition-all disabled:opacity-50"
                  >
                    {isSubmitting ? 'Rejecting...' : 'Confirm Rejection'}
                  </button>
                </div>
              </div>
            )}

            {/* Action Form: Request Additional Documents */}
            {activeAction === 'REQUEST_DOCS' && (
              <div className="p-3 bg-white rounded-xl border border-amber-200 space-y-3">
                <div>
                  <label className="block text-xs font-bold text-[#25233A] mb-1">
                    Instructions for Resubmission <span className="text-rose-600">*</span>
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Detail the corrections or missing items needed from the seller..."
                    value={docNotes}
                    onChange={(e) => setDocNotes(e.target.value)}
                    className="w-full text-xs p-2.5 border border-[#DCD6F5] rounded-xl bg-[#F8F8FC] resize-none"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-[#25233A]">
                    Required Document Checkboxes:
                  </label>
                  <div className="flex flex-wrap gap-3 text-xs">
                    {['NIC_FRONT', 'NIC_BACK', 'BUSINESS_REGISTRATION', 'BANK_STATEMENT', 'UTILITY_BILL'].map(
                      (docType) => (
                        <label key={docType} className="flex items-center space-x-1.5 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={requestedDocs.includes(docType)}
                            onChange={() => toggleDocCheckbox(docType)}
                            className="rounded text-[#6655C8]"
                          />
                          <span className="text-[#25233A]">{docType}</span>
                        </label>
                      )
                    )}
                  </div>
                </div>

                <div className="text-right">
                  <button
                    onClick={handleRequestDocs}
                    disabled={isSubmitting}
                    className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-xl shadow-xs transition-all disabled:opacity-50"
                  >
                    {isSubmitting ? 'Dispatching...' : 'Dispatch Document Request'}
                  </button>
                </div>
              </div>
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
