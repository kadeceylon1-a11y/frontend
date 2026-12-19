import { useState, useEffect, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import apiClient from '../../services/apiClient.js';
import productService from '../../services/productService.js';
import ProductCard from '../product/ProductCard.jsx';
import useDocumentTitle from '../../utils/useDocumentTitle.js';
import { formatDate } from '../../utils/formatters.js';
import { HERO_LOCAL_IMAGES, PRODUCT_FALLBACK_IMAGE, resolveMediaUrl } from '../../utils/marketplaceAssets.js';
import {
  Store,
  ShieldCheck,
  MapPin,
  Star,
  Package,
  Calendar,
  ArrowRight,
  AlertCircle,
  Loader2,
  Search
} from 'lucide-react';

export default function SellerStorefrontPage() {
  const { slug } = useParams();
  const [store, setStore] = useState(null);
  const [products, setProducts] = useState([]);
  const [storeSearch, setStoreSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const title = store?.storeName ? `${store.storeName} • Verified Merchant` : 'Seller Storefront';
  useDocumentTitle(
    title,
    store?.storeDescription || 'Explore authentic products from this verified Sri Lankan merchant.'
  );

  useEffect(() => {
    let isMounted = true;
    async function loadStorefront() {
      setIsLoading(true);
      setError(null);
      try {
        const [storeRes, productsRes] = await Promise.all([
          apiClient.get(`/sellers/store/${encodeURIComponent(slug)}`),
          productService.listProducts({ seller: slug, limit: 50 })
        ]);

        if (isMounted) {
          const storeData = storeRes?.store || storeRes?.data?.store || storeRes;
          const productList = Array.isArray(productsRes)
            ? productsRes
            : productsRes?.products || [];

          setStore(storeData);
          setProducts(productList);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Storefront not found or currently inactive.');
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadStorefront();
    return () => {
      isMounted = false;
    };
  }, [slug]);

  const filteredProducts = useMemo(() => {
    if (!storeSearch.trim()) return products;
    const q = storeSearch.trim().toLowerCase();
    return products.filter(
      (p) =>
        p.name?.toLowerCase().includes(q) ||
        p.category?.name?.toLowerCase().includes(q) ||
        p.sku?.toLowerCase().includes(q)
    );
  }, [products, storeSearch]);

  if (isLoading) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center space-y-3">
        <Loader2 className="w-8 h-8 text-[#6655C8] animate-spin" />
        <p className="text-xs font-semibold text-[#747287]">Loading merchant storefront...</p>
      </div>
    );
  }

  if (error || !store) {
    return (
      <div className="bg-white rounded-2xl p-12 text-center max-w-md mx-auto border border-[#EAE9F1] shadow-xs space-y-4 my-12">
        <AlertCircle className="w-12 h-12 text-[#6655C8] mx-auto" />
        <h2 className="text-xl font-bold text-[#25233A]">Store Not Available</h2>
        <p className="text-xs text-[#747287]">{error || 'This storefront is currently not public.'}</p>
        <Link
          to="/products"
          className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#6655C8] text-white text-xs font-bold rounded-xl"
        >
          <span>Explore Marketplace</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      {/* 1. Storefront Cover & Identity Header */}
      <div className="relative rounded-2xl overflow-hidden bg-white border border-[#EAE9F1] shadow-xs">
        <div className="h-40 sm:h-52 w-full bg-[#141028] relative overflow-hidden">
          {store.storeBanner ? (
            <img
              src={resolveMediaUrl(store.storeBanner)}
              alt={store.storeName}
              className="w-full h-full object-cover opacity-85"
            />
          ) : (
            <img
              src={HERO_LOCAL_IMAGES.watchShowcase}
              alt=""
              className="w-full h-full object-cover opacity-35"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#141028]/85 via-[#141028]/30 to-transparent" />
        </div>

        <div className="px-5 pb-6 sm:px-8 relative flex flex-col md:flex-row md:items-end justify-between gap-4 -mt-14 sm:-mt-16">
          <div className="flex flex-col sm:flex-row items-center sm:items-end gap-4 text-center sm:text-left">
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-white border-4 border-white shadow-lg overflow-hidden flex items-center justify-center text-[#6655C8] shrink-0">
              {store.storeLogo ? (
                <img
                  src={resolveMediaUrl(store.storeLogo)}
                  alt={store.storeName}
                  onError={(e) => {
                    e.currentTarget.src = PRODUCT_FALLBACK_IMAGE;
                  }}
                  className="w-full h-full object-cover"
                />
              ) : (
                <Store className="w-10 h-10 text-[#6655C8]" />
              )}
            </div>

            <div className="space-y-1.5 pb-1">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-[#25233A] sm:text-white md:text-[#25233A] bg-white/95 sm:bg-white px-3 py-1 rounded-xl shadow-2xs">
                  {store.storeName}
                </h1>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-[#15803D] border border-emerald-200">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Verified Merchant</span>
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 text-xs text-[#747287] pt-1">
                {store.businessAddress && (
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#6655C8]" />
                    <span>
                      {store.businessAddress.city || 'Colombo'}, {store.businessAddress.district || 'Western'}, Sri Lanka
                    </span>
                  </span>
                )}
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-[#6655C8]" />
                  <span>Merchant since {formatDate(store.createdAt)}</span>
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-center sm:justify-end gap-3 text-xs">
            <div className="px-4 py-2 rounded-xl bg-[#F8F8FC] border border-[#EAE9F1] text-center">
              <span className="text-[10px] text-[#747287] uppercase block font-bold">Products</span>
              <span className="font-extrabold text-[#25233A] text-sm">{products.length}</span>
            </div>
            <div className="px-4 py-2 rounded-xl bg-[#F8F8FC] border border-[#EAE9F1] text-center">
              <span className="text-[10px] text-[#747287] uppercase block font-bold">Store Rating</span>
              <span className="font-extrabold text-[#25233A] text-sm flex items-center justify-center gap-1">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                <span>{(store.rating || 4.9).toFixed(1)}</span>
              </span>
            </div>
          </div>
        </div>

        {(store.storeDescription || store.bio) && (
          <div className="px-5 pb-5 sm:px-8 text-xs text-[#747287] leading-relaxed border-t border-[#EAE9F1] pt-3.5">
            <p>{store.storeDescription || store.bio}</p>
          </div>
        )}
      </div>

      {/* 2. Store Catalogue Header + In-Store Search */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#EAE9F1]">
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-[#25233A]">
              Store Catalogue ({filteredProducts.length})
            </h2>
            <p className="text-xs text-[#747287]">
              Directly stocked and fulfilled by {store.storeName}
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-[#747287] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={storeSearch}
              onChange={(e) => setStoreSearch(e.target.value)}
              placeholder={`Search inside ${store.storeName}...`}
              aria-label={`Search products in ${store.storeName}`}
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-[#EAE9F1] text-xs focus:outline-none focus:border-[#6655C8]"
            />
          </div>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#EAE9F1] p-12 text-center space-y-3">
            <Package className="w-10 h-10 text-[#6655C8] mx-auto" />
            <h3 className="text-base font-bold text-[#25233A]">No matching items in this store</h3>
            <p className="text-xs text-[#747287]">
              Try clearing your store search or explore the full Kade Ceylon catalogue.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredProducts.map((product) => (
              <ProductCard key={product._id || product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
