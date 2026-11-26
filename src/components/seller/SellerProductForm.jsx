import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import productService from '../../services/productService.js';
import categoryService from '../../services/categoryService.js';
import sellerPortalService from '../../services/sellerPortalService.js';
import {
  Package,
  PlusCircle,
  UploadCloud,
  Trash2,
  ArrowLeft,
  Save,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Info,
  Layers,
  Image as ImageIcon,
  DollarSign,
  Scale,
  Sparkles,
  Loader2
} from 'lucide-react';

const CATEGORY_ATTRIBUTES = {
  perfumes: [
    { key: 'brand', label: 'Fragrance Brand', placeholder: 'e.g. Ceylon Oud, Ajmal, Creed' },
    { key: 'fragranceType', label: 'Fragrance Type / Olfactory Family', placeholder: 'e.g. Woody Oriental, Citrus, Floral' },
    { key: 'volume', label: 'Volume (ml)', placeholder: 'e.g. 50ml, 100ml' },
    { key: 'concentration', label: 'Concentration', placeholder: 'e.g. Eau de Parfum, Extrait de Parfum' }
  ],
  watches: [
    { key: 'brand', label: 'Horology Brand', placeholder: 'e.g. Seiko, Tissot, Omega, Rolex' },
    { key: 'movement', label: 'Movement Mechanism', placeholder: 'e.g. Automatic, Manual Wind, Quartz' },
    { key: 'strapMaterial', label: 'Strap / Bracelet Material', placeholder: 'e.g. Stainless Steel, Alligator Leather, Silicone' },
    { key: 'displayType', label: 'Display Type', placeholder: 'e.g. Analog Chronograph, Open Heart, Digital' }
  ],
  shoes: [
    { key: 'brand', label: 'Footwear Brand', placeholder: 'e.g. DSI Premier, Nike, Handcrafted Ceylon' },
    { key: 'size', label: 'Available Sizes (EU/UK)', placeholder: 'e.g. 41, 42, 43, 44' },
    { key: 'colour', label: 'Primary Colour', placeholder: 'e.g. Tan Leather, Midnight Black' },
    { key: 'material', label: 'Upper & Sole Material', placeholder: 'e.g. Full Grain Buffalo Leather, Vibram Sole' }
  ],
  'action-figures': [
    { key: 'manufacturer', label: 'Manufacturer / Studio', placeholder: 'e.g. Bandai Spirits, Good Smile Company, Kotobukiya' },
    { key: 'character', label: 'Character & Anime Series', placeholder: 'e.g. Roronoa Zoro (One Piece), Gojo Satoru' },
    { key: 'scale', label: 'Scale / Dimensions', placeholder: 'e.g. 1/7 Scale, 1/4 Scale, Non-Scale Nendoroid' },
    { key: 'material', label: 'Sculpt Material', placeholder: 'e.g. PVC, ABS, Polyresin' }
  ]
};

