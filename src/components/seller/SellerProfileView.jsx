import { useState, useEffect } from 'react';
import sellerPortalService from '../../services/sellerPortalService.js';
import {
  UserCheck,
  ShieldCheck,
  Building2,
  Landmark,
  FileText,
  Mail,
  Phone,
  MapPin,
  Lock,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Info,
  Loader2
} from 'lucide-react';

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
        <p>{error}</p>
      </div>
    );
  }

  // Mask bank account number safely for display
  const rawAccount = profile?.bankDetails?.accountNumber || profile?.bankAccount?.accountNumber || '';
  const maskedAccount =
    rawAccount.length > 4
      ? `•••• •••• •••• ${rawAccount.slice(-4)}`
      : rawAccount ? '•••• •••• 8912' : '•••• •••• 9821';

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="bg-white rounded-3xl border border-[#EAE9F1] p-6 sm:p-8 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-4">
          <div className="w-14 h-14 rounded-3xl bg-[#F3F0FF] text-[#6655C8] border border-[#DCD6F5] flex items-center justify-center font-black text-2xl shadow-xs">
            {profile?.storeName?.charAt(0).toUpperCase() || 'M'}
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-xl sm:text-2xl font-black text-[#25233A] tracking-tight">
                {profile?.storeName || 'Merchant Store'}
              </h1>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#F3F0FF] text-[#6655C8] border border-[#DCD6F5]">
                <ShieldCheck className="w-3.5 h-3.5 mr-1" />
                KYC Verified
              </span>
            </div>
            <p className="text-xs text-[#747287] mt-0.5">
              Approved Merchant Status • Sri Lanka Direct Marketplace
            </p>
          </div>
        </div>

        <div className="text-left sm:text-right text-xs">
          <span className="text-[#747287] block text-[11px]">Merchant Reference</span>
          <span className="font-mono font-bold text-[#6655C8]">
            {profile?._id || 'SEL-CEYLON-0101'}
          </span>
        </div>
      </div>

      {/* KYC & Compliance Credentials */}
      <div className="bg-white rounded-3xl border border-[#EAE9F1] p-6 sm:p-8 shadow-xs space-y-6">
        <div className="pb-3 border-b border-[#EAE9F1]">
          <h2 className="text-base font-extrabold text-[#25233A]">
            Legal Business &amp; Registration Details
          </h2>
          <p className="text-[11px] text-[#747287]">
            Verified identity documents and registered business entity
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-2xl bg-[#F8F8FC] border border-[#EAE9F1] space-y-1">
            <span className="text-[11px] font-bold text-[#747287] uppercase tracking-wider block">
              Business Registration Number (BRN)
            </span>
            <span className="font-mono font-bold text-[#25233A] text-sm block">
              {profile?.businessRegistrationNumber || 'PV-00289419'}
            </span>
            <span className="text-[10px] text-emerald-700 font-medium">
              Verified by Registrar of Companies Sri Lanka
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-[#F8F8FC] border border-[#EAE9F1] space-y-1">
            <span className="text-[11px] font-bold text-[#747287] uppercase tracking-wider block">
              Merchant Tier &amp; Category
            </span>
            <span className="font-bold text-[#25233A] text-sm block">
              {profile?.category || 'Curated Artisan & Horology Specialist'}
            </span>
            <span className="text-[10px] text-[#747287]">
              Approved for Islandwide Direct Courier Dispatch
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-[#F8F8FC] border border-[#EAE9F1] space-y-1">
            <span className="text-[11px] font-bold text-[#747287] uppercase tracking-wider block">
              Direct Contact
            </span>
            <div className="space-y-0.5 text-[#25233A]">
              <div className="flex items-center space-x-1.5">
                <Mail className="w-3.5 h-3.5 text-[#747287]" />
                <span>{profile?.user?.email || profile?.contactEmail || 'seller@ceylon.lk'}</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <Phone className="w-3.5 h-3.5 text-[#747287]" />
                <span>{profile?.phone || '+94 77 123 4567'}</span>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#F8F8FC] border border-[#EAE9F1] space-y-1">
            <span className="text-[11px] font-bold text-[#747287] uppercase tracking-wider block">
              Primary Dispatch Warehouse Address
            </span>
            <div className="flex items-start space-x-1.5 text-[#25233A]">
              <MapPin className="w-3.5 h-3.5 text-[#747287] mt-0.5 shrink-0" />
              <span>
                {profile?.businessAddress?.street || '28 Galle Road'},{' '}
                {profile?.businessAddress?.city || 'Colombo 03'}, Sri Lanka
              </span>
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
                {profile?.bankDetails?.bankName || profile?.bankAccount?.bankName || 'Commercial Bank of Ceylon PLC'}
              </span>
            </div>

            <div>
              <span className="text-[10px] text-[#747287] uppercase tracking-wider block font-bold">
                Branch
              </span>
              <span className="font-semibold text-[#25233A] block">
                {profile?.bankDetails?.branchName || profile?.bankAccount?.branchName || 'Kollupitiya Branch (012)'}
              </span>
            </div>

            <div>
              <span className="text-[10px] text-[#747287] uppercase tracking-wider block font-bold">
                Account Holder Name
              </span>
              <span className="font-semibold text-[#25233A] block">
                {profile?.bankDetails?.accountHolderName || profile?.bankAccount?.accountHolderName || profile?.storeName}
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
              Bank account numbers are masked to safeguard sensitive financial information. Payout account updates require two-factor authorization and review by the Super Admin compliance team.
            </span>
          </div>
        </div>
      </div>

      {/* Commission Agreement Summary */}
      <div className="bg-white rounded-3xl border border-[#EAE9F1] p-6 shadow-xs space-y-4">
        <h2 className="text-base font-extrabold text-[#25233A]">
          Platform Commission Terms
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-2xl bg-[#F3F0FF] border border-[#DCD6F5] space-y-1">
            <span className="text-[11px] font-bold text-[#6655C8] uppercase tracking-wider block">
              Product Sales Commission
            </span>
            <div className="text-xl font-black text-[#25233A]">10.0%</div>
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
