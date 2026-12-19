import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import sellerPortalService from '../../services/sellerPortalService.js';
import { resolveMediaUrl } from '../../utils/marketplaceAssets.js';
import { getPublicMarketplaceUrl, isMerchantSubdomain } from '../../utils/portalHost.js';
import {
  Store,
  Save,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Loader2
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
    storeDescription: '',
    storeLogo: '',
    storeBanner: '',
    businessPhone: '',
    businessEmail: '',
    businessAddress: {
      street: '',
      city: '',
      district: '',
      province: '',
      postalCode: '',
      country: 'Sri Lanka'
    },
    storePolicies: {
      shippingPolicy: '',
      returnPolicy: '',
      warrantyPolicy: ''
    },
    socialLinks: {
      facebook: '',
      instagram: '',
      whatsapp: ''
    }
  });

  const populateFormFromProfile = (data) => {
    const appSocials = data.application?.additionalInfo?.socialLinks || {};
    setFormData({
      storeName: data.storeName || '',
      storeDescription: data.storeDescription || '',
      storeLogo: data.storeLogo || '',
      storeBanner: data.storeBanner || '',
      businessPhone: data.businessPhone || '',
      businessEmail: data.businessEmail || '',
      businessAddress: {
        street: data.businessAddress?.street || '',
        city: data.businessAddress?.city || '',
        district: data.businessAddress?.district || '',
        province: data.businessAddress?.province || '',
        postalCode: data.businessAddress?.postalCode || '',
        country: data.businessAddress?.country || 'Sri Lanka'
      },
      storePolicies: {
        shippingPolicy: data.storePolicies?.shippingPolicy || '',
        returnPolicy: data.storePolicies?.returnPolicy || '',
        warrantyPolicy: data.storePolicies?.warrantyPolicy || ''
      },
      socialLinks: {
        facebook: data.socialLinks?.facebook || appSocials.facebook || '',
        instagram: data.socialLinks?.instagram || appSocials.instagram || '',
        whatsapp: data.socialLinks?.whatsapp || ''
      }
    });
  };

  useEffect(() => {
    let isMounted = true;
    async function loadStoreProfile() {
      setIsLoading(true);
      setErrorMessage(null);
      try {
        const data = await sellerPortalService.getMyProfile();
        if (isMounted && data) {
          setProfile(data);
          populateFormFromProfile(data);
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

  const handleAddressChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      businessAddress: { ...prev.businessAddress, [field]: value }
    }));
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
    setErrorMessage(null);

    try {
      const res = await sellerPortalService.uploadImage(file);
      const url = res?.url || (res?.file && res.file.url) || '';
      if (url) {
        setFormData((prev) => ({ ...prev, [isLogo ? 'storeLogo' : 'storeBanner']: url }));
        setSuccessMessage(`${isLogo ? 'Logo' : 'Banner'} uploaded. Click "Save Storefront Settings" to publish.`);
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
      const payload = {
        storeDescription: formData.storeDescription.trim(),
        storeLogo: formData.storeLogo.trim(),
        storeBanner: formData.storeBanner.trim(),
        storePolicies: {
          shippingPolicy: formData.storePolicies.shippingPolicy.trim(),
          returnPolicy: formData.storePolicies.returnPolicy.trim(),
          warrantyPolicy: formData.storePolicies.warrantyPolicy.trim()
        },
        socialLinks: {
          facebook: formData.socialLinks.facebook.trim(),
          instagram: formData.socialLinks.instagram.trim(),
          whatsapp: formData.socialLinks.whatsapp.trim()
        }
      };

      if (formData.businessPhone.trim()) {
        payload.businessPhone = formData.businessPhone.trim();
      }
      if (formData.businessEmail.trim()) {
        payload.businessEmail = formData.businessEmail.trim();
      }
      if (
        formData.businessAddress.street.trim() &&
        formData.businessAddress.city.trim() &&
        formData.businessAddress.district.trim()
      ) {
        payload.businessAddress = {
          street: formData.businessAddress.street.trim(),
          city: formData.businessAddress.city.trim(),
          district: formData.businessAddress.district.trim(),
          province: formData.businessAddress.province.trim(),
          postalCode: formData.businessAddress.postalCode.trim(),
          country: formData.businessAddress.country.trim() || 'Sri Lanka'
        };
      }

      const updated = await sellerPortalService.updateMyProfile(payload);
      if (updated) {
        setProfile(updated);
        populateFormFromProfile(updated);
      }

      setSuccessMessage('Storefront settings & policies updated successfully!');
    } catch (err) {
      console.error('Failed to update store settings:', err);
      setErrorMessage(err.message || 'Failed to update store settings.');
    } finally {
      setIsSaving(false);
    }
  };

  const storeSlug =
    profile?.storeSlug ||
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
            Customize your public store page, contact details, shipping policies, and customer presentation.
          </p>
        </div>

        {isMerchantSubdomain() ? (
          <a
            href={getPublicMarketplaceUrl(`/store/${storeSlug}`)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center space-x-2 px-4 py-2 rounded-xl bg-[#F3F0FF] text-[#6655C8] border border-[#DCD6F5] text-xs font-bold hover:bg-[#DCD6F5]/50 transition-all self-start sm:self-auto"
          >
            <span>Preview Live Store</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        ) : (
          <Link
            to={`/store/${storeSlug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center space-x-2 px-4 py-2 rounded-xl bg-[#F3F0FF] text-[#6655C8] border border-[#DCD6F5] text-xs font-bold hover:bg-[#DCD6F5]/50 transition-all self-start sm:self-auto"
          >
            <span>Preview Live Store</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        )}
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
                value={formData.storeDescription}
                onChange={(e) => handleInputChange('storeDescription', e.target.value)}
                placeholder="Tell customers about your store, product authenticity, sourcing, and craft..."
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
                  {formData.storeLogo ? (
                    <img src={resolveMediaUrl(formData.storeLogo)} alt="Logo" className="w-full h-full object-cover" />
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
                {formData.storeBanner ? (
                  <img src={resolveMediaUrl(formData.storeBanner)} alt="Banner" className="w-full h-full object-cover" />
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

        {/* Section 3: Business Contact & Dispatch Address */}
        <div className="space-y-4">
          <div className="pb-3 border-b border-[#EAE9F1]">
            <h2 className="text-base font-extrabold text-[#25233A]">3. Business Contact &amp; Dispatch Address</h2>
            <p className="text-[11px] text-[#747287]">Official store contact details and courier pickup location</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#25233A] mb-1">Business Phone</label>
              <input
                type="text"
                placeholder="e.g. 0771234567"
                value={formData.businessPhone}
                onChange={(e) => handleInputChange('businessPhone', e.target.value)}
                className="w-full px-4 py-2.5 text-xs bg-[#F8F8FC] border border-[#EAE9F1] rounded-2xl text-[#25233A] focus:outline-hidden focus:border-[#6655C8] focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#25233A] mb-1">Business Email</label>
              <input
                type="email"
                placeholder="e.g. store@example.com"
                value={formData.businessEmail}
                onChange={(e) => handleInputChange('businessEmail', e.target.value)}
                className="w-full px-4 py-2.5 text-xs bg-[#F8F8FC] border border-[#EAE9F1] rounded-2xl text-[#25233A] focus:outline-hidden focus:border-[#6655C8] focus:bg-white"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-[#25233A] mb-1">Street Address</label>
              <input
                type="text"
                placeholder="Building, street name, locality"
                value={formData.businessAddress.street}
                onChange={(e) => handleAddressChange('street', e.target.value)}
                className="w-full px-4 py-2.5 text-xs bg-[#F8F8FC] border border-[#EAE9F1] rounded-2xl text-[#25233A] focus:outline-hidden focus:border-[#6655C8] focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#25233A] mb-1">City</label>
              <input
                type="text"
                placeholder="e.g. Colombo"
                value={formData.businessAddress.city}
                onChange={(e) => handleAddressChange('city', e.target.value)}
                className="w-full px-4 py-2.5 text-xs bg-[#F8F8FC] border border-[#EAE9F1] rounded-2xl text-[#25233A] focus:outline-hidden focus:border-[#6655C8] focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#25233A] mb-1">District</label>
              <input
                type="text"
                placeholder="e.g. Colombo"
                value={formData.businessAddress.district}
                onChange={(e) => handleAddressChange('district', e.target.value)}
                className="w-full px-4 py-2.5 text-xs bg-[#F8F8FC] border border-[#EAE9F1] rounded-2xl text-[#25233A] focus:outline-hidden focus:border-[#6655C8] focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#25233A] mb-1">Province</label>
              <input
                type="text"
                placeholder="e.g. Western"
                value={formData.businessAddress.province}
                onChange={(e) => handleAddressChange('province', e.target.value)}
                className="w-full px-4 py-2.5 text-xs bg-[#F8F8FC] border border-[#EAE9F1] rounded-2xl text-[#25233A] focus:outline-hidden focus:border-[#6655C8] focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#25233A] mb-1">Postal Code</label>
              <input
                type="text"
                placeholder="e.g. 00300"
                value={formData.businessAddress.postalCode}
                onChange={(e) => handleAddressChange('postalCode', e.target.value)}
                className="w-full px-4 py-2.5 text-xs bg-[#F8F8FC] border border-[#EAE9F1] rounded-2xl text-[#25233A] focus:outline-hidden focus:border-[#6655C8] focus:bg-white"
              />
            </div>
          </div>
        </div>

        {/* Section 4: Store Policies */}
        <div className="space-y-4">
          <div className="pb-3 border-b border-[#EAE9F1]">
            <h2 className="text-base font-extrabold text-[#25233A]">4. Merchant Store Policies</h2>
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
                placeholder="e.g. Direct courier dispatch within 1-2 business days across Sri Lanka."
                value={formData.storePolicies.shippingPolicy}
                onChange={(e) => handlePolicyChange('shippingPolicy', e.target.value)}
                className="w-full px-4 py-2.5 text-xs bg-[#F8F8FC] border border-[#EAE9F1] rounded-2xl text-[#25233A] focus:outline-hidden focus:border-[#6655C8] focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#25233A] mb-1">
                Returns Policy (Governed by Kade Ceylon 7-Day Hub Inspection)
              </label>
              <input
                type="text"
                placeholder="e.g. 7-day inspection return policy via Kade Ceylon Colombo hub."
                value={formData.storePolicies.returnPolicy}
                onChange={(e) => handlePolicyChange('returnPolicy', e.target.value)}
                className="w-full px-4 py-2.5 text-xs bg-[#F8F8FC] border border-[#EAE9F1] rounded-2xl text-[#25233A] focus:outline-hidden focus:border-[#6655C8] focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#25233A] mb-1">
                Warranty &amp; Authenticity Guarantee
              </label>
              <input
                type="text"
                placeholder="e.g. 100% authentic products with manufacturer warranty where applicable."
                value={formData.storePolicies.warrantyPolicy}
                onChange={(e) => handlePolicyChange('warrantyPolicy', e.target.value)}
                className="w-full px-4 py-2.5 text-xs bg-[#F8F8FC] border border-[#EAE9F1] rounded-2xl text-[#25233A] focus:outline-hidden focus:border-[#6655C8] focus:bg-white"
              />
            </div>
          </div>
        </div>

        {/* Section 5: Social Links */}
        <div className="space-y-4">
          <div className="pb-3 border-b border-[#EAE9F1]">
            <h2 className="text-base font-extrabold text-[#25233A]">5. Customer Contact &amp; Socials</h2>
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
                className="w-full px-3.5 py-2 text-xs bg-[#F8F8FC] border border-[#EAE9F1] rounded-2xl text-[#25233A] focus:outline-hidden focus:border-[#6655C8] focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#25233A] mb-1">Instagram</label>
              <input
                type="text"
                placeholder="@handle or URL"
                value={formData.socialLinks.instagram}
                onChange={(e) => handleSocialChange('instagram', e.target.value)}
                className="w-full px-3.5 py-2 text-xs bg-[#F8F8FC] border border-[#EAE9F1] rounded-2xl text-[#25233A] focus:outline-hidden focus:border-[#6655C8] focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#25233A] mb-1">WhatsApp Hotline</label>
              <input
                type="text"
                placeholder="+94 77 123 4567"
                value={formData.socialLinks.whatsapp}
                onChange={(e) => handleSocialChange('whatsapp', e.target.value)}
                className="w-full px-3.5 py-2 text-xs bg-[#F8F8FC] border border-[#EAE9F1] rounded-2xl text-[#25233A] focus:outline-hidden focus:border-[#6655C8] focus:bg-white"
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
