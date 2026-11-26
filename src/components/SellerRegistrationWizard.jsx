import { useState, useEffect } from 'react';
import {
  User,
  ShieldCheck,
  Building2,
  Landmark,
  FileCheck2,
  UploadCloud,
  FileText,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  Save,
  Lock,
  Info,
  Clock,
  Trash2
} from 'lucide-react';
import { sellerService } from '../services/api.js';

const SRI_LANKAN_DISTRICTS = [
  'Colombo', 'Gampaha', 'Kalutara', 'Kandy', 'Matale', 'Nuwara Eliya',
  'Galle', 'Matara', 'Hambantota', 'Jaffna', 'Kilinochchi', 'Mannar',
  'Vavuniya', 'Mullaitivu', 'Batticaloa', 'Ampara', 'Trincomalee',
  'Kurunegala', 'Puttalam', 'Anuradhapura', 'Polonnaruwa', 'Badulla',
  'Monaragala', 'Ratnapura', 'Kegalle'
];

const SRI_LANKAN_BANKS = [
  'Bank of Ceylon (BOC)',
  'Commercial Bank of Ceylon',
  'Hatton National Bank (HNB)',
  'Sampath Bank',
  'People\'s Bank',
  'Seylan Bank',
  'National Development Bank (NDB)',
  'Nations Trust Bank (NTB)',
  'DFCC Bank',
  'Pan Asia Bank',
  'Union Bank of Colombo',
  'Standard Chartered Bank',
  'HSBC Sri Lanka'
];

const PRODUCT_CATEGORIES = [
  'Perfumes',
  'Action Figures',
  'Watches',
  'Shoes',
  'Collectibles',
  'Lifestyle Products',
  'Ceylon Spices & Tea',
  'Handicrafts & Art'
];

const INITIAL_FORM_DATA = {
  // Step 1: Personal Info
  personalInfo: {
    fullName: '',
    contactPersonName: '',
    email: '',
    primaryPhone: '',
    altPhone: '',
    residentialAddress: {
      street: '',
      city: '',
      district: 'Colombo',
      postalCode: '',
      country: 'Sri Lanka'
    }
  },
  // Step 2: KYC
  kycInfo: {
    nicNumber: '',
    nicFrontDocument: null,
    nicBackDocument: null
  },
  // Step 3: Business Info
  businessInfo: {
    natureOfBusiness: '',
    businessName: '',
    businessType: 'INDIVIDUAL',
    isRegisteredBusiness: false,
    businessRegistrationNumber: '',
    businessRegistrationDocument: null,
    businessAddress: {
      street: '',
      city: '',
      district: 'Colombo',
      province: 'Western',
      postalCode: '',
      country: 'Sri Lanka'
    },
    businessPhone: '',
    businessEmail: '',
    businessDescription: '',
    intendedCategories: []
  },
  // Step 4: Bank Info
  bankInfo: {
    bankName: 'Commercial Bank of Ceylon',
    branchName: '',
    accountHolderName: '',
    accountNumber: ''
  },
  // Step 5: Additional Info & Agreements
  additionalInfo: {
    storeLogo: '',
    socialLinks: {
      website: '',
      facebook: '',
      instagram: ''
    }
  },
  agreements: {
    agreedTerms: false,
    agreedCommissionPolicy: false,
    agreedReturnPolicy: false,
    agreedPayoutPolicy: false,
    confirmedAccuracy: false
  }
};

