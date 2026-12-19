import { createContext, useContext, useState, useEffect, useMemo, useCallback, useRef } from 'react';
import categoryService from '../services/categoryService.js';
import shippingService from '../services/shippingService.js';
import apiClient from '../services/apiClient.js';
import {
  SRI_LANKA_PROVINCES,
  SRI_LANKA_DISTRICTS,
  getProvinceForDistrict
} from '../utils/sriLankaLocations.js';
import {
  checkGeolocationPermissionStatus,
  detectDeviceDeliveryLocation
} from '../utils/sriLankaGeocoder.js';

const MarketplaceContext = createContext(null);

const DESTINATION_STORAGE_KEY = 'kc_delivery_destination';
const RECENT_SEARCHES_KEY = 'kc_recent_searches';
const RECENTLY_VIEWED_KEY = 'kc_recently_viewed';

const FALLBACK_CATEGORIES = [
  { name: 'Perfumes', slug: 'perfumes', description: 'Ceylon oud, attars & imported fragrances' },
  { name: 'Watches', slug: 'watches', description: 'Automatic chronographs & luxury timepieces' },
  { name: 'Action Figures', slug: 'action-figures', description: 'Collector-grade anime & scale figures' },
  { name: 'Shoes', slug: 'shoes', description: 'Handcrafted leather shoes & sneakers' },
  { name: 'Collectibles', slug: 'collectibles', description: 'Rare Ceylon coins, stamps & artifacts' },
  { name: 'Lifestyle Products', slug: 'lifestyle-products', description: 'Ceylon white tea, wellness & crafts' }
];

const DEFAULT_DESTINATION = {
  countryCode: 'LK',
  countryName: 'Sri Lanka',
  province: 'Western',
  district: 'Colombo',
  city: 'Colombo',
  locality: '',
  postalCode: '',
  street: '',
  isConfirmed: false,
  source: 'default'
};

const INITIAL_DETECTED_LOCATION = {
  status: 'idle',
  permissionState: 'unknown',
  suggestion: null,
  message: null,
  checkedAt: null
};

const ACTIVE_CURRENCY = Object.freeze({
  code: 'LKR',
  symbol: 'Rs.',
  name: 'Sri Lankan Rupee',
  locale: 'en-LK'
});

function buildCategoryTree(flatList) {
  if (!Array.isArray(flatList) || flatList.length === 0) return [];
  const byId = new Map();
  const roots = [];

  for (const cat of flatList) {
    byId.set(String(cat._id || cat.slug), { ...cat, children: [] });
  }

  for (const cat of byId.values()) {
    const parentId = cat.parent?._id || cat.parent;
    if (parentId && byId.has(String(parentId))) {
      byId.get(String(parentId)).children.push(cat);
    } else {
      roots.push(cat);
    }
  }

  return roots;
}

