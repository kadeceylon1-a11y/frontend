import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import sellerPortalService from '../../services/sellerPortalService.js';
import {
  Store,
  UploadCloud,
  Save,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  ShieldCheck,
  FileText,
  MapPin,
  Share2,
  Image as ImageIcon,
  Loader2,
  Info
} from 'lucide-react';

export default function SellerStoreSettingsView() {
  const [profile, setProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  const [formData, setFormData] = useState({
    storeName: '',
    description: '',
    logo: '',
    bannerImage: '',
    businessAddress: {
      street: '',
      city: '',
      district: '',
      postalCode: ''
    },
    storePolicies: {
      shippingPolicy: 'Direct courier dispatch within 1-2 business days across Sri Lanka.',
      returnPolicy: '7-day inspection return policy via Kade Ceylon Colombo hub.',
      warrantyPolicy: 'Authenticity guaranteed on all verified artisanal & horology listings.'
    },
    socialLinks: {
      facebook: '',
      instagram: '',
      whatsapp: ''
    }
  });

  useEffect(() => {
    let isMounted = true;
    async function loadStoreProfile() {
      setIsLoading(true);
      setErrorMessage(null);
      try {
        const data = await sellerPortalService.getMyProfile();
        if (isMounted && data) {
          setProfile(data);
          setFormData({
            storeName: data.storeName || '',
            description: data.description || '',
            logo: data.logo || '',
            bannerImage: data.bannerImage || '',
            businessAddress: {
              street: data.businessAddress?.street || '',
              city: data.businessAddress?.city || '',
              district: data.businessAddress?.district || '',
              postalCode: data.businessAddress?.postalCode || ''
            },
            storePolicies: {
              shippingPolicy:
                data.storePolicies?.shippingPolicy ||
                'Direct courier dispatch within 1-2 business days across Sri Lanka.',
              returnPolicy:
                data.storePolicies?.returnPolicy ||
                '7-day inspection return policy via Kade Ceylon Colombo hub.',
              warrantyPolicy:
                data.storePolicies?.warrantyPolicy ||
                'Authenticity guaranteed on all verified artisanal & horology listings.'
            },
            socialLinks: {
              facebook: data.socialLinks?.facebook || '',
              instagram: data.socialLinks?.instagram || '',
              whatsapp: data.socialLinks?.whatsapp || ''
            }
          });
        }
      } catch (err) {
        console.error('Failed to load store settings:', err);
        if (isMounted) setErrorMessage(err.message || 'Failed to load profile.');
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadStoreProfile();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handlePolicyChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      storePolicies: { ...prev.storePolicies, [field]: value }
    }));
  };

  const handleSocialChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      socialLinks: { ...prev.socialLinks, [field]: value }
    }));
  };

  const handleFileUpload = async (file, type) => {
    if (!file) return;
    const isLogo = type === 'logo';
    if (isLogo) setUploadingLogo(true);
    else setUploadingBanner(true);

    try {
      const res = await sellerPortalService.uploadImage(file);
      const url = res?.url || (res?.file && res.file.url) || '';
      if (url) {
        setFormData((prev) => ({ ...prev, [isLogo ? 'logo' : 'bannerImage']: url }));
        setSuccessMessage(`${isLogo ? 'Logo' : 'Banner'} uploaded successfully.`);
      }
    } catch (err) {
      console.error('Failed to upload image:', err);
      setErrorMessage('Failed to upload image. Please verify file is under 5MB.');
    } finally {
      if (isLogo) setUploadingLogo(false);
      else setUploadingBanner(false);
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      await sellerPortalService.updateMyProfile({
        description: formData.description,
        logo: formData.logo,
        bannerImage: formData.bannerImage,
        storePolicies: formData.storePolicies,
        socialLinks: formData.socialLinks
      });

      setSuccessMessage('Storefront settings & policies updated successfully!');
    } catch (err) {
      console.error('Failed to update store settings:', err);
      setErrorMessage(err.message || 'Failed to update store settings.');
    } finally {
      setIsSaving(false);
    }
  };

  const storeSlug =
    profile?.slug ||
    formData.storeName?.toLowerCase().replace(/[^a-z0-9]+/g, '-') ||
    'store';

  if (isLoading) {
    return (
      <div className="bg-white rounded-3xl border border-[#EAE9F1] p-12 text-center space-y-4">
        <Loader2 className="w-8 h-8 text-[#6655C8] animate-spin mx-auto" />
        <p className="text-xs text-[#747287]">Loading store configuration...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="bg-white rounded-3xl border border-[#EAE9F1] p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-[#25233A] tracking-tight">
            Storefront Settings &amp; Branding
          </h1>
          <p className="text-xs text-[#747287] mt-1">
            Customize your public store page, shipping policies, and customer presentation.
          </p>
        </div>

        <Link
          to={`/store/${storeSlug}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center space-x-2 px-4 py-2 rounded-xl bg-[#F3F0FF] text-[#6655C8] border border-[#DCD6F5] text-xs font-bold hover:bg-[#DCD6F5]/50 transition-all self-start sm:self-auto"
        >
          <span>Preview Live Store</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Notifications */}
      {errorMessage && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}
      {successMessage && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center space-x-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Form Card */}
      <form onSubmit={handleSaveSettings} className="bg-white rounded-3xl border border-[#EAE9F1] p-6 sm:p-8 shadow-xs space-y-8">
        {/* Section 1: Store Brand Identity */}
        <div className="space-y-4">
          <div className="pb-3 border-b border-[#EAE9F1]">
            <h2 className="text-base font-extrabold text-[#25233A]">1. Store Identity &amp; Bio</h2>
            <p className="text-[11px] text-[#747287]">Name and public merchant description</p>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-[#25233A] mb-1">
                Store Name (Verified Legal Business Name)
              </label>
              <input
                type="text"
                disabled
                value={formData.storeName}
                className="w-full px-4 py-2.5 text-xs bg-[#F8F8FC] border border-[#EAE9F1] rounded-2xl text-[#747287] cursor-not-allowed font-bold"
              />
              <span className="text-[10px] text-[#747287] mt-1 block">
                To rename an approved store, submit an official request to Super Admin compliance.
              </span>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#25233A] mb-1">
                Public Store Bio / Story
              </label>
              <textarea
                rows={3}
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                placeholder="Tell customers about your store, legacy, sourcing authenticity, and craft..."
                className="w-full px-4 py-2.5 text-xs bg-[#F8F8FC] border border-[#EAE9F1] rounded-2xl text-[#25233A] focus:outline-hidden focus:border-[#6655C8] focus:bg-white"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Logo and Banner Upload */}
        <div className="space-y-4">
          <div className="pb-3 border-b border-[#EAE9F1]">
            <h2 className="text-base font-extrabold text-[#25233A]">2. Visual Branding Assets</h2>
            <p className="text-[11px] text-[#747287]">Store badge logo and banner imagery</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {/* Logo */}
            <div className="space-y-3">
              <span className="text-xs font-bold text-[#25233A] block">Store Logo (1:1 Ratio)</span>
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 rounded-2xl border border-[#EAE9F1] bg-[#F8F8FC] flex items-center justify-center overflow-hidden shrink-0">
                  {formData.logo ? (
                    <img src={formData.logo} alt="Logo" className="w-full h-full object-cover" />
                  ) : (
                    <Store className="w-7 h-7 text-[#747287]" />
                  )}
                </div>

                <label className="px-3.5 py-2 rounded-xl bg-[#F3F0FF] text-[#6655C8] text-xs font-bold hover:bg-[#DCD6F5]/50 cursor-pointer transition-all">
                  <span>{uploadingLogo ? 'Uploading...' : 'Upload Logo'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileUpload(e.target.files?.[0], 'logo')}
                    disabled={uploadingLogo}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {/* Banner */}
            <div className="space-y-3">
              <span className="text-xs font-bold text-[#25233A] block">Cover Banner (Wide)</span>
              <div className="h-16 w-full rounded-2xl border border-[#EAE9F1] bg-[#F8F8FC] flex items-center justify-center overflow-hidden">
                {formData.bannerImage ? (
                  <img src={formData.bannerImage} alt="Banner" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-[11px] text-[#747287]">No banner uploaded</span>
                )}
              </div>

              <label className="inline-block px-3.5 py-2 rounded-xl bg-[#F3F0FF] text-[#6655C8] text-xs font-bold hover:bg-[#DCD6F5]/50 cursor-pointer transition-all">
                <span>{uploadingBanner ? 'Uploading...' : 'Upload Banner'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileUpload(e.target.files?.[0], 'banner')}
                  disabled={uploadingBanner}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        </div>

        {/* Section 3: Store Policies */}
        <div className="space-y-4">
          <div className="pb-3 border-b border-[#EAE9F1]">
            <h2 className="text-base font-extrabold text-[#25233A]">3. Merchant Store Policies</h2>
            <p className="text-[11px] text-[#747287]">
              Customer expectations for dispatch timelines, return procedures, and warranties
            </p>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-[#25233A] mb-1">
                Dispatch &amp; Shipping Policy
              </label>
              <input
                type="text"
                value={formData.storePolicies.shippingPolicy}
                onChange={(e) => handlePolicyChange('shippingPolicy', e.target.value)}
                className="w-full px-4 py-2.5 text-xs bg-[#F8F8FC] border border-[#EAE9F1] rounded-2xl text-[#25233A]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#25233A] mb-1">
                Returns Policy (Governed by Kade Ceylon 7-Day Hub Inspection)
              </label>
              <input
                type="text"
                value={formData.storePolicies.returnPolicy}
                onChange={(e) => handlePolicyChange('returnPolicy', e.target.value)}
                className="w-full px-4 py-2.5 text-xs bg-[#F8F8FC] border border-[#EAE9F1] rounded-2xl text-[#25233A]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#25233A] mb-1">
                Warranty &amp; Authenticity Guarantee
              </label>
              <input
                type="text"
                value={formData.storePolicies.warrantyPolicy}
                onChange={(e) => handlePolicyChange('warrantyPolicy', e.target.value)}
                className="w-full px-4 py-2.5 text-xs bg-[#F8F8FC] border border-[#EAE9F1] rounded-2xl text-[#25233A]"
              />
            </div>
          </div>
        </div>

        {/* Section 4: Social Links */}
        <div className="space-y-4">
          <div className="pb-3 border-b border-[#EAE9F1]">
            <h2 className="text-base font-extrabold text-[#25233A]">4. Customer Contact &amp; Socials</h2>
            <p className="text-[11px] text-[#747287]">Links displayed on your public storefront</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#25233A] mb-1">Facebook Page</label>
              <input
                type="url"
                placeholder="https://facebook.com/..."
                value={formData.socialLinks.facebook}
                onChange={(e) => handleSocialChange('facebook', e.target.value)}
                className="w-full px-3.5 py-2 text-xs bg-[#F8F8FC] border border-[#EAE9F1] rounded-2xl text-[#25233A]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#25233A] mb-1">Instagram</label>
              <input
                type="text"
                placeholder="@handle or URL"
                value={formData.socialLinks.instagram}
                onChange={(e) => handleSocialChange('instagram', e.target.value)}
                className="w-full px-3.5 py-2 text-xs bg-[#F8F8FC] border border-[#EAE9F1] rounded-2xl text-[#25233A]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#25233A] mb-1">WhatsApp Hotline</label>
              <input
                type="text"
                placeholder="+94 77 123 4567"
                value={formData.socialLinks.whatsapp}
                onChange={(e) => handleSocialChange('whatsapp', e.target.value)}
                className="w-full px-3.5 py-2 text-xs bg-[#F8F8FC] border border-[#EAE9F1] rounded-2xl text-[#25233A]"
              />
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="pt-4 border-t border-[#EAE9F1] flex justify-end">
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex items-center space-x-2 px-6 py-2.5 rounded-2xl bg-[#6655C8] text-white text-xs font-bold hover:bg-[#5846B7] shadow-xs disabled:opacity-50 transition-all"
          >
            {isSaving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Saving Settings...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Save Storefront Settings</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
