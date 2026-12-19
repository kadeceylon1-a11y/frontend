import { useState, useEffect } from 'react';
import {
  Clock,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  UploadCloud,
  Send,
  RefreshCw,
  ArrowRight,
  Store,
  FileWarning
} from 'lucide-react';
import { sellerService } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';

const REPLACEMENT_DOC_TYPES = [
  { value: 'NIC_FRONT', label: 'NIC Front Side' },
  { value: 'NIC_BACK', label: 'NIC Back Side' },
  { value: 'BUSINESS_REGISTRATION', label: 'Business Registration Certificate' },
  { value: 'SUPPORTING', label: 'Additional Supporting Document' }
];

export default function SellerRegistrationStatus({ onStartRegistration, onGoToDashboard }) {
  const { refreshUser, refreshSellerStatus } = useAuth();
  const [statusData, setStatusData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [resubmitting, setResubmitting] = useState(false);
  const [resubmitNotes, setResubmitNotes] = useState('');
  const [replacementDocType, setReplacementDocType] = useState('NIC_BACK');
  const [replacementDoc, setReplacementDoc] = useState(null);
  const [uploadingDoc, setUploadingDoc] = useState(false);
  const [actionMessage, setActionMessage] = useState(null);

  const fetchStatus = async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const data = await sellerService.getRegistrationStatus();
      setStatusData(data);
      const reqDocs = data?.application?.additionalInfoRequested?.requestedDocuments || [];
      if (reqDocs.length > 0) {
        if (reqDocs.includes('NIC_FRONT')) setReplacementDocType('NIC_FRONT');
        else if (reqDocs.includes('NIC_BACK')) setReplacementDocType('NIC_BACK');
        else if (reqDocs.includes('BUSINESS_REGISTRATION')) setReplacementDocType('BUSINESS_REGISTRATION');
        else setReplacementDocType('SUPPORTING');
      }
      if (data?.status === 'APPROVED') {
        await refreshUser();
      } else {
        await refreshSellerStatus();
      }
    } catch (err) {
      console.error('Failed to fetch seller status:', err);
      setLoadError(err.message || 'Failed to load seller registration status.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleDocumentUpload = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setUploadingDoc(true);
    setActionMessage(null);
    try {
      const doc = await sellerService.uploadKycDocument(file, replacementDocType);
      setReplacementDoc({ ...doc, documentType: replacementDocType });
    } catch (err) {
      setActionMessage({
        type: 'error',
        text: err.message || 'Failed to upload document'
      });
    } finally {
      setUploadingDoc(false);
    }
  };

  const handleResubmit = async () => {
    if (!resubmitNotes.trim()) {
      setActionMessage({
        type: 'error',
        text: 'Please enter a short explanation of the updates made.'
      });
      return;
    }

    setResubmitting(true);
    setActionMessage(null);
    try {
      const updatePayload = {
        resubmissionNotes: resubmitNotes.trim()
      };
      if (replacementDoc) {
        if (replacementDocType === 'NIC_FRONT') {
          updatePayload.kycInfo = { nicFrontDocument: replacementDoc };
        } else if (replacementDocType === 'NIC_BACK') {
          updatePayload.kycInfo = { nicBackDocument: replacementDoc };
        } else if (replacementDocType === 'BUSINESS_REGISTRATION') {
          updatePayload.businessInfo = { businessRegistrationDocument: replacementDoc };
        } else {
          updatePayload.additionalInfo = { additionalDocuments: [replacementDoc] };
        }
      }
      await sellerService.resubmitApplication(updatePayload);
      setActionMessage({
        type: 'success',
        text: 'Your updated application has been submitted to the Super Admin review queue!'
      });
      setResubmitNotes('');
      setReplacementDoc(null);
      await fetchStatus();
    } catch (err) {
      setActionMessage({
        type: 'error',
        text: err.message || 'Failed to resubmit application'
      });
    } finally {
      setResubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-2xl p-12 border border-slate-200 shadow-sm text-center">
        <RefreshCw className="w-8 h-8 text-amber-500 animate-spin mx-auto mb-3" />
        <p className="text-sm font-semibold text-slate-700">Loading your registration status...</p>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="max-w-2xl mx-auto bg-white rounded-2xl p-8 border border-rose-200 shadow-sm text-center space-y-4">
        <XCircle className="w-10 h-10 text-rose-500 mx-auto" />
        <h2 className="text-lg font-bold text-slate-900">Unable to Load Registration Status</h2>
        <p className="text-xs text-slate-600">{loadError}</p>
        <button
          type="button"
          onClick={fetchStatus}
          className="px-5 py-2.5 bg-[#6655C8] hover:bg-[#5846B7] text-white font-bold rounded-xl text-xs transition-all"
        >
          Try Again
        </button>
      </div>
    );
  }

  // Case 1: Not started
  if (!statusData || !statusData.hasApplication) {
    return (
      <div className="max-w-2xl mx-auto bg-white rounded-2xl p-8 border border-slate-200 shadow-sm text-center space-y-4">
        <div className="w-16 h-16 bg-amber-50 rounded-full flex items-center justify-center text-amber-600 mx-auto">
          <Store className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-slate-900">Become a Verified Seller on Kade Ceylon</h2>
        <p className="text-xs text-slate-600 max-w-md mx-auto">
          Join Sri Lanka&apos;s curated multi-vendor marketplace. Submit your personal information, National Identity Card (KYC), and bank details for Super Admin verification.
        </p>
        <div className="pt-2">
          <button
            onClick={onStartRegistration}
            className="px-6 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-xl text-xs transition-all shadow-md inline-flex items-center space-x-2"
          >
            <span>Start Seller Registration</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  const app = statusData.application;
  const seller = statusData.seller;
  const currentStatus = seller?.status || app?.status || 'PENDING_REVIEW';

  const getStatusBadge = (st) => {
    switch (st) {
      case 'PENDING':
      case 'PENDING_REVIEW':
      case 'UNDER_REVIEW':
        return (
          <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-300">
            <Clock className="w-3.5 h-3.5" />
            <span>Pending Super Admin Review</span>
          </span>
        );
      case 'ADDITIONAL_INFORMATION_REQUIRED':
        return (
          <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold bg-orange-100 text-orange-800 border border-orange-300">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Action Required: More Info Needed</span>
          </span>
        );
      case 'APPROVED':
        return (
          <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Verified & Approved</span>
          </span>
        );
      case 'REJECTED':
        return (
          <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800 border border-rose-300">
            <XCircle className="w-3.5 h-3.5" />
            <span>Application Rejected</span>
          </span>
        );
      case 'SUSPENDED':
        return (
          <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800 border border-rose-300">
            <FileWarning className="w-3.5 h-3.5" />
            <span>Store Suspended</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-800">
            {st}
          </span>
        );
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Top Status Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-5">
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs font-mono font-bold text-slate-400">
                Application: #{app?.applicationNumber || 'APP-RECORD'}
              </span>
            </div>
            <h1 className="text-xl font-bold text-slate-900 mt-1">
              {app?.businessInfo?.businessName || seller?.storeName || 'Merchant Store Application'}
            </h1>
            <p className="text-xs text-slate-500">
              Submitted on{' '}
              {app?.submittedAt
                ? new Date(app.submittedAt).toLocaleDateString('en-LK', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })
                : 'Recently'}
            </p>
          </div>

          <div>{getStatusBadge(currentStatus)}</div>
        </div>

        {actionMessage && (
          <div
            className={`p-4 rounded-xl text-xs flex items-center space-x-2 ${
              actionMessage.type === 'success'
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                : 'bg-rose-50 text-rose-800 border border-rose-200'
            }`}
          >
            {actionMessage.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <XCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{actionMessage.text}</span>
          </div>
        )}

        {/* STATUS SPECIFIC BANNERS */}

        {/* APPROVED STATUS */}
        {currentStatus === 'APPROVED' && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-6 text-emerald-900 space-y-4 animate-fade-in">
            <div className="flex items-start space-x-3">
              <div className="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="font-bold text-base text-emerald-950">
                  Congratulations! Your Seller Account is Verified & Active
                </h3>
                <p className="text-xs text-emerald-800">
                  Your identity documents, business profile, and settlement credentials have been verified by the Super Admin. You now have full operational privileges on Kade Ceylon.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-2">
              <div className="bg-white/80 border border-emerald-200 rounded-xl p-3">
                <span className="text-slate-500 font-medium">Assigned Merchant ID</span>
                <p className="text-slate-900 font-mono font-bold text-sm mt-0.5">
                  {seller?.sellerIdNumber || 'SEL-CEYLON-ACTIVE'}
                </p>
              </div>
              <div className="bg-white/80 border border-emerald-200 rounded-xl p-3">
                <span className="text-slate-500 font-medium">Marketplace Commission Rate</span>
                <p className="text-slate-900 font-bold text-sm mt-0.5">
                  {seller?.commissionRate !== null && seller?.commissionRate !== undefined
                    ? `${seller.commissionRate}% Assigned`
                    : '10.0% Standard'}
                </p>
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={onGoToDashboard}
                className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs transition-all shadow-md inline-flex items-center space-x-2"
              >
                <Store className="w-4 h-4" />
                <span>Open Merchant Operations Dashboard</span>
              </button>
            </div>
          </div>
        )}

        {/* PENDING / PENDING REVIEW / UNDER REVIEW */}
        {(currentStatus === 'PENDING' || currentStatus === 'PENDING_REVIEW' || currentStatus === 'UNDER_REVIEW') && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 text-amber-950 space-y-3">
            <div className="flex items-start space-x-3">
              <Clock className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <div className="space-y-1 text-xs">
                <p className="font-bold text-sm text-amber-900">Application Under Verification</p>
                <p className="text-amber-800">
                  Your application is currently in the compliance review queue. A Super Admin will examine your National Identity Card (NIC), business entity validation, and bank payout credentials.
                </p>
                <p className="text-amber-700 font-medium">
                  Operational restrictions: You cannot publish products or process customer orders until verification is complete.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ADDITIONAL INFORMATION REQUIRED */}
        {currentStatus === 'ADDITIONAL_INFORMATION_REQUIRED' && (
          <div className="bg-orange-50 border border-orange-300 rounded-xl p-6 text-orange-950 space-y-4">
            <div className="flex items-start space-x-3">
              <AlertTriangle className="w-6 h-6 text-orange-600 shrink-0 mt-0.5" />
              <div className="space-y-1 text-xs">
                <p className="font-bold text-sm text-orange-900">Action Required: Compliance Feedback</p>
                <p className="text-orange-800">
                  The Super Admin has requested additional details or replacement documents before approval can be granted.
                </p>
                <div className="bg-white border border-orange-200 rounded-xl p-4 mt-2 text-slate-800 font-medium">
                  <span className="text-[11px] font-bold text-orange-700 block mb-1">
                    Super Admin Feedback Notes:
                  </span>
                  {app?.additionalInfoRequested?.notes ||
                    seller?.additionalInfoRequested?.notes ||
                    'Please review and update requested documents.'}
                  {(app?.additionalInfoRequested?.requestedDocuments?.length > 0 ||
                    seller?.additionalInfoRequested?.requestedDocuments?.length > 0) && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {(app?.additionalInfoRequested?.requestedDocuments ||
                        seller?.additionalInfoRequested?.requestedDocuments ||
                        []
                      ).map((docTag) => (
                        <span
                          key={docTag}
                          className="px-2 py-0.5 rounded-full bg-orange-100 text-orange-800 border border-orange-200 text-[10px] font-bold"
                        >
                          {docTag.replace(/_/g, ' ')}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Interactive Resubmission Form */}
            <div className="bg-white border border-orange-200 rounded-xl p-5 space-y-4 text-xs">
              <h4 className="font-bold text-slate-900 text-sm">Resubmit Requested Updates</h4>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Document Type Being Uploaded
                </label>
                <select
                  value={replacementDocType}
                  onChange={(e) => setReplacementDocType(e.target.value)}
                  className="w-full sm:w-72 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 mb-3"
                >
                  {REPLACEMENT_DOC_TYPES.map((dt) => (
                    <option key={dt.value} value={dt.value}>
                      {dt.label}
                    </option>
                  ))}
                </select>

                <label className="block font-semibold text-slate-700 mb-1">
                  Upload Replacement Document (if requested)
                </label>
                {replacementDoc ? (
                  <div className="border border-emerald-200 bg-emerald-50 rounded-xl p-3 flex items-center justify-between">
                    <span className="text-emerald-900 font-medium">{replacementDoc.originalName}</span>
                    <button
                      type="button"
                      onClick={() => setReplacementDoc(null)}
                      className="text-rose-500 hover:text-rose-700 font-semibold"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <label className="border border-dashed border-slate-300 hover:border-amber-400 bg-slate-50 rounded-xl p-4 flex items-center justify-center cursor-pointer text-slate-600">
                    <UploadCloud className="w-5 h-5 mr-2 text-slate-500" />
                    <span>Click to upload replacement file (JPG, PNG, PDF &lt; 5MB)</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,application/pdf"
                      onChange={handleDocumentUpload}
                      className="hidden"
                    />
                  </label>
                )}
                {uploadingDoc && (
                  <p className="text-amber-600 text-[11px] mt-1 animate-pulse">Uploading file...</p>
                )}
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Resubmission Notes / Explanations <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={3}
                  value={resubmitNotes}
                  onChange={(e) => setResubmitNotes(e.target.value)}
                  placeholder="Explain the changes made and clarify requested details..."
                  className="w-full border border-slate-300 rounded-xl p-3 text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <button
                type="button"
                disabled={resubmitting || !resubmitNotes.trim()}
                onClick={handleResubmit}
                className="px-6 py-2.5 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-slate-950 font-bold rounded-xl text-xs transition-all shadow-md inline-flex items-center space-x-2"
              >
                <Send className="w-4 h-4" />
                <span>{resubmitting ? 'Resubmitting...' : 'Resubmit Application for Review'}</span>
              </button>
            </div>
          </div>
        )}

        {/* REJECTED STATUS */}
        {currentStatus === 'REJECTED' && (
          <div className="bg-rose-50 border border-rose-200 rounded-xl p-6 text-rose-950 space-y-4">
            <div className="flex items-start space-x-3">
              <XCircle className="w-6 h-6 text-rose-600 shrink-0 mt-0.5" />
              <div className="space-y-1 text-xs flex-1">
                <p className="font-bold text-sm text-rose-900">Application Not Approved</p>
                <p className="text-rose-800">
                  Your seller application was reviewed and could not be approved due to compliance or authenticity policies. You may address the feedback below and submit a new application.
                </p>
                <div className="bg-white border border-rose-200 rounded-xl p-4 mt-2 text-slate-800">
                  <span className="text-[11px] font-bold text-rose-700 block mb-1">
                    Rejection Reason:
                  </span>
                  {app?.rejectionReason || seller?.rejectionReason || 'Policy criteria not met.'}
                </div>
              </div>
            </div>
            <div className="pt-1">
              <button
                type="button"
                onClick={onStartRegistration}
                className="px-5 py-2.5 bg-[#6655C8] hover:bg-[#5846B7] text-white font-bold rounded-xl text-xs transition-all shadow-xs inline-flex items-center space-x-2"
              >
                <span>Submit Updated Application</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* SUSPENDED STATUS */}
        {currentStatus === 'SUSPENDED' && (
          <div className="bg-rose-50 border border-rose-200 rounded-xl p-6 text-rose-950 space-y-3">
            <div className="flex items-start space-x-3">
              <FileWarning className="w-6 h-6 text-rose-600 shrink-0 mt-0.5" />
              <div className="space-y-1 text-xs">
                <p className="font-bold text-sm text-rose-900">Store Suspended by Administration</p>
                <p className="text-rose-800">
                  Selling operations, product publishing, and new weekly payouts are paused for this account. Historical ledger balances, orders, and customer dispute records remain safely preserved.
                </p>
                <div className="bg-white border border-rose-200 rounded-xl p-4 mt-2 text-slate-800">
                  <span className="text-[11px] font-bold text-rose-700 block mb-1">
                    Suspension Reason:
                  </span>
                  {seller?.suspensionReason || 'Store suspended pending investigation.'}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Summary Details Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs pt-2">
          <div className="border border-slate-200 rounded-xl p-4 bg-slate-50">
            <span className="text-slate-500 font-medium">Business Entity</span>
            <p className="text-slate-900 font-bold text-sm mt-0.5">
              {app?.businessInfo?.businessType?.replace(/_/g, ' ') || 'Individual'}
            </p>
            <p className="text-[11px] text-slate-500 mt-1">
              Contact: {app?.personalInfo?.fullName || 'N/A'}
            </p>
          </div>

          <div className="border border-slate-200 rounded-xl p-4 bg-slate-50">
            <span className="text-slate-500 font-medium">National Identity Card</span>
            <p className="text-slate-900 font-mono font-bold text-sm mt-0.5">
              {app?.kycInfo?.nicNumber || '********5678'}
            </p>
            <p className="text-[11px] text-slate-500 mt-1">Encrypted & Masked</p>
          </div>

          <div className="border border-slate-200 rounded-xl p-4 bg-slate-50">
            <span className="text-slate-500 font-medium">Settlement Account</span>
            <p className="text-slate-900 font-mono font-bold text-sm mt-0.5">
              {app?.bankInfo?.accountNumber || '****-****-1234'}
            </p>
            <p className="text-[11px] text-slate-500 mt-1">
              {app?.bankInfo?.bankName || 'Sri Lankan Bank'}
            </p>
          </div>
        </div>

        {/* Audit Trail Timeline */}
        {app?.auditTrail && app.auditTrail.length > 0 && (
          <div className="border-t border-slate-100 pt-5 space-y-3">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Verification Audit History
            </h4>
            <div className="space-y-2 text-xs">
              {app.auditTrail.map((log, idx) => (
                <div key={idx} className="flex items-start space-x-3 text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <div className="w-2 h-2 rounded-full bg-amber-500 shrink-0 mt-1.5" />
                  <div className="flex-1">
                    <span className="font-semibold text-slate-800">
                      {log.action.replace(/_/g, ' ')}
                    </span>
                    <p className="text-[11px] text-slate-600 mt-0.5">{log.notes}</p>
                  </div>
                  <span className="text-[10px] text-slate-400">
                    {new Date(log.timestamp).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
