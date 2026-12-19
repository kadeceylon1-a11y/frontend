import { useState, useEffect } from 'react';
import sellerPortalService from '../../services/sellerPortalService.js';
import { resolveMediaUrl } from '../../utils/marketplaceAssets.js';
import {
  ShieldCheck,
  Landmark,
  Mail,
  Phone,
  MapPin,
  Lock,
  AlertCircle,
  Loader2,
  User,
  Calendar,
  Hash
} from 'lucide-react';

const BUSINESS_TYPE_LABELS = {
  INDIVIDUAL: 'Individual Seller',
  SOLE_PROPRIETORSHIP: 'Sole Proprietorship',
  PARTNERSHIP: 'Partnership',
  PRIVATE_LIMITED: 'Private Limited Company'
};

const formatStatusBadge = (status, kycStatus) => {
  if (status === 'APPROVED' || kycStatus === 'VERIFIED') {
    return {
      label: kycStatus === 'VERIFIED' ? 'KYC Verified' : 'Approved Merchant',
      className: 'bg-[#F3F0FF] text-[#6655C8] border-[#DCD6F5]'
    };
  }
  if (status === 'SUSPENDED') {
    return {
      label: 'Suspended',
      className: 'bg-rose-50 text-rose-700 border-rose-200'
    };
  }
  if (status === 'REJECTED') {
    return {
      label: 'Rejected',
      className: 'bg-rose-50 text-rose-700 border-rose-200'
    };
  }
  if (status === 'ADDITIONAL_INFORMATION_REQUIRED') {
    return {
      label: 'Additional Info Required',
      className: 'bg-amber-50 text-amber-800 border-amber-200'
    };
  }
  return {
    label: status ? status.replace(/_/g, ' ') : 'Pending Verification',
    className: 'bg-amber-50 text-amber-800 border-amber-200'
  };
};

const formatMaskedValue = (rawValue = '') => {
  const cleaned = String(rawValue || '').trim();
  if (!cleaned) return '';
  if (cleaned.length <= 4) {
    return '•'.repeat(cleaned.length);
  }
  return `•••• •••• ${cleaned.slice(-4)}`;
};

const formatAddress = (addr) => {
  if (!addr) return '';
  const parts = [
    addr.street && addr.street !== 'N/A' ? addr.street : '',
    addr.city,
    addr.district && addr.district !== addr.city ? `${addr.district} District` : '',
    addr.province ? `${addr.province} Province` : '',
    addr.postalCode,
    addr.country
  ]
    .map((p) => (typeof p === 'string' ? p.trim() : ''))
    .filter(Boolean);
  return parts.join(', ');
};