export function MarketplaceProvider({ children }) {
  const [categories, setCategories] = useState(FALLBACK_CATEGORIES);
  const [brands, setBrands] = useState([]);
  const [shippingRules, setShippingRules] = useState([]);
  const [isCatalogMetaLoading, setIsCatalogMetaLoading] = useState(true);

  const [destination, setDestination] = useState(() => {
    try {
      const saved = localStorage.getItem(DESTINATION_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed?.district && parsed?.province) {
          const validProvince = SRI_LANKA_PROVINCES.includes(parsed.province)
            ? parsed.province
            : getProvinceForDistrict(parsed.district);
          const validDistricts = SRI_LANKA_DISTRICTS[validProvince] || ['Colombo'];
          const validDistrict = validDistricts.includes(parsed.district)
            ? parsed.district
            : validDistricts[0];
          return {
            countryCode: 'LK',
            countryName: 'Sri Lanka',
            province: validProvince,
            district: validDistrict,
            city: parsed.city || validDistrict,
            locality: parsed.locality || '',
            postalCode: parsed.postalCode || '',
            street: parsed.street || '',
            isConfirmed: parsed.isConfirmed !== false,
            source: parsed.source || 'manual'
          };
        }
      }
    } catch {
      // storage unavailable
    }
    return DEFAULT_DESTINATION;
  });

  const [detectedLocation, setDetectedLocation] = useState(INITIAL_DETECTED_LOCATION);
  const detectionRequestIdRef = useRef(0);
  const destinationRef = useRef(destination);

  useEffect(() => {
    destinationRef.current = destination;
  }, [destination]);

  const [recentSearches, setRecentSearches] = useState(() => {
    try {
      const saved = localStorage.getItem(RECENT_SEARCHES_KEY);
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [recentlyViewed, setRecentlyViewed] = useState(() => {
    try {
      const saved = localStorage.getItem(RECENTLY_VIEWED_KEY);
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  // Load real categories, brands & shipping rules from backend
  useEffect(() => {
    let isMounted = true;
    async function loadStorefrontMeta() {
      setIsCatalogMetaLoading(true);
      try {
        const [catRes, brandRes, rulesRes] = await Promise.all([
          categoryService.listCategories({ limit: 100, isActive: 'true' }).catch(() => null),
          apiClient.get('/brands', { params: { limit: 50 } }).catch(() => null),
          shippingService.getRates().catch(() => null)
        ]);

        if (!isMounted) return;

        const catList = Array.isArray(catRes) ? catRes : catRes?.categories || [];
        if (catList.length > 0) {
          setCategories(catList);
        }

        const brandList = Array.isArray(brandRes) ? brandRes : brandRes?.brands || [];
        if (brandList.length > 0) {
          setBrands(brandList);
        }

        const ruleList = Array.isArray(rulesRes) ? rulesRes : rulesRes?.rules || [];
        if (ruleList.length > 0) {
          setShippingRules(ruleList);
        }
      } finally {
        if (isMounted) setIsCatalogMetaLoading(false);
      }
    }

    loadStorefrontMeta();
    return () => {
      isMounted = false;
    };
  }, []);

  const runDeviceLocationDetection = useCallback(async ({ maxAgeMs } = {}) => {
    const reqId = ++detectionRequestIdRef.current;

    const permissionState = await checkGeolocationPermissionStatus();
    if (reqId !== detectionRequestIdRef.current) return null;

    setDetectedLocation((prev) => ({
      ...prev,
      status: 'detecting',
      permissionState,
      message: null
    }));

    const result = await detectDeviceDeliveryLocation(
      maxAgeMs !== undefined ? { maxAgeMs } : undefined
    );
    if (reqId !== detectionRequestIdRef.current) return result;

    const updatedPerm = await checkGeolocationPermissionStatus();
    if (reqId !== detectionRequestIdRef.current) return result;

    if (result.status === 'suggested' && result.suggestion) {
      const curDest = destinationRef.current;
      const alreadyConfirmedSameArea =
        curDest?.isConfirmed &&
        curDest.province === result.suggestion.province &&
        curDest.district === result.suggestion.district &&
        (curDest.city || '').toLowerCase() === (result.suggestion.city || '').toLowerCase();

      setDetectedLocation({
        status: alreadyConfirmedSameArea ? 'confirmed_match' : 'suggested',
        permissionState: updatedPerm === 'unsupported' ? 'granted' : updatedPerm,
        suggestion: result.suggestion,
        message: null,
        checkedAt: Date.now()
      });
    } else {
      setDetectedLocation({
        status: result.status,
        permissionState:
          result.status === 'permission_denied'
            ? 'denied'
            : result.status === 'unavailable' && updatedPerm === 'unsupported'
              ? 'unsupported'
              : updatedPerm,
        suggestion: null,
        message: result.message,
        checkedAt: Date.now()
      });
    }
    return result;
  }, []);

  // Automatically inspect permission status on app initialization; trigger fresh detection ONLY when already granted
  useEffect(() => {
    let active = true;
    let permObj = null;

    async function initLocationPermission() {
      if (typeof navigator === 'undefined') return;
      const perm = await checkGeolocationPermissionStatus();
      if (!active) return;

      if (perm === 'granted') {
        await runDeviceLocationDetection();
      } else if (perm === 'denied') {
        setDetectedLocation({
          status: 'permission_denied',
          permissionState: 'denied',
          suggestion: null,
          message:
            'Location permission is denied in browser settings. Enable location access to detect your Sri Lankan address or select manually.',
          checkedAt: Date.now()
        });
      } else if (perm === 'unsupported') {
        setDetectedLocation({
          status: 'unavailable',
          permissionState: 'unsupported',
          suggestion: null,
          message:
            'Browser location services are unavailable. Please select your Sri Lankan province and district manually.',
          checkedAt: Date.now()
        });
      } else {
        setDetectedLocation({
          status: 'prompt_needed',
          permissionState: 'prompt',
          suggestion: null,
          message:
            'Enable device location to automatically suggest your town and district in Sri Lanka.',
          checkedAt: Date.now()
        });
      }

      if (navigator.permissions?.query) {
        try {
          permObj = await navigator.permissions.query({ name: 'geolocation' });
          if (permObj && active) {
            permObj.onchange = () => {
              if (!active) return;
              if (permObj.state === 'granted') {
                runDeviceLocationDetection();
              } else if (permObj.state === 'denied') {
                setDetectedLocation((prev) => ({
                  ...prev,
                  status: 'permission_denied',
                  permissionState: 'denied',
                  suggestion: null,
                  message:
                    'Location permission was denied. Enable permission in your browser settings and retry.'
                }));
              }
            };
          }
        } catch {
          // permissions listener unsupported
        }
      }
    }

    initLocationPermission();
    return () => {
      active = false;
      if (permObj) permObj.onchange = null;
    };
  }, [runDeviceLocationDetection]);

  const categoryTree = useMemo(() => buildCategoryTree(categories), [categories]);

  const updateDestination = useCallback(
    ({ province, district, city, locality, postalCode, street, source }) => {
      setDestination((prev) => {
        const targetProvince = province ?? prev.province;
        const resolvedProvince =
          targetProvince && SRI_LANKA_PROVINCES.includes(targetProvince)
            ? targetProvince
            : district
              ? getProvinceForDistrict(district)
              : 'Western';

        const validDistricts = SRI_LANKA_DISTRICTS[resolvedProvince] || ['Colombo'];
        const candidateDistrict = district !== undefined ? district : prev.district;
        const resolvedDistrict =
          candidateDistrict && validDistricts.includes(candidateDistrict)
            ? candidateDistrict
            : validDistricts[0];

        const districtChanged = resolvedDistrict !== prev.district;
        const resolvedCity =
          city !== undefined
            ? city.trim() || resolvedDistrict
            : districtChanged && (!prev.city || prev.city === prev.district)
              ? resolvedDistrict
              : prev.city || resolvedDistrict;

        const next = {
          countryCode: 'LK',
          countryName: 'Sri Lanka',
          province: resolvedProvince,
          district: resolvedDistrict,
          city: resolvedCity,
          locality:
            locality !== undefined ? locality.trim() : districtChanged ? '' : prev.locality || '',
          postalCode:
            postalCode !== undefined ? postalCode.trim() : prev.postalCode || '',
          street:
            street !== undefined ? street.trim() : districtChanged ? '' : prev.street || '',
          isConfirmed: true,
          source: source || 'manual'
        };

        try {
          localStorage.setItem(DESTINATION_STORAGE_KEY, JSON.stringify(next));
        } catch {
          // storage unavailable
        }
        return next;
      });
    },
    []
  );

  const confirmDetectedLocation = useCallback(
    (overrides = {}) => {
      const sug = detectedLocation.suggestion;
      const mergedProvince = overrides.province || sug?.province || destination.province;
      const validProvince = SRI_LANKA_PROVINCES.includes(mergedProvince)
        ? mergedProvince
        : getProvinceForDistrict(overrides.district || sug?.district || 'Colombo');
      const validDistricts = SRI_LANKA_DISTRICTS[validProvince] || ['Colombo'];
      const requestedDistrict = overrides.district || sug?.district;
      const validDistrict =
        requestedDistrict && validDistricts.includes(requestedDistrict)
          ? requestedDistrict
          : validDistricts[0];

      const targetCity = overrides.city ?? sug?.city ?? validDistrict;
      const isSameArea =
        destination.district === validDistrict &&
        (destination.city || '').toLowerCase() === targetCity.toLowerCase();

      updateDestination({
        province: validProvince,
        district: validDistrict,
        city: targetCity,
        locality: overrides.locality ?? sug?.locality ?? '',
        postalCode: overrides.postalCode ?? sug?.postalCode ?? '',
        street:
          overrides.street !== undefined
            ? overrides.street
            : isSameArea
              ? destination.street || ''
              : '',
        source: 'gps'
      });

      setDetectedLocation((prev) => ({
        ...prev,
        status: 'confirmed_match'
      }));
    },
    [detectedLocation.suggestion, destination.province, destination.district, destination.city, destination.street, updateDestination]
  );

  const dismissDetectedLocation = useCallback(() => {
    setDetectedLocation((prev) => ({
      ...prev,
      status: 'idle',
      suggestion: null,
      message: null
    }));
  }, []);

  // Match active shipping rule from backend shipping rules
  const activeShippingRule = useMemo(() => {
    if (!shippingRules.length) {
      return {
        name:
          destination.province === 'Western'
            ? 'Western Province Priority Courier'
            : 'All-Island Standard Express',
        baseRate: 35000,
        freeShippingThreshold: destination.province === 'Western' ? 1000000 : 1500000,
        estimatedDaysMin: 2,
        estimatedDaysMax: 5
      };
    }

    const districtMatch = shippingRules.find(
      (r) => r.district && r.district.toLowerCase() === destination.district.toLowerCase()
    );
    if (districtMatch) return districtMatch;

    const provinceMatch = shippingRules.find(
      (r) =>
        r.province &&
        r.province.toLowerCase() === destination.province.toLowerCase() &&
        (!r.district || r.district === 'ALL')
    );
    if (provinceMatch) return provinceMatch;

    const allMatch = shippingRules.find(
      (r) => (!r.province || r.province === 'ALL') && (!r.district || r.district === 'ALL')
    );
    return allMatch || shippingRules[0];
  }, [shippingRules, destination]);

  const addRecentSearch = useCallback((term) => {
    const cleaned = (term || '').trim();
    if (!cleaned) return;
    setRecentSearches((prev) => {
      const next = [cleaned, ...prev.filter((t) => t.toLowerCase() !== cleaned.toLowerCase())].slice(0, 8);
      try {
        localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const removeRecentSearch = useCallback((term) => {
    setRecentSearches((prev) => {
      const next = prev.filter((t) => t !== term);
      try {
        localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const clearRecentSearches = useCallback(() => {
    setRecentSearches([]);
    try {
      localStorage.removeItem(RECENT_SEARCHES_KEY);
    } catch {
      // ignore
    }
  }, []);

  const recordRecentlyViewed = useCallback((product) => {
    if (!product) return;
    const id = product._id || product.id;
    if (!id) return;
    setRecentlyViewed((prev) => {
      const next = [product, ...prev.filter((p) => (p._id || p.id) !== id)].slice(0, 12);
      try {
        localStorage.setItem(RECENTLY_VIEWED_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const clearRecentlyViewed = useCallback(() => {
    setRecentlyViewed([]);
    try {
      localStorage.removeItem(RECENTLY_VIEWED_KEY);
    } catch {
      // ignore
    }
  }, []);

  const value = useMemo(
    () => ({
      categories,
      categoryTree,
      brands,
      shippingRules,
      isCatalogMetaLoading,
      destination,
      updateDestination,
      detectedLocation,
      isDetectingLocation: detectedLocation.status === 'detecting',
      runDeviceLocationDetection,
      confirmDetectedLocation,
      dismissDetectedLocation,
      activeShippingRule,
      currency: ACTIVE_CURRENCY,
      recentSearches,
      addRecentSearch,
      removeRecentSearch,
      clearRecentSearches,
      recentlyViewed,
      recordRecentlyViewed,
      clearRecentlyViewed
    }),
    [
      categories,
      categoryTree,
      brands,
      shippingRules,
      isCatalogMetaLoading,
      destination,
      updateDestination,
      detectedLocation,
      runDeviceLocationDetection,
      confirmDetectedLocation,
      dismissDetectedLocation,
      activeShippingRule,
      recentSearches,
      addRecentSearch,
      removeRecentSearch,
      clearRecentSearches,
      recentlyViewed,
      recordRecentlyViewed,
      clearRecentlyViewed
    ]
  );

  return <MarketplaceContext.Provider value={value}>{children}</MarketplaceContext.Provider>;
}

export function useMarketplace() {
  const ctx = useContext(MarketplaceContext);
  if (!ctx) {
    throw new Error('useMarketplace must be used within a MarketplaceProvider');
  }
  return ctx;
}

export default MarketplaceContext;