export default function SellerProductForm() {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(isEditMode);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  // Form Fields
  const [formData, setFormData] = useState({
    title: '',
    shortDescription: '',
    description: '',
    category: '',
    subCategory: '',
    condition: 'BRAND_NEW',
    sellingPrice: '',
    discountPrice: '',
    stock: '10',
    sku: '',
    weightGrams: '500',
    dimensions: {
      length: '10',
      width: '10',
      height: '10'
    },
    images: [],
    attributes: {},
    rejectionReason: '',
    status: 'PENDING_APPROVAL'
  });

  // Load Categories & initial product data if edit mode
  useEffect(() => {
    let isMounted = true;
    async function initData() {
      try {
        const catRes = await categoryService.listCategories();
        const catList = Array.isArray(catRes) ? catRes : catRes?.categories || [];
        if (isMounted) setCategories(catList);

        if (isEditMode) {
          const product = await productService.getProductById(id);
          if (isMounted && product) {
            // Transform attributes array to key-value object
            const attrObj = {};
            if (Array.isArray(product.attributes)) {
              product.attributes.forEach((attr) => {
                if (attr.key) attrObj[attr.key] = attr.value;
                else if (attr.name) attrObj[attr.name] = attr.value;
              });
            }

            const imgList = (product.images || []).map((img) =>
              typeof img === 'string' ? img : img.url || ''
            ).filter(Boolean);

            setFormData({
              title: product.title || '',
              shortDescription: product.shortDescription || '',
              description: product.description || '',
              category: product.category?.slug || product.category?._id || product.category || '',
              subCategory: product.subCategory || '',
              condition: product.condition || 'BRAND_NEW',
              sellingPrice: product.sellingPrice ? String(product.sellingPrice) : '',
              discountPrice: product.discountPrice ? String(product.discountPrice) : '',
              stock: product.stock !== undefined ? String(product.stock) : '10',
              sku: product.sku || '',
              weightGrams: product.weightGrams ? String(product.weightGrams) : '500',
              dimensions: {
                length: String(product.dimensions?.length || '10'),
                width: String(product.dimensions?.width || '10'),
                height: String(product.dimensions?.height || '10')
              },
              images: imgList,
              attributes: attrObj,
              rejectionReason: product.rejectionReason || '',
              status: product.status || 'PENDING_APPROVAL'
            });
          }
        }
      } catch (err) {
        console.error('Failed to initialize product form data:', err);
        if (isMounted) setErrorMessage(err.message || 'Failed to load product details.');
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    initData();
    return () => {
      isMounted = false;
    };
  }, [id, isEditMode]);

  // Determine dynamic attribute schema based on selected category slug
  const currentCategorySlug =
    formData.category.toLowerCase().replace(/[^a-z0-9]+/g, '-') || '';
  const matchedAttrKey = Object.keys(CATEGORY_ATTRIBUTES).find((key) =>
    currentCategorySlug.includes(key)
  );
  const dynamicAttributes = matchedAttrKey ? CATEGORY_ATTRIBUTES[matchedAttrKey] : [];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleDimensionChange = (dimension, value) => {
    setFormData((prev) => ({
      ...prev,
      dimensions: {
        ...prev.dimensions,
        [dimension]: value
      }
    }));
  };

  const handleAttributeChange = (key, value) => {
    setFormData((prev) => ({
      ...prev,
      attributes: {
        ...prev.attributes,
        [key]: value
      }
    }));
  };

  const handleImageFileUpload = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploadingImage(true);
    setErrorMessage(null);
    try {
      const uploadRes = await sellerPortalService.uploadMultipleImages(files);
      const urls = uploadRes?.urls || (uploadRes?.files ? uploadRes.files.map((f) => f.url) : []);

      if (urls.length > 0) {
        setFormData((prev) => ({
          ...prev,
          images: [...prev.images, ...urls]
        }));
      } else if (uploadRes?.url) {
        setFormData((prev) => ({
          ...prev,
          images: [...prev.images, uploadRes.url]
        }));
      }
    } catch (err) {
      console.error('Failed to upload image:', err);
      setErrorMessage('Image upload failed. Please verify file size is under 5MB.');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleRemoveImage = (indexToRemove) => {
    setFormData((prev) => ({
      ...prev,
      images: prev.images.filter((_, idx) => idx !== indexToRemove)
    }));
  };

  const handleSubmit = async (targetStatus = 'PENDING_APPROVAL') => {
    setErrorMessage(null);
    setSuccessMessage(null);

    // Basic Validation
    if (!formData.title.trim()) {
      setErrorMessage('Product title is required.');
      return;
    }
    if (!formData.category) {
      setErrorMessage('Please select a product category.');
      return;
    }
    const priceNum = parseFloat(formData.sellingPrice);
    if (isNaN(priceNum) || priceNum <= 0) {
      setErrorMessage('Selling price must be a positive number.');
      return;
    }

    const payload = {
      title: formData.title.trim(),
      shortDescription: formData.shortDescription.trim(),
      description: formData.description.trim() || formData.shortDescription.trim(),
      category: formData.category,
      subCategory: formData.subCategory.trim() || undefined,
      condition: formData.condition,
      sellingPrice: priceNum,
      discountPrice: formData.discountPrice ? parseFloat(formData.discountPrice) : undefined,
      stock: parseInt(formData.stock, 10) || 0,
      sku: formData.sku.trim() || undefined,
      weightGrams: parseInt(formData.weightGrams, 10) || 500,
      dimensions: {
        length: parseFloat(formData.dimensions.length) || 10,
        width: parseFloat(formData.dimensions.width) || 10,
        height: parseFloat(formData.dimensions.height) || 10
      },
      images: formData.images.length > 0 ? formData.images.map((url) => ({ url })) : [
        { url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80' }
      ],
      attributes: Object.entries(formData.attributes)
        .filter(([_, val]) => Boolean(val))
        .map(([key, val]) => ({ key, name: key, value: String(val) })),
      status: targetStatus
    };

    setIsSubmitting(true);
    try {
      if (isEditMode) {
        await productService.updateProduct(id, payload);
        setSuccessMessage('Product updated successfully and submitted for moderation review!');
      } else {
        await productService.createProduct(payload);
        setSuccessMessage('New product listed successfully and submitted for moderation review!');
      }

      setTimeout(() => {
        navigate('/seller/products');
      }, 1200);
    } catch (err) {
      console.error('Failed to submit product:', err);
      setErrorMessage(err.message || 'Failed to save product. Please verify all inputs.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-3xl border border-[#EAE9F1] p-12 text-center space-y-4">
        <Loader2 className="w-8 h-8 text-[#6655C8] animate-spin mx-auto" />
        <p className="text-xs text-[#747287]">Loading product specifications...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Top Navigation Row */}
      <div className="flex items-center justify-between">
        <Link
          to="/seller/products"
          className="inline-flex items-center space-x-2 text-xs font-bold text-[#747287] hover:text-[#6655C8] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Product Catalogue</span>
        </Link>

        <span className="text-[11px] text-[#747287]">
          {isEditMode ? 'Edit Mode' : 'New Listing Wizard'}
        </span>
      </div>

      {/* Rejection notice banner if existing product was rejected */}
      {formData.rejectionReason && (
        <div className="p-4 rounded-3xl bg-rose-50 border border-rose-200 text-rose-900 text-xs space-y-1">
          <div className="flex items-center space-x-2 font-bold">
            <AlertCircle className="w-4 h-4 text-rose-600" />
            <span>Moderation Revision Required</span>
          </div>
          <p className="text-[11px] leading-relaxed">
            Kade Ceylon Super Admin moderation noted: &quot;{formData.rejectionReason}&quot;. Please update the listing details and resubmit for approval.
          </p>
        </div>
      )}

      {/* Messages */}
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

      {/* Main Form Box */}
      <div className="bg-white rounded-3xl border border-[#EAE9F1] p-6 sm:p-8 shadow-xs space-y-8">
        {/* Section 1: Core Details */}
        <div className="space-y-4">
          <div className="pb-3 border-b border-[#EAE9F1]">
            <h2 className="text-base font-extrabold text-[#25233A]">1. Basic Product Information</h2>
            <p className="text-[11px] text-[#747287]">Title, department category, and condition</p>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-[#25233A] mb-1">
                Product Title <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                placeholder="e.g. Vintage Ceylon Oud Oil 100ml / Seiko Prospex Diver"
                className="w-full px-4 py-2.5 text-xs bg-[#F8F8FC] border border-[#EAE9F1] rounded-2xl text-[#25233A] focus:outline-hidden focus:border-[#6655C8] focus:bg-white"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#25233A] mb-1">
                  Marketplace Category <span className="text-rose-500">*</span>
                </label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  className="w-full px-3.5 py-2.5 text-xs bg-[#F8F8FC] border border-[#EAE9F1] rounded-2xl text-[#25233A] focus:outline-hidden focus:border-[#6655C8] focus:bg-white"
                  required
                >
                  <option value="">Select Category</option>
                  {categories.map((cat) => (
                    <option key={cat._id} value={cat.slug || cat._id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#25233A] mb-1">
                  Product Condition
                </label>
                <select
                  name="condition"
                  value={formData.condition}
                  onChange={handleInputChange}
                  className="w-full px-3.5 py-2.5 text-xs bg-[#F8F8FC] border border-[#EAE9F1] rounded-2xl text-[#25233A] focus:outline-hidden focus:border-[#6655C8] focus:bg-white"
                >
                  <option value="BRAND_NEW">Brand New / Factory Sealed</option>
                  <option value="LIKE_NEW">Like New / Mint Condition</option>
                  <option value="REFURBISHED">Certified Refurbished</option>
                  <option value="VINTAGE_LUXURY">Vintage / Pre-Owned Luxury</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#25233A] mb-1">
                Short Summary
              </label>
              <input
                type="text"
                name="shortDescription"
                value={formData.shortDescription}
                onChange={handleInputChange}
                placeholder="Brief single-sentence hook shown on listing cards"
                className="w-full px-4 py-2.5 text-xs bg-[#F8F8FC] border border-[#EAE9F1] rounded-2xl text-[#25233A] focus:outline-hidden focus:border-[#6655C8] focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#25233A] mb-1">
                Full Description
              </label>
              <textarea
                name="description"
                rows={4}
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Detailed description of craftsmanship, authenticity, materials, and warranty..."
                className="w-full px-4 py-2.5 text-xs bg-[#F8F8FC] border border-[#EAE9F1] rounded-2xl text-[#25233A] focus:outline-hidden focus:border-[#6655C8] focus:bg-white"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Dynamic Category Attributes */}
        {dynamicAttributes.length > 0 && (
          <div className="space-y-4">
            <div className="pb-3 border-b border-[#EAE9F1] flex items-center justify-between">
              <div>
                <h2 className="text-base font-extrabold text-[#25233A]">
                  2. Category Specifications ({formData.category.toUpperCase()})
                </h2>
                <p className="text-[11px] text-[#747287]">
                  Specialized attributes required for this product class
                </p>
              </div>
              <Sparkles className="w-5 h-5 text-[#6655C8]" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {dynamicAttributes.map((attr) => (
                <div key={attr.key}>
                  <label className="block text-xs font-bold text-[#25233A] mb-1">
                    {attr.label}
                  </label>
                  <input
                    type="text"
                    value={formData.attributes[attr.key] || ''}
                    onChange={(e) => handleAttributeChange(attr.key, e.target.value)}
                    placeholder={attr.placeholder}
                    className="w-full px-4 py-2.5 text-xs bg-[#F8F8FC] border border-[#EAE9F1] rounded-2xl text-[#25233A] focus:outline-hidden focus:border-[#6655C8] focus:bg-white"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Section 3: Pricing, SKU & Stock */}
        <div className="space-y-4">
          <div className="pb-3 border-b border-[#EAE9F1]">
            <h2 className="text-base font-extrabold text-[#25233A]">
              3. Pricing, SKU &amp; Stock
            </h2>
            <p className="text-[11px] text-[#747287]">
              Product price in Sri Lankan Rupees (LKR) and inventory availability
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#25233A] mb-1">
                Selling Price (LKR) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                name="sellingPrice"
                min="1"
                step="0.01"
                value={formData.sellingPrice}
                onChange={handleInputChange}
                placeholder="e.g. 15000"
                className="w-full px-4 py-2.5 text-xs bg-[#F8F8FC] border border-[#EAE9F1] rounded-2xl text-[#25233A] focus:outline-hidden focus:border-[#6655C8] focus:bg-white font-bold"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#25233A] mb-1">
                Discounted Price (LKR, Optional)
              </label>
              <input
                type="number"
                name="discountPrice"
                min="0"
                step="0.01"
                value={formData.discountPrice}
                onChange={handleInputChange}
                placeholder="e.g. 12500"
                className="w-full px-4 py-2.5 text-xs bg-[#F8F8FC] border border-[#EAE9F1] rounded-2xl text-[#25233A] focus:outline-hidden focus:border-[#6655C8] focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#25233A] mb-1">
                Initial Stock Available
              </label>
              <input
                type="number"
                name="stock"
                min="0"
                value={formData.stock}
                onChange={handleInputChange}
                placeholder="e.g. 25"
                className="w-full px-4 py-2.5 text-xs bg-[#F8F8FC] border border-[#EAE9F1] rounded-2xl text-[#25233A] focus:outline-hidden focus:border-[#6655C8] focus:bg-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#25233A] mb-1">
                Merchant SKU (Stock Keeping Unit)
              </label>
              <input
                type="text"
                name="sku"
                value={formData.sku}
                onChange={handleInputChange}
                placeholder="e.g. KC-OUD-001 / SEIKO-SP-02"
                className="w-full px-4 py-2.5 text-xs bg-[#F8F8FC] border border-[#EAE9F1] rounded-2xl text-[#25233A] focus:outline-hidden focus:border-[#6655C8] focus:bg-white font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#25233A] mb-1">
                Weight in Grams (For Courier Calculation)
              </label>
              <input
                type="number"
                name="weightGrams"
                min="50"
                value={formData.weightGrams}
                onChange={handleInputChange}
                placeholder="e.g. 500"
                className="w-full px-4 py-2.5 text-xs bg-[#F8F8FC] border border-[#EAE9F1] rounded-2xl text-[#25233A] focus:outline-hidden focus:border-[#6655C8] focus:bg-white"
              />
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#F8F8FC] border border-[#EAE9F1] space-y-2">
            <span className="text-[11px] font-bold text-[#25233A] block">
              Package Dimensions (cm)
            </span>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <span className="text-[10px] text-[#747287]">Length</span>
                <input
                  type="number"
                  min="1"
                  value={formData.dimensions.length}
                  onChange={(e) => handleDimensionChange('length', e.target.value)}
                  className="w-full px-3 py-1.5 text-xs bg-white border border-[#EAE9F1] rounded-xl text-[#25233A]"
                />
              </div>
              <div>
                <span className="text-[10px] text-[#747287]">Width</span>
                <input
                  type="number"
                  min="1"
                  value={formData.dimensions.width}
                  onChange={(e) => handleDimensionChange('width', e.target.value)}
                  className="w-full px-3 py-1.5 text-xs bg-white border border-[#EAE9F1] rounded-xl text-[#25233A]"
                />
              </div>
              <div>
                <span className="text-[10px] text-[#747287]">Height</span>
                <input
                  type="number"
                  min="1"
                  value={formData.dimensions.height}
                  onChange={(e) => handleDimensionChange('height', e.target.value)}
                  className="w-full px-3 py-1.5 text-xs bg-white border border-[#EAE9F1] rounded-xl text-[#25233A]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Section 4: Product Image Gallery */}
        <div className="space-y-4">
          <div className="pb-3 border-b border-[#EAE9F1]">
            <h2 className="text-base font-extrabold text-[#25233A]">
              4. Product Images &amp; Gallery
            </h2>
            <p className="text-[11px] text-[#747287]">
              Upload high-resolution photography. The first image will be used as the primary showcase.
            </p>
          </div>

          {/* Upload Drop Area */}
          <div className="border-2 border-dashed border-[#DCD6F5] rounded-3xl p-6 text-center space-y-3 bg-[#F8F8FC]/50 hover:bg-[#F3F0FF]/30 transition-all">
            <UploadCloud className="w-8 h-8 text-[#6655C8] mx-auto" />
            <div className="space-y-1">
              <span className="text-xs font-bold text-[#25233A] block">
                Upload image files (PNG, JPG, WEBP up to 5MB)
              </span>
              <span className="text-[11px] text-[#747287] block">
                Select one or more images from your local device
              </span>
            </div>

            <label className="inline-flex items-center space-x-2 px-4 py-2 rounded-xl bg-[#6655C8] text-white text-xs font-bold hover:bg-[#5846B7] cursor-pointer shadow-xs transition-all">
              <UploadCloud className="w-4 h-4" />
              <span>{uploadingImage ? 'Uploading Photos...' : 'Choose Files'}</span>
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleImageFileUpload}
                disabled={uploadingImage}
                className="hidden"
              />
            </label>
          </div>

          {/* Preview Gallery Grid */}
          {formData.images.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              {formData.images.map((imgUrl, idx) => (
                <div
                  key={idx}
                  className="relative group rounded-2xl overflow-hidden border border-[#EAE9F1] bg-white aspect-square shadow-xs"
                >
                  <img
                    src={imgUrl}
                    alt={`Preview ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                  {idx === 0 && (
                    <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-[9px] font-bold bg-[#6655C8] text-white shadow-xs">
                      Primary
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(idx)}
                    className="absolute top-2 right-2 p-1.5 rounded-full bg-rose-600 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                    title="Remove Image"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="pt-6 border-t border-[#EAE9F1] flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-2 text-[11px] text-[#747287]">
            <Info className="w-4 h-4 text-[#6655C8] shrink-0" />
            <span>
              All listings require Super Admin moderation approval before going live.
            </span>
          </div>

          <div className="flex items-center space-x-3 w-full sm:w-auto">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => handleSubmit('DRAFT')}
              className="flex-1 sm:flex-initial px-4 py-2.5 rounded-2xl border border-[#EAE9F1] text-xs font-bold text-[#25233A] hover:bg-[#F8F8FC] disabled:opacity-50"
            >
              Save as Draft
            </button>

            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => handleSubmit('PENDING_APPROVAL')}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center space-x-2 px-6 py-2.5 rounded-2xl bg-[#6655C8] text-white text-xs font-bold hover:bg-[#5846B7] shadow-xs disabled:opacity-50 transition-all"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Submitting...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Submit for Moderation</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