export default function SellerProfileView() {
  const [profile, setProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;
    async function loadProfile() {
      setIsLoading(true);
      setError(null);
      try {
        const data = await sellerPortalService.getMyProfile();
        if (isMounted) setProfile(data);
      } catch (err) {
        console.error('Failed to load merchant profile:', err);
        if (isMounted) setError(err.message || 'Unable to load profile data.');
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadProfile();
    return () => {
      isMounted = false;
    };
  }, []);

  if (isLoading) {
    return (
      <div className="bg-white rounded-3xl border border-[#EAE9F1] p-12 text-center space-y-4">
        <Loader2 className="w-8 h-8 text-[#6655C8] animate-spin mx-auto" />
        <p className="text-xs text-[#747287]">Verifying merchant credentials...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-3xl border border-rose-200 p-8 text-center text-xs text-rose-600 space-y-2">
        <AlertCircle className="w-6 h-6 mx-auto text-rose-500" />
        <p>{error}</p>
      </div>
    );
  }

  const application = profile?.application || null;
  const user = typeof profile?.user === 'object' ? profile.user : null;

  const businessTypeCode =
    profile?.businessType || application?.businessInfo?.businessType || 'INDIVIDUAL';
  const businessTypeLabel =
    BUSINESS_TYPE_LABELS[businessTypeCode] || businessTypeCode.replace(/_/g, ' ');

  const intendedCategories = application?.businessInfo?.intendedCategories || [];
  const natureOfBusiness =
    profile?.natureOfBusiness || application?.businessInfo?.natureOfBusiness || '';
  const categorySummary =
    intendedCategories.length > 0
      ? intendedCategories.join(', ')
      : natureOfBusiness || businessTypeLabel;

  const brn =
    profile?.businessRegistrationNumber ||
    application?.businessInfo?.businessRegistrationNumber ||
    '';

  const ownerFullName =
    application?.personalInfo?.fullName || user?.name || 'Not provided';
  const maskedNic =
    profile?.maskedNicNumber || formatMaskedValue(profile?.nicNumber) || 'Not provided';

  const businessEmail =
    profile?.businessEmail || application?.personalInfo?.email || user?.email || '';
  const accountEmail = user?.email || '';
  const showSeparateAccountEmail =
    accountEmail && businessEmail && accountEmail.toLowerCase() !== businessEmail.toLowerCase();

  const businessPhone =
    profile?.businessPhone || user?.phone || application?.personalInfo?.primaryPhone || '';
  const personalPhone = application?.personalInfo?.primaryPhone || '';
  const normalizeDigits = (val) => String(val || '').replace(/\D/g, '').slice(-9);
  const showSeparatePersonalPhone =
    personalPhone &&
    businessPhone &&
    normalizeDigits(personalPhone) !== normalizeDigits(businessPhone);

  const formattedAddress = formatAddress(profile?.businessAddress);

  const bankName =
    profile?.bankAccount?.bankName || application?.bankInfo?.bankName || '';
  const branchName =
    profile?.bankAccount?.branchName || application?.bankInfo?.branchName || '';
  const accountHolderName =
    profile?.bankAccount?.accountHolderName || application?.bankInfo?.accountHolderName || '';
  const rawAccountNumber =
    profile?.bankAccount?.accountNumber || application?.bankInfo?.accountNumber || '';
  const maskedAccount =
    formatMaskedValue(rawAccountNumber) ||
    (profile?.maskedBankAccount && profile.maskedBankAccount !== '****'
      ? profile.maskedBankAccount
      : '') ||
    'Not provided';

  const commissionRateValue =
    profile?.commissionRate !== null && profile?.commissionRate !== undefined
      ? Number(profile.commissionRate)
      : profile?.effectiveCommissionRate !== null && profile?.effectiveCommissionRate !== undefined
      ? Number(profile.effectiveCommissionRate)
      : null;

  const statusBadge = formatStatusBadge(profile?.status, application?.kycInfo?.verificationStatus);

  const approvedDateText = profile?.approvedAt
    ? new Date(profile.approvedAt).toLocaleDateString('en-LK', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      })
    : null;

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="bg-white rounded-3xl border border-[#EAE9F1] p-6 sm:p-8 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-4">
          <div className="w-14 h-14 rounded-3xl bg-[#F3F0FF] text-[#6655C8] border border-[#DCD6F5] flex items-center justify-center font-black text-2xl shadow-xs overflow-hidden shrink-0">
            {profile?.storeLogo ? (
              <img
                src={resolveMediaUrl(profile.storeLogo)}
                alt={profile.storeName || 'Store Logo'}
                className="w-full h-full object-cover"
              />
            ) : (
              profile?.storeName?.charAt(0).toUpperCase() || 'M'
            )}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-black text-[#25233A] tracking-tight">
                {profile?.storeName || 'Merchant Store'}
              </h1>
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${statusBadge.className}`}
              >
                <ShieldCheck className="w-3.5 h-3.5 mr-1" />
                {statusBadge.label}
              </span>
            </div>
            <p className="text-xs text-[#747287] mt-0.5">
              {businessTypeLabel}
              {approvedDateText ? ` • Approved ${approvedDateText}` : ''}
              {profile?.storeSlug ? ` • /store/${profile.storeSlug}` : ''}
            </p>
          </div>
        </div>

        <div className="text-left sm:text-right text-xs space-y-0.5">
          <span className="text-[#747287] block text-[11px]">Seller ID</span>
          <span className="font-mono font-bold text-[#6655C8] block">
            {profile?.sellerIdNumber || profile?._id || 'Pending Assignment'}
          </span>
          {(profile?.applicationNumber || application?.applicationNumber) && (
            <span className="text-[10px] text-[#747287] font-mono block">
              App #{profile?.applicationNumber || application?.applicationNumber}
            </span>
          )}
        </div>
      </div>

      {/* KYC & Compliance Credentials */}
      <div className="bg-white rounded-3xl border border-[#EAE9F1] p-6 sm:p-8 shadow-xs space-y-6">
        <div className="pb-3 border-b border-[#EAE9F1]">
          <h2 className="text-base font-extrabold text-[#25233A]">
            Legal Business &amp; Registration Details
          </h2>
          <p className="text-[11px] text-[#747287]">
            Verified identity details and registered merchant information on file
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-2xl bg-[#F8F8FC] border border-[#EAE9F1] space-y-1">
            <span className="text-[11px] font-bold text-[#747287] uppercase tracking-wider block">
              Account Owner &amp; Identity
            </span>
            <div className="flex items-center space-x-1.5 font-bold text-[#25233A] text-sm">
              <User className="w-3.5 h-3.5 text-[#6655C8] shrink-0" />
              <span>{ownerFullName}</span>
            </div>
            <div className="flex items-center space-x-1.5 text-[11px] text-[#747287]">
              <Hash className="w-3 h-3 shrink-0" />
              <span>NIC: <span className="font-mono font-semibold text-[#25233A]">{maskedNic}</span></span>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#F8F8FC] border border-[#EAE9F1] space-y-1">
            <span className="text-[11px] font-bold text-[#747287] uppercase tracking-wider block">
              Business Registration Number (BRN)
            </span>
            <span className="font-mono font-bold text-[#25233A] text-sm block">
              {brn || (businessTypeCode === 'INDIVIDUAL' ? 'Not Applicable (Individual)' : 'Not provided')}
            </span>
            <span
              className={`text-[10px] font-medium block ${
                brn ? 'text-emerald-700' : 'text-[#747287]'
              }`}
            >
              {brn
                ? `${businessTypeLabel} • Registered Business Entity`
                : `${businessTypeLabel} • Operating under individual KYC`}
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-[#F8F8FC] border border-[#EAE9F1] space-y-1">
            <span className="text-[11px] font-bold text-[#747287] uppercase tracking-wider block">
              Business Type &amp; Categories
            </span>
            <span className="font-bold text-[#25233A] text-sm block">
              {categorySummary}
            </span>
            <span className="text-[10px] text-[#747287] block">
              Entity Type: {businessTypeLabel}
              {natureOfBusiness && intendedCategories.length > 0 ? ` • ${natureOfBusiness}` : ''}
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-[#F8F8FC] border border-[#EAE9F1] space-y-1">
            <span className="text-[11px] font-bold text-[#747287] uppercase tracking-wider block">
              Direct Contact
            </span>
            <div className="space-y-1 text-[#25233A]">
              <div className="flex items-center space-x-1.5">
                <Mail className="w-3.5 h-3.5 text-[#747287] shrink-0" />
                <span className="break-all">{businessEmail || 'Not provided'}</span>
              </div>
              {showSeparateAccountEmail && (
                <div className="text-[10px] text-[#747287] pl-5 break-all">
                  Account login: {accountEmail}
                </div>
              )}
              <div className="flex items-center space-x-1.5">
                <Phone className="w-3.5 h-3.5 text-[#747287] shrink-0" />
                <span>{businessPhone || 'Not provided'}</span>
              </div>
              {showSeparatePersonalPhone && (
                <div className="text-[10px] text-[#747287] pl-5">
                  Personal mobile: {personalPhone}
                </div>
              )}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#F8F8FC] border border-[#EAE9F1] space-y-1 sm:col-span-2">
            <span className="text-[11px] font-bold text-[#747287] uppercase tracking-wider block">
              Primary Dispatch Warehouse Address
            </span>
            <div className="flex items-start space-x-1.5 text-[#25233A]">
              <MapPin className="w-3.5 h-3.5 text-[#747287] mt-0.5 shrink-0" />
              <span>{formattedAddress || 'Not provided'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Masked Bank Settlement Account */}
      <div className="bg-white rounded-3xl border border-[#EAE9F1] p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex items-center justify-between pb-3 border-b border-[#EAE9F1]">
          <div>
            <h2 className="text-base font-extrabold text-[#25233A]">
              Verified Bank Payout Account
            </h2>
            <p className="text-[11px] text-[#747287]">
              Commercial bank account registered for automatic weekly settlement transfers
            </p>
          </div>
          <div className="w-8 h-8 rounded-xl bg-[#F3F0FF] text-[#6655C8] flex items-center justify-center">
            <Landmark className="w-4 h-4" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-[#F8F8FC] border border-[#EAE9F1] space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <span className="text-[10px] text-[#747287] uppercase tracking-wider block font-bold">
                Bank Name
              </span>
              <span className="font-extrabold text-[#25233A] text-sm block">
                {bankName || 'Not provided'}
              </span>
            </div>

            <div>
              <span className="text-[10px] text-[#747287] uppercase tracking-wider block font-bold">
                Branch
              </span>
              <span className="font-semibold text-[#25233A] block">
                {branchName || 'Not provided'}
              </span>
            </div>

            <div>
              <span className="text-[10px] text-[#747287] uppercase tracking-wider block font-bold">
                Account Holder Name
              </span>
              <span className="font-semibold text-[#25233A] block">
                {accountHolderName || 'Not provided'}
              </span>
            </div>

            <div>
              <span className="text-[10px] text-[#747287] uppercase tracking-wider block font-bold">
                Account Number
              </span>
              <span className="font-mono font-black text-[#25233A] tracking-widest text-sm block">
                {maskedAccount}
              </span>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-white border border-[#EAE9F1] text-[11px] text-[#747287] flex items-start space-x-2">
            <Lock className="w-4 h-4 text-[#6655C8] mt-0.5 shrink-0" />
            <span>
              Bank account numbers are masked to safeguard sensitive financial information. Payout account updates require authorization and review by the Super Admin compliance team.
            </span>
          </div>
        </div>
      </div>

      {/* Commission Agreement Summary */}
      <div className="bg-white rounded-3xl border border-[#EAE9F1] p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-extrabold text-[#25233A]">
            Platform Commission Terms
          </h2>
          {approvedDateText && (
            <span className="inline-flex items-center space-x-1 text-[11px] text-[#747287]">
              <Calendar className="w-3.5 h-3.5" />
              <span>Effective since {approvedDateText}</span>
            </span>
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-2xl bg-[#F3F0FF] border border-[#DCD6F5] space-y-1">
            <span className="text-[11px] font-bold text-[#6655C8] uppercase tracking-wider block">
              Product Sales Commission
            </span>
            <div className="text-xl font-black text-[#25233A]">
              {commissionRateValue !== null && Number.isFinite(commissionRateValue)
                ? `${commissionRateValue.toFixed(1)}%`
                : 'Platform Default'}
            </div>
            <p className="text-[11px] text-[#747287]">
              Applied strictly to eligible product selling price upon confirmed delivery.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-1">
            <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider block">
              Courier Fee Commission
            </span>
            <div className="text-xl font-black text-emerald-800">0.0% (Zero)</div>
            <p className="text-[11px] text-emerald-700">
              Courier fees paid by customers are 100% reimbursed to the seller.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