export default function SellerRegistrationWizard({ onApplicationSubmitted, onGoToStatus }) {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState(INITIAL_FORM_DATA);
  const [uploadingDoc, setUploadingDoc] = useState(null);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedResult, setSubmittedResult] = useState(null);
  const [draftSavedToast, setDraftSavedToast] = useState(false);

  // Restore draft from localStorage on mount
  useEffect(() => {
    try {
      const savedDraft = localStorage.getItem('kc_seller_onboarding_draft');
      if (savedDraft) {
        const parsed = JSON.parse(savedDraft);
        setFormData(parsed);
      }
    } catch {
      // Ignore
    }
  }, []);

  const saveDraft = () => {
    try {
      localStorage.setItem('kc_seller_onboarding_draft', JSON.stringify(formData));
      setDraftSavedToast(true);
      setTimeout(() => setDraftSavedToast(false), 3000);
    } catch {
      // Ignore
    }
  };

  const handleFileUpload = async (event, fieldName, documentType) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setErrors((prev) => ({
        ...prev,
        [fieldName]: 'File size must be strictly under 5 MB'
      }));
      return;
    }

    const allowedTypes = ['image/jpeg', 'image/png', 'application/pdf'];
    if (!allowedTypes.includes(file.type)) {
      setErrors((prev) => ({
        ...prev,
        [fieldName]: 'Allowed file types: JPG, JPEG, PNG, or PDF'
      }));
      return;
    }

    setUploadingDoc(fieldName);
    setErrors((prev) => {
      const next = { ...prev };
      delete next[fieldName];
      return next;
    });

    try {
      const uploadedDoc = await sellerService.uploadKycDocument(file, documentType);
      if (fieldName === 'nicFrontDocument' || fieldName === 'nicBackDocument') {
        setFormData((prev) => ({
          ...prev,
          kycInfo: {
            ...prev.kycInfo,
            [fieldName]: uploadedDoc
          }
        }));
      } else if (fieldName === 'businessRegistrationDocument') {
        setFormData((prev) => ({
          ...prev,
          businessInfo: {
            ...prev.businessInfo,
            [fieldName]: uploadedDoc
          }
        }));
      }
    } catch (err) {
      setErrors((prev) => ({
        ...prev,
        [fieldName]: err.message || 'Failed to upload document'
      }));
    } finally {
      setUploadingDoc(null);
    }
  };

  const removeDocument = (fieldName) => {
    if (fieldName === 'nicFrontDocument' || fieldName === 'nicBackDocument') {
      setFormData((prev) => ({
        ...prev,
        kycInfo: {
          ...prev.kycInfo,
          [fieldName]: null
        }
      }));
    } else if (fieldName === 'businessRegistrationDocument') {
      setFormData((prev) => ({
        ...prev,
        businessInfo: {
          ...prev.businessInfo,
          [fieldName]: null
        }
      }));
    }
  };

  const validateStep = (step) => {
    const stepErrors = {};

    if (step === 1) {
      if (!formData.personalInfo.fullName.trim()) {
        stepErrors.fullName = 'Full legal name is required as per National Identity Card';
      }
      if (!formData.personalInfo.email.trim() || !formData.personalInfo.email.includes('@')) {
        stepErrors.personalEmail = 'A valid personal email address is required';
      }
      if (!formData.personalInfo.primaryPhone.trim()) {
        stepErrors.primaryPhone = 'Primary Sri Lankan mobile phone number is required';
      }
      if (!formData.personalInfo.residentialAddress.street.trim()) {
        stepErrors.residentialStreet = 'Residential street address is required';
      }
      if (!formData.personalInfo.residentialAddress.city.trim()) {
        stepErrors.residentialCity = 'Residential city is required';
      }
    }

    if (step === 2) {
      const nic = formData.kycInfo.nicNumber.trim();
      if (!nic || (nic.length !== 10 && nic.length !== 12)) {
        stepErrors.nicNumber = 'Enter a valid Sri Lankan NIC number (9 digits + V/X or 12 digits)';
      }
      if (!formData.kycInfo.nicFrontDocument) {
        stepErrors.nicFrontDocument = 'Clear front-side image or PDF of your NIC is required';
      }
      if (!formData.kycInfo.nicBackDocument) {
        stepErrors.nicBackDocument = 'Clear back-side image or PDF of your NIC is required';
      }
    }

    if (step === 3) {
      if (!formData.businessInfo.businessName.trim()) {
        stepErrors.businessName = 'Store or Trading name is required';
      }
      if (
        formData.businessInfo.businessType !== 'INDIVIDUAL' &&
        formData.businessInfo.isRegisteredBusiness &&
        !formData.businessInfo.businessRegistrationNumber.trim()
      ) {
        stepErrors.businessRegistrationNumber = 'Business registration number is required for registered businesses';
      }
      if (!formData.businessInfo.businessAddress.street.trim()) {
        stepErrors.businessStreet = 'Business operational street address is required';
      }
      if (!formData.businessInfo.businessAddress.city.trim()) {
        stepErrors.businessCity = 'Business city is required';
      }
      if (!formData.businessInfo.businessPhone.trim()) {
        stepErrors.businessPhone = 'Business contact phone number is required';
      }
      if (!formData.businessInfo.businessEmail.trim() || !formData.businessInfo.businessEmail.includes('@')) {
        stepErrors.businessEmail = 'Business contact email is required';
      }
    }

    if (step === 4) {
      if (!formData.bankInfo.bankName) {
        stepErrors.bankName = 'Select a bank from the list';
      }
      if (!formData.bankInfo.branchName.trim()) {
        stepErrors.branchName = 'Branch name is required';
      }
      if (!formData.bankInfo.accountHolderName.trim()) {
        stepErrors.accountHolderName = 'Account holder name exactly as in bank book is required';
      }
      if (!formData.bankInfo.accountNumber.trim() || formData.bankInfo.accountNumber.length < 5) {
        stepErrors.accountNumber = 'Valid bank account number is required';
      }
    }

    if (step === 5) {
      if (!formData.agreements.agreedTerms) {
        stepErrors.agreedTerms = 'You must accept the Seller Terms and Conditions';
      }
      if (!formData.agreements.agreedCommissionPolicy) {
        stepErrors.agreedCommissionPolicy = 'You must accept the Marketplace Commission Policy';
      }
      if (!formData.agreements.agreedReturnPolicy) {
        stepErrors.agreedReturnPolicy = 'You must accept the Marketplace Return and Refund Policy';
      }
      if (!formData.agreements.agreedPayoutPolicy) {
        stepErrors.agreedPayoutPolicy = 'You must accept the Weekly Seller Payout Policy';
      }
      if (!formData.agreements.confirmedAccuracy) {
        stepErrors.confirmedAccuracy = 'You must confirm the legal accuracy of all submitted details';
      }
    }

    setErrors(stepErrors);
    return Object.keys(stepErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      saveDraft();
      setCurrentStep((prev) => Math.min(prev + 1, 5));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleBack = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async () => {
    if (!validateStep(5)) return;

    setIsSubmitting(true);
    try {
      const result = await sellerService.submitOnboarding(formData);
      localStorage.removeItem('kc_seller_onboarding_draft');
      setSubmittedResult(result);
      if (onApplicationSubmitted) {
        onApplicationSubmitted(result);
      }
    } catch (err) {
      setErrors({ form: err.message || 'Failed to submit seller application' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleCategory = (cat) => {
    const current = formData.businessInfo.intendedCategories || [];
    const exists = current.includes(cat);
    const updated = exists ? current.filter((c) => c !== cat) : [...current, cat];
    setFormData((prev) => ({
      ...prev,
      businessInfo: {
        ...prev.businessInfo,
        intendedCategories: updated
      }
    }));
  };

  // SUCCESS CONFIRMATION SCREEN
  if (submittedResult) {
    const app = submittedResult.application;
    return (
      <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden animate-fade-in">
        <div className="bg-gradient-to-r from-amber-500 to-amber-600 px-8 py-10 text-slate-950 text-center">
          <div className="w-16 h-16 bg-white/90 text-amber-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
            <CheckCircle2 className="w-10 h-10 text-emerald-600" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight">Seller Application Submitted!</h2>
          <p className="text-sm font-medium text-slate-900/80 mt-1">
            Application Reference: <span className="font-mono font-bold text-slate-950">{app?.applicationNumber || 'APP-202611-CONFIRMED'}</span>
          </p>
        </div>

        <div className="p-8 space-y-6">
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 flex items-start space-x-3">
            <Info className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div className="text-xs text-amber-900 space-y-1">
              <p className="font-semibold text-sm">Mandatory Super Admin Review Required</p>
              <p>
                In accordance with Kade Ceylon policy, no seller can operate or list products until identity verification (KYC), business authenticity, and bank settlement credentials have been manually verified and approved by the Super Admin.
              </p>
              <p>
                Estimated review timeframe: <strong>24 – 48 Business Hours</strong>.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="border border-slate-200 rounded-xl p-4 bg-slate-50">
              <span className="text-slate-500 font-medium">Store Name</span>
              <p className="text-slate-900 font-semibold text-sm mt-0.5">
                {formData.businessInfo.businessName}
              </p>
            </div>
            <div className="border border-slate-200 rounded-xl p-4 bg-slate-50">
              <span className="text-slate-500 font-medium">Business Type</span>
              <p className="text-slate-900 font-semibold text-sm mt-0.5">
                {formData.businessInfo.businessType.replace(/_/g, ' ')}
              </p>
            </div>
            <div className="border border-slate-200 rounded-xl p-4 bg-slate-50">
              <span className="text-slate-500 font-medium">Primary Contact</span>
              <p className="text-slate-900 font-semibold text-sm mt-0.5">
                {formData.personalInfo.fullName} ({formData.personalInfo.primaryPhone})
              </p>
            </div>
            <div className="border border-slate-200 rounded-xl p-4 bg-slate-50">
              <span className="text-slate-500 font-medium">Settlement Bank</span>
              <p className="text-slate-900 font-semibold text-sm mt-0.5">
                {formData.bankInfo.bankName} - {formData.bankInfo.branchName}
              </p>
            </div>
          </div>

          <div className="pt-4 flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => onGoToStatus && onGoToStatus()}
              className="px-6 py-3 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-xl text-sm transition-all shadow-md flex items-center justify-center space-x-2"
            >
              <Clock className="w-4 h-4" />
              <span>Track Application Status</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Title & Trust Header */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-md border border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <ShieldCheck className="w-6 h-6 text-amber-400" />
            <h1 className="text-xl font-bold tracking-tight">Merchant Onboarding & KYC Registration</h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Complete the 5-step application to verify your merchant identity and start selling authentic Sri Lankan goods.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={saveDraft}
            className="flex items-center space-x-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg border border-slate-700 transition-all"
          >
            <Save className="w-4 h-4 text-amber-400" />
            <span>Save Draft</span>
          </button>
          {draftSavedToast && (
            <span className="text-xs text-emerald-400 font-medium animate-pulse">Draft saved!</span>
          )}
        </div>
      </div>

      {/* Mandatory Admin Verification Banner */}
      <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4 flex items-center space-x-3 text-xs text-amber-300">
        <Lock className="w-5 h-5 text-amber-400 shrink-0" />
        <div>
          <span className="font-bold text-amber-200">Strict Marketplace Security Rule: </span>
          <span>
            No seller can publish products or accept orders until identity documents (NIC) and business credentials have been manually verified and approved by the Super Admin.
          </span>
        </div>
      </div>

      {/* Step Progress Bar */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200">
        <div className="grid grid-cols-5 gap-2">
          {[
            { num: 1, title: 'Personal Info', icon: User },
            { num: 2, title: 'Identity (KYC)', icon: ShieldCheck },
            { num: 3, title: 'Business Profile', icon: Building2 },
            { num: 4, title: 'Bank Settlement', icon: Landmark },
            { num: 5, title: 'Agreements', icon: FileCheck2 }
          ].map((s) => {
            const Icon = s.icon;
            const isCompleted = currentStep > s.num;
            const isCurrent = currentStep === s.num;

            return (
              <div
                key={s.num}
                className={`flex flex-col items-center p-2 rounded-xl text-center transition-all cursor-pointer ${
                  isCurrent
                    ? 'bg-amber-50 border border-amber-300 shadow-sm'
                    : isCompleted
                    ? 'bg-slate-50 text-emerald-700'
                    : 'text-slate-400 opacity-60'
                }`}
                onClick={() => {
                  if (s.num < currentStep) setCurrentStep(s.num);
                }}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold mb-1 ${
                    isCurrent
                      ? 'bg-amber-500 text-slate-950 font-extrabold'
                      : isCompleted
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
                </div>
                <span
                  className={`text-[11px] font-semibold truncate max-w-full ${
                    isCurrent ? 'text-slate-900 font-bold' : isCompleted ? 'text-emerald-800' : 'text-slate-500'
                  }`}
                >
                  {s.title}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Wizard Step Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-8 space-y-6">
        {errors.form && (
          <div className="bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded-xl text-xs flex items-center space-x-2">
            <AlertCircle className="w-5 h-5 shrink-0 text-rose-600" />
            <span>{errors.form}</span>
          </div>
        )}

        {/* ========================================================= */}
        {/* STEP 1: PERSONAL INFORMATION */}
        {/* ========================================================= */}
        {currentStep === 1 && (
          <div className="space-y-6 animate-fade-in">
            <div className="border-b border-slate-100 pb-3">
              <h2 className="text-lg font-bold text-slate-900">Step 1: Personal & Contact Information</h2>
              <p className="text-xs text-slate-500">
                Please provide your full legal name as it appears on your Sri Lankan National Identity Card (NIC).
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Full Legal Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.personalInfo.fullName}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      personalInfo: { ...prev.personalInfo, fullName: e.target.value }
                    }))
                  }
                  placeholder="e.g., Kamal Bandara Perera"
                  className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
                {errors.fullName && <p className="text-rose-600 text-[11px] mt-1">{errors.fullName}</p>}
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Contact Person Name (if different)
                </label>
                <input
                  type="text"
                  value={formData.personalInfo.contactPersonName}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      personalInfo: { ...prev.personalInfo, contactPersonName: e.target.value }
                    }))
                  }
                  placeholder="e.g., Store Operations Manager"
                  className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Personal Email Address <span className="text-rose-500">*</span>
                </label>
                <input
                  type="email"
                  value={formData.personalInfo.email}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      personalInfo: { ...prev.personalInfo, email: e.target.value }
                    }))
                  }
                  placeholder="kamal.perera@example.lk"
                  className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
                {errors.personalEmail && (
                  <p className="text-rose-600 text-[11px] mt-1">{errors.personalEmail}</p>
                )}
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Primary Mobile Number <span className="text-rose-500">*</span>
                </label>
                <input
                  type="tel"
                  value={formData.personalInfo.primaryPhone}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      personalInfo: { ...prev.personalInfo, primaryPhone: e.target.value }
                    }))
                  }
                  placeholder="0771234567 or +94771234567"
                  className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
                {errors.primaryPhone && (
                  <p className="text-rose-600 text-[11px] mt-1">{errors.primaryPhone}</p>
                )}
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Alternative Mobile Number (Optional)
                </label>
                <input
                  type="tel"
                  value={formData.personalInfo.altPhone}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      personalInfo: { ...prev.personalInfo, altPhone: e.target.value }
                    }))
                  }
                  placeholder="0719876543"
                  className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Residential District <span className="text-rose-500">*</span>
                </label>
                <select
                  value={formData.personalInfo.residentialAddress.district}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      personalInfo: {
                        ...prev.personalInfo,
                        residentialAddress: {
                          ...prev.personalInfo.residentialAddress,
                          district: e.target.value
                        }
                      }
                    }))
                  }
                  className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                >
                  {SRI_LANKAN_DISTRICTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-700 mb-1">
                  Residential Street Address <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.personalInfo.residentialAddress.street}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      personalInfo: {
                        ...prev.personalInfo,
                        residentialAddress: {
                          ...prev.personalInfo.residentialAddress,
                          street: e.target.value
                        }
                      }
                    }))
                  }
                  placeholder="e.g., No. 45/2, Temple Road"
                  className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
                {errors.residentialStreet && (
                  <p className="text-rose-600 text-[11px] mt-1">{errors.residentialStreet}</p>
                )}
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Residential City <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.personalInfo.residentialAddress.city}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      personalInfo: {
                        ...prev.personalInfo,
                        residentialAddress: {
                          ...prev.personalInfo.residentialAddress,
                          city: e.target.value
                        }
                      }
                    }))
                  }
                  placeholder="e.g., Colombo 03"
                  className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
                {errors.residentialCity && (
                  <p className="text-rose-600 text-[11px] mt-1">{errors.residentialCity}</p>
                )}
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Postal Code</label>
                <input
                  type="text"
                  value={formData.personalInfo.residentialAddress.postalCode}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      personalInfo: {
                        ...prev.personalInfo,
                        residentialAddress: {
                          ...prev.personalInfo.residentialAddress,
                          postalCode: e.target.value
                        }
                      }
                    }))
                  }
                  placeholder="00300"
                  className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* STEP 2: IDENTITY VERIFICATION (KYC) */}
        {/* ========================================================= */}
        {currentStep === 2 && (
          <div className="space-y-6 animate-fade-in">
            <div className="border-b border-slate-100 pb-3">
              <h2 className="text-lg font-bold text-slate-900">Step 2: Identity Verification (KYC)</h2>
              <p className="text-xs text-slate-500">
                National Identity Card (NIC) verification is mandatory. Documents are stored in secure private storage and never exposed publicly.
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex items-start space-x-3 text-xs text-slate-600">
              <Lock className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-slate-900">Private Document Storage Guarantee: </span>
                Identity documents uploaded here are strictly restricted to authenticated Super Admin compliance audits and cannot be accessed by external web crawlers or public URLs.
              </div>
            </div>

            <div className="text-xs space-y-4">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  National Identity Card (NIC) Number <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.kycInfo.nicNumber}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      kycInfo: { ...prev.kycInfo, nicNumber: e.target.value.toUpperCase() }
                    }))
                  }
                  placeholder="e.g., 198812345678 or 881234567V"
                  className="w-full sm:w-1/2 border border-slate-300 rounded-xl px-3.5 py-2.5 font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
                {errors.nicNumber && <p className="text-rose-600 text-[11px] mt-1">{errors.nicNumber}</p>}
              </div>

              {/* Document Upload Boxes */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
                {/* NIC Front */}
                <div className="border border-slate-200 rounded-xl p-4 bg-slate-50/50 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800">NIC Front Side</span>
                    <span className="text-[10px] text-slate-500">JPG, PNG or PDF (&lt; 5MB)</span>
                  </div>

                  {formData.kycInfo.nicFrontDocument ? (
                    <div className="border border-emerald-200 bg-emerald-50/50 rounded-xl p-3 flex items-center justify-between">
                      <div className="flex items-center space-x-2 truncate">
                        <FileText className="w-5 h-5 text-emerald-600 shrink-0" />
                        <span className="text-xs font-medium text-emerald-900 truncate">
                          {formData.kycInfo.nicFrontDocument.originalName}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeDocument('nicFrontDocument')}
                        className="text-rose-500 hover:text-rose-700 p-1 rounded-lg"
                        title="Remove file"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <label className="border-2 border-dashed border-slate-300 hover:border-amber-400 bg-white rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer transition-all">
                      <UploadCloud className="w-8 h-8 text-slate-400 mb-2" />
                      <span className="font-semibold text-slate-700">Upload NIC Front Side</span>
                      <span className="text-[11px] text-slate-400 mt-1">Click to select file from device</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,application/pdf"
                        onChange={(e) => handleFileUpload(e, 'nicFrontDocument', 'NIC_FRONT')}
                        className="hidden"
                      />
                    </label>
                  )}
                  {uploadingDoc === 'nicFrontDocument' && (
                    <p className="text-amber-600 text-[11px] animate-pulse">Uploading securely...</p>
                  )}
                  {errors.nicFrontDocument && (
                    <p className="text-rose-600 text-[11px]">{errors.nicFrontDocument}</p>
                  )}
                </div>

                {/* NIC Back */}
                <div className="border border-slate-200 rounded-xl p-4 bg-slate-50/50 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800">NIC Back Side</span>
                    <span className="text-[10px] text-slate-500">JPG, PNG or PDF (&lt; 5MB)</span>
                  </div>

                  {formData.kycInfo.nicBackDocument ? (
                    <div className="border border-emerald-200 bg-emerald-50/50 rounded-xl p-3 flex items-center justify-between">
                      <div className="flex items-center space-x-2 truncate">
                        <FileText className="w-5 h-5 text-emerald-600 shrink-0" />
                        <span className="text-xs font-medium text-emerald-900 truncate">
                          {formData.kycInfo.nicBackDocument.originalName}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeDocument('nicBackDocument')}
                        className="text-rose-500 hover:text-rose-700 p-1 rounded-lg"
                        title="Remove file"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <label className="border-2 border-dashed border-slate-300 hover:border-amber-400 bg-white rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer transition-all">
                      <UploadCloud className="w-8 h-8 text-slate-400 mb-2" />
                      <span className="font-semibold text-slate-700">Upload NIC Back Side</span>
                      <span className="text-[11px] text-slate-400 mt-1">Click to select file from device</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,application/pdf"
                        onChange={(e) => handleFileUpload(e, 'nicBackDocument', 'NIC_BACK')}
                        className="hidden"
                      />
                    </label>
                  )}
                  {uploadingDoc === 'nicBackDocument' && (
                    <p className="text-amber-600 text-[11px] animate-pulse">Uploading securely...</p>
                  )}
                  {errors.nicBackDocument && (
                    <p className="text-rose-600 text-[11px]">{errors.nicBackDocument}</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* STEP 3: BUSINESS INFORMATION */}
        {/* ========================================================= */}
        {currentStep === 3 && (
          <div className="space-y-6 animate-fade-in">
            <div className="border-b border-slate-100 pb-3">
              <h2 className="text-lg font-bold text-slate-900">Step 3: Business & Trading Details</h2>
              <p className="text-xs text-slate-500">
                Individual sellers without a registered entity may register under their personal name.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Store / Trading Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.businessInfo.businessName}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      businessInfo: { ...prev.businessInfo, businessName: e.target.value }
                    }))
                  }
                  placeholder="e.g., Ceylon Heritage Crafts"
                  className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
                {errors.businessName && (
                  <p className="text-rose-600 text-[11px] mt-1">{errors.businessName}</p>
                )}
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Business Entity Type <span className="text-rose-500">*</span>
                </label>
                <select
                  value={formData.businessInfo.businessType}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      businessInfo: {
                        ...prev.businessInfo,
                        businessType: e.target.value,
                        isRegisteredBusiness: e.target.value !== 'INDIVIDUAL'
                      }
                    }))
                  }
                  className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                >
                  <option value="INDIVIDUAL">Individual Seller (Unregistered)</option>
                  <option value="SOLE_PROPRIETORSHIP">Sole Proprietorship</option>
                  <option value="PARTNERSHIP">Partnership</option>
                  <option value="PRIVATE_LIMITED">Private Limited Company (PVT LTD)</option>
                  <option value="OTHER">Other Form of Enterprise</option>
                </select>
              </div>

              {formData.businessInfo.businessType !== 'INDIVIDUAL' && (
                <>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Business Registration (BR) Number <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.businessInfo.businessRegistrationNumber}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          businessInfo: {
                            ...prev.businessInfo,
                            businessRegistrationNumber: e.target.value
                          }
                        }))
                      }
                      placeholder="e.g., PV-123456 or W-98765"
                      className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />
                    {errors.businessRegistrationNumber && (
                      <p className="text-rose-600 text-[11px] mt-1">
                        {errors.businessRegistrationNumber}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Upload BR Certificate (Optional/Recommended)
                    </label>
                    {formData.businessInfo.businessRegistrationDocument ? (
                      <div className="border border-emerald-200 bg-emerald-50 rounded-xl p-2.5 flex items-center justify-between">
                        <span className="text-xs text-emerald-900 truncate">
                          {formData.businessInfo.businessRegistrationDocument.originalName}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeDocument('businessRegistrationDocument')}
                          className="text-rose-500 p-1"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <label className="border border-dashed border-slate-300 hover:border-amber-400 bg-slate-50 rounded-xl p-2.5 flex items-center justify-center cursor-pointer text-slate-600">
                        <UploadCloud className="w-4 h-4 mr-2" />
                        <span>Select BR Document (PDF/JPG)</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,application/pdf"
                          onChange={(e) =>
                            handleFileUpload(e, 'businessRegistrationDocument', 'BUSINESS_REGISTRATION')
                          }
                          className="hidden"
                        />
                      </label>
                    )}
                  </div>
                </>
              )}

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Business Operational Phone <span className="text-rose-500">*</span>
                </label>
                <input
                  type="tel"
                  value={formData.businessInfo.businessPhone}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      businessInfo: { ...prev.businessInfo, businessPhone: e.target.value }
                    }))
                  }
                  placeholder="0112345678 or 0771234567"
                  className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
                {errors.businessPhone && (
                  <p className="text-rose-600 text-[11px] mt-1">{errors.businessPhone}</p>
                )}
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Business Operational Email <span className="text-rose-500">*</span>
                </label>
                <input
                  type="email"
                  value={formData.businessInfo.businessEmail}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      businessInfo: { ...prev.businessInfo, businessEmail: e.target.value }
                    }))
                  }
                  placeholder="contact@storename.lk"
                  className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
                {errors.businessEmail && (
                  <p className="text-rose-600 text-[11px] mt-1">{errors.businessEmail}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-700 mb-1">
                  Business / Store Address <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.businessInfo.businessAddress.street}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      businessInfo: {
                        ...prev.businessInfo,
                        businessAddress: {
                          ...prev.businessInfo.businessAddress,
                          street: e.target.value
                        }
                      }
                    }))
                  }
                  placeholder="Street and building number"
                  className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
                {errors.businessStreet && (
                  <p className="text-rose-600 text-[11px] mt-1">{errors.businessStreet}</p>
                )}
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Business City <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.businessInfo.businessAddress.city}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      businessInfo: {
                        ...prev.businessInfo,
                        businessAddress: {
                          ...prev.businessInfo.businessAddress,
                          city: e.target.value
                        }
                      }
                    }))
                  }
                  placeholder="e.g., Colombo"
                  className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Business District</label>
                <select
                  value={formData.businessInfo.businessAddress.district}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      businessInfo: {
                        ...prev.businessInfo,
                        businessAddress: {
                          ...prev.businessInfo.businessAddress,
                          district: e.target.value
                        }
                      }
                    }))
                  }
                  className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                >
                  {SRI_LANKAN_DISTRICTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-700 mb-1">
                  Intended Product Categories
                </label>
                <div className="flex flex-wrap gap-2 pt-1">
                  {PRODUCT_CATEGORIES.map((cat) => {
                    const isSelected = formData.businessInfo.intendedCategories?.includes(cat);
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => toggleCategory(cat)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                          isSelected
                            ? 'bg-amber-500 text-slate-950 border-amber-500 shadow-sm'
                            : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* STEP 4: BANK AND SETTLEMENT INFORMATION */}
        {/* ========================================================= */}
        {currentStep === 4 && (
          <div className="space-y-6 animate-fade-in">
            <div className="border-b border-slate-100 pb-3">
              <h2 className="text-lg font-bold text-slate-900">Step 4: Bank Account & Settlement Credentials</h2>
              <p className="text-xs text-slate-500">
                These credentials will be strictly utilized for weekly seller earnings payouts. Bank numbers are encrypted and masked.
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex items-start space-x-3 text-xs text-slate-600">
              <Landmark className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-slate-900">Weekly Payout Agreement: </span>
                Net seller earnings (Gross sales minus commission and refund dispute deductions) are automatically disbursed to this verified bank account on a recurring schedule upon Super Admin approval.
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Bank Name <span className="text-rose-500">*</span>
                </label>
                <select
                  value={formData.bankInfo.bankName}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      bankInfo: { ...prev.bankInfo, bankName: e.target.value }
                    }))
                  }
                  className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                >
                  {SRI_LANKAN_BANKS.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
                {errors.bankName && <p className="text-rose-600 text-[11px] mt-1">{errors.bankName}</p>}
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Branch Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.bankInfo.branchName}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      bankInfo: { ...prev.bankInfo, branchName: e.target.value }
                    }))
                  }
                  placeholder="e.g., Kollupitiya or Fort Main"
                  className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
                {errors.branchName && (
                  <p className="text-rose-600 text-[11px] mt-1">{errors.branchName}</p>
                )}
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Account Holder Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.bankInfo.accountHolderName}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      bankInfo: { ...prev.bankInfo, accountHolderName: e.target.value }
                    }))
                  }
                  placeholder="Exactly as written in bank passbook"
                  className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
                {errors.accountHolderName && (
                  <p className="text-rose-600 text-[11px] mt-1">{errors.accountHolderName}</p>
                )}
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Account Number <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.bankInfo.accountNumber}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      bankInfo: { ...prev.bankInfo, accountNumber: e.target.value }
                    }))
                  }
                  placeholder="e.g., 100088992244"
                  className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
                {errors.accountNumber && (
                  <p className="text-rose-600 text-[11px] mt-1">{errors.accountNumber}</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* STEP 5: ADDITIONAL DETAILS AND AGREEMENTS */}
        {/* ========================================================= */}
        {currentStep === 5 && (
          <div className="space-y-6 animate-fade-in">
            <div className="border-b border-slate-100 pb-3">
              <h2 className="text-lg font-bold text-slate-900">Step 5: Additional Details & Legal Consents</h2>
              <p className="text-xs text-slate-500">
                Review and accept mandatory platform operating policies before submitting for Super Admin verification.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Store Logo URL (Optional)
                </label>
                <input
                  type="url"
                  value={formData.additionalInfo.storeLogo}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      additionalInfo: { ...prev.additionalInfo, storeLogo: e.target.value }
                    }))
                  }
                  placeholder="https://example.com/logo.png"
                  className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Website / Portfolio Link (Optional)
                </label>
                <input
                  type="url"
                  value={formData.additionalInfo.socialLinks.website}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      additionalInfo: {
                        ...prev.additionalInfo,
                        socialLinks: {
                          ...prev.additionalInfo.socialLinks,
                          website: e.target.value
                        }
                      }
                    }))
                  }
                  placeholder="https://mystore.lk"
                  className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
            </div>

            {/* Mandatory Checkboxes */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-3.5 text-xs">
              <h3 className="font-bold text-slate-900 text-sm">Mandatory Merchant Declarations</h3>

              <label className="flex items-start space-x-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.agreements.agreedTerms}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      agreements: { ...prev.agreements, agreedTerms: e.target.checked }
                    }))
                  }
                  className="w-4 h-4 rounded border-slate-300 text-amber-500 focus:ring-amber-400 mt-0.5"
                />
                <span className="text-slate-700">
                  I agree to the <span className="font-semibold text-slate-900">Kade Ceylon Seller Terms & Conditions</span>, and acknowledge that my merchant account can only operate after Super Admin verification.
                </span>
              </label>
              {errors.agreedTerms && <p className="text-rose-600 text-[11px] pl-7">{errors.agreedTerms}</p>}

              <label className="flex items-start space-x-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.agreements.agreedCommissionPolicy}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      agreements: { ...prev.agreements, agreedCommissionPolicy: e.target.checked }
                    }))
                  }
                  className="w-4 h-4 rounded border-slate-300 text-amber-500 focus:ring-amber-400 mt-0.5"
                />
                <span className="text-slate-700">
                  I accept the <span className="font-semibold text-slate-900">Marketplace Commission Structure</span> (standard 10% – 12% deducted from completed customer orders).
                </span>
              </label>
              {errors.agreedCommissionPolicy && (
                <p className="text-rose-600 text-[11px] pl-7">{errors.agreedCommissionPolicy}</p>
              )}

              <label className="flex items-start space-x-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.agreements.agreedReturnPolicy}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      agreements: { ...prev.agreements, agreedReturnPolicy: e.target.checked }
                    }))
                  }
                  className="w-4 h-4 rounded border-slate-300 text-amber-500 focus:ring-amber-400 mt-0.5"
                />
                <span className="text-slate-700">
                  I agree to adhere to the <span className="font-semibold text-slate-900">Return and Customer Refund Policy</span>, acknowledging that returns on defective goods will deduct from store earnings.
                </span>
              </label>
              {errors.agreedReturnPolicy && (
                <p className="text-rose-600 text-[11px] pl-7">{errors.agreedReturnPolicy}</p>
              )}

              <label className="flex items-start space-x-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.agreements.agreedPayoutPolicy}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      agreements: { ...prev.agreements, agreedPayoutPolicy: e.target.checked }
                    }))
                  }
                  className="w-4 h-4 rounded border-slate-300 text-amber-500 focus:ring-amber-400 mt-0.5"
                />
                <span className="text-slate-700">
                  I agree to the <span className="font-semibold text-slate-900">Weekly Payout Settlement Policy</span> via direct bank transfer and accept dispute hold rules during active return investigations.
                </span>
              </label>
              {errors.agreedPayoutPolicy && (
                <p className="text-rose-600 text-[11px] pl-7">{errors.agreedPayoutPolicy}</p>
              )}

              <label className="flex items-start space-x-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.agreements.confirmedAccuracy}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      agreements: { ...prev.agreements, confirmedAccuracy: e.target.checked }
                    }))
                  }
                  className="w-4 h-4 rounded border-slate-300 text-amber-500 focus:ring-amber-400 mt-0.5"
                />
                <span className="text-slate-700">
                  I certify under penalty of account termination that all submitted personal details, NIC information, and bank credentials are authentic, current, and legally accurate.
                </span>
              </label>
              {errors.confirmedAccuracy && (
                <p className="text-rose-600 text-[11px] pl-7">{errors.confirmedAccuracy}</p>
              )}
            </div>
          </div>
        )}

        {/* Wizard Controls */}
        <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
          {currentStep > 1 ? (
            <button
              type="button"
              onClick={handleBack}
              className="flex items-center space-x-1.5 px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50 transition-all"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
          ) : (
            <div />
          )}

          {currentStep < 5 ? (
            <button
              type="button"
              onClick={handleNext}
              className="flex items-center space-x-1.5 px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold transition-all shadow-md"
            >
              <span>Continue to Next Step</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleSubmit}
              className="flex items-center space-x-2 px-7 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold transition-all shadow-md"
            >
              {isSubmitting ? (
                <span>Submitting Application...</span>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Submit for Super Admin Verification</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
