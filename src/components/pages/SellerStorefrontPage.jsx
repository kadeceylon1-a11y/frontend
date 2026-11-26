import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import apiClient from '../../services/apiClient.js';
import productService from '../../services/productService.js';
import ProductCard from '../product/ProductCard.jsx';
import useDocumentTitle from '../../utils/useDocumentTitle.js';
import {
  Store,
  ShieldCheck,
  MapPin,
  Star,
  Package,
  Calendar,
  ArrowRight,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { formatDate } from '../../utils/formatters.js';

export default function SellerStorefrontPage() {
  const { slug } = useParams();
  const [store, setStore] = useState(null);
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const title = store?.storeName ? `${store.storeName} • Verified Merchant • Kade Ceylon` : 'Seller Storefront • Kade Ceylon';
  useDocumentTitle(title, store?.storeDescription || 'Explore authentic products from this verified Sri Lankan merchant.');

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
      <div className="bg-white rounded-3xl p-12 text-center max-w-md mx-auto border border-[#EAE9F1] shadow-xs space-y-4 my-12">
        <AlertCircle className="w-12 h-12 text-[#6655C8] mx-auto" />
        <h2 className="text-xl font-bold text-[#25233A]">Store Not Available</h2>
        <p className="text-xs text-[#747287]">{error || 'This storefront is currently not public.'}</p>
        <Link
          to="/products"
          className="inline-flex items-center space-x-2 px-6 py-2.5 bg-[#6655C8] text-white text-xs font-bold rounded-xl shadow-xs"
        >
          <span>Explore Marketplace</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-16">
      {/* 1. Storefront Hero Banner */}
      <div className="relative rounded-3xl overflow-hidden bg-white border border-[#EAE9F1] shadow-xs">
        {/* Banner Cover */}
        <div className="h-44 sm:h-56 w-full bg-gradient-to-r from-[#F3F0FF] via-[#EAE9F1] to-[#F8F8FC] relative">
          {store.storeBanner && (
            <img
              src={store.storeBanner}
              alt={store.storeName}
              className="w-full h-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />
        </div>

        {/* Profile Details Header */}
        <div className="px-6 pb-6 sm:px-8 relative flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-16 sm:-mt-20">
          <div className="flex flex-col sm:flex-row items-center sm:items-end space-y-3 sm:space-y-0 sm:space-x-5 text-center sm:text-left">
            {/* Store Logo */}
            <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-3xl bg-white border-4 border-white shadow-xl overflow-hidden flex items-center justify-center text-[#6655C8] shrink-0 font-bold">
              {store.storeLogo ? (
                <img
                  src={store.storeLogo}
                  alt={store.storeName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <Store className="w-12 h-12 text-[#6655C8]" />
              )}
            </div>

            {/* Store Name & Badges */}
            <div className="space-y-1.5 pb-2">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-[#25233A] tracking-tight">
                  {store.storeName}
                </h1>
                <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-[#15803D] border border-emerald-200">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#15803D]" />
                  <span>Verified Merchant</span>
                </span>
              </div>

              {/* Location & Joining Date */}
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 text-xs text-[#747287]">
                {store.businessAddress && (
                  <span className="flex items-center space-x-1">
                    <MapPin className="w-3.5 h-3.5 text-[#6655C8]" />
                    <span>
                      {store.businessAddress.city || 'Colombo'}, {store.businessAddress.district || 'Western'}, Sri Lanka
                    </span>
                  </span>
                )}
                <span className="flex items-center space-x-1">
                  <Calendar className="w-3.5 h-3.5 text-[#6655C8]" />
                  <span>Merchant since {formatDate(store.createdAt)}</span>
                </span>
              </div>
            </div>
          </div>

          {/* Quick Metrics on Right */}
          <div className="flex items-center justify-center sm:justify-end space-x-4 pb-2 text-xs">
            <div className="px-4 py-2 rounded-2xl bg-[#F8F8FC] border border-[#EAE9F1] text-center">
              <span className="text-[10px] text-[#747287] uppercase block font-semibold">
                Catalogue
              </span>
              <span className="font-extrabold text-[#25233A] text-sm">
                {products.length} Products
              </span>
            </div>
            <div className="px-4 py-2 rounded-2xl bg-[#F8F8FC] border border-[#EAE9F1] text-center">
              <span className="text-[10px] text-[#747287] uppercase block font-semibold">
                Rating
              </span>
              <span className="font-extrabold text-[#25233A] text-sm flex items-center justify-center space-x-1">
                <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                <span>4.9</span>
              </span>
            </div>
          </div>
        </div>

        {/* Store Bio if available */}
        {store.storeDescription && (
          <div className="px-6 pb-6 sm:px-8 text-xs text-[#747287] leading-relaxed border-t border-[#EAE9F1] pt-4">
            <p>{store.storeDescription}</p>
          </div>
        )}
      </div>

      {/* 2. Store Products Section */}
      <section className="space-y-6">
        <div className="flex items-center justify-between pb-2 border-b border-[#EAE9F1]">
          <div>
            <h2 className="text-xl font-bold text-[#25233A]">
              Store Catalogue ({products.length})
            </h2>
            <p className="text-xs text-[#747287]">
              All items are directly stocked and fulfilled by {store.storeName}
            </p>
          </div>
        </div>

        {products.length === 0 ? (
          <div className="bg-white rounded-3xl border border-[#EAE9F1] p-12 text-center space-y-3">
            <Package className="w-10 h-10 text-[#6655C8] mx-auto" />
            <h3 className="text-base font-bold text-[#25233A]">No items currently listed</h3>
            <p className="text-xs text-[#747287]">
              This merchant has not published any active items yet.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {products.map((product) => (
              <ProductCard key={product._id || product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
