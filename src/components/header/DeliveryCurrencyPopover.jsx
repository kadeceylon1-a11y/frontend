import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useMarketplace } from '../../context/MarketplaceContext.jsx';
import {
  SRI_LANKA_PROVINCES,
  SRI_LANKA_DISTRICTS,
  formatSriLankanLocationLabel
} from '../../utils/sriLankaLocations.js';
import { formatGpsSuggestionText } from '../../utils/sriLankaGeocoder.js';
import { formatLKR } from '../../utils/formatters.js';
import {
  MapPin,
  ChevronDown,
  Truck,
  ShieldCheck,
  Navigation,
  X,
  Check,
  AlertCircle,
  Loader2,
  Home
} from 'lucide-react';

function SriLankaFlagIcon() {
  return (
    <span
      aria-hidden="true"
      className="inline-flex items-center justify-center w-5 h-3.5 rounded-[3px] overflow-hidden border border-[#DCD6F5] shrink-0 shadow-2xs"
    >
      <svg viewBox="0 0 24 16" className="w-full h-full block">
        <rect width="24" height="16" fill="#FFBE29" />
        <rect x="1.5" y="1.5" width="3" height="13" fill="#00534E" />
        <rect x="4.5" y="1.5" width="3" height="13" fill="#EB7400" />
        <rect x="8.5" y="1.5" width="14" height="13" fill="#8D153A" />
        <circle cx="15.5" cy="8" r="3" fill="#FFBE29" />
      </svg>
    </span>
  );
}

export default function DeliveryCurrencyPopover({ compact = false }) {
  const {
    destination,
    updateDestination,
    detectedLocation,
    isDetectingLocation,
    runDeviceLocationDetection,
    confirmDetectedLocation,
    dismissDetectedLocation,
    activeShippingRule
  } = useMarketplace();

  const [isOpen, setIsOpen] = useState(false);
  const [showManageAddress, setShowManageAddress] = useState(false);
  const [draftEdits, setDraftEdits] = useState(null);
  const [validationError, setValidationError] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);

  const containerRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    function handleOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    }
    function handleEsc(e) {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [isOpen]);

  const togglePopover = () => {
    setIsOpen((prev) => {
      const next = !prev;
      if (next) {
        setDraftEdits(null);
        setValidationError('');
        setSavedNotice(false);
      }
      return next;
    });
  };

  const pendingSuggestion =
    detectedLocation.status === 'suggested' ? detectedLocation.suggestion : null;

  const baseForm = pendingSuggestion
    ? {
        province: pendingSuggestion.province || destination.province,
        district: pendingSuggestion.district || destination.district,
        city: pendingSuggestion.city || pendingSuggestion.district || '',
        locality: pendingSuggestion.locality || '',
        postalCode: pendingSuggestion.postalCode || '',
        street:
          pendingSuggestion.district === destination.district
            ? destination.street || ''
            : ''
      }
    : {
        province: destination.province,
        district: destination.district,
        city: destination.city || destination.district,
        locality: destination.locality || '',
        postalCode: destination.postalCode || '',
        street: destination.street || ''
      };

  const activeDraft = draftEdits ? { ...baseForm, ...draftEdits } : baseForm;
  const activeProvince = activeDraft.province || 'Western';
  const districtsForProvince = SRI_LANKA_DISTRICTS[activeProvince] || [];
  const activeDistrict = districtsForProvince.includes(activeDraft.district)
    ? activeDraft.district
    : districtsForProvince[0] || 'Colombo';

  const handleProvinceChange = (newProv) => {
    const firstDist = (SRI_LANKA_DISTRICTS[newProv] || ['Colombo'])[0];
    setValidationError('');
    setSavedNotice(false);
    if (pendingSuggestion) {
      dismissDetectedLocation();
    }
    setDraftEdits({
      province: newProv,
      district: firstDist,
      city: firstDist,
      locality: '',
      postalCode: '',
      street: ''
    });
    updateDestination({
      province: newProv,
      district: firstDist,
      city: firstDist,
      locality: '',
      postalCode: '',
      street: ''
    });
  };

  const handleDistrictChange = (newDist) => {
    setValidationError('');
    setSavedNotice(false);
    setDraftEdits((prev) => ({
      ...(prev || baseForm),
      district: newDist,
      city: pendingSuggestion ? (prev?.city ?? baseForm.city) : newDist,
      locality: pendingSuggestion ? (prev?.locality ?? baseForm.locality) : ''
    }));
    if (!pendingSuggestion) {
      updateDestination({
        province: activeProvince,
        district: newDist,
        city: newDist,
        locality: ''
      });
    }
  };

  const handleUseCurrentLocation = async () => {
    setValidationError('');
    setSavedNotice(false);
    setDraftEdits(null);
    await runDeviceLocationDetection();
  };

  const validateDraftPostal = () => {
    const trimmedPostal = (activeDraft.postalCode || '').trim();
    if (trimmedPostal && !/^\d{5}$/.test(trimmedPostal)) {
      setValidationError('Postal code must be a 5-digit Sri Lankan postal code (e.g. 00300).');
      return null;
    }
    setValidationError('');
    return trimmedPostal;
  };

  const handleConfirmDetected = () => {
    const validPostal = validateDraftPostal();
    if (validPostal === null) return;
    confirmDetectedLocation({
      province: activeProvince,
      district: activeDistrict,
      city: (activeDraft.city || activeDistrict).trim(),
      locality: (activeDraft.locality || '').trim(),
      postalCode: validPostal,
      street: (activeDraft.street || '').trim()
    });
    setDraftEdits(null);
    setSavedNotice(true);
  };

  const handleSaveManual = () => {
    const validPostal = validateDraftPostal();
    if (validPostal === null) return;
    updateDestination({
      province: activeProvince,
      district: activeDistrict,
      city: (activeDraft.city || activeDistrict).trim(),
      locality: (activeDraft.locality || '').trim(),
      postalCode: validPostal,
      street: (activeDraft.street || '').trim(),
      source: 'manual'
    });
    setDraftEdits(null);
    setSavedNotice(true);
  };

  // Header shows confirmed destination if explicitly confirmed, or freshly suggested GPS if still unconfirmed
  const hasSuggestedUnconfirmed =
    !destination.isConfirmed && pendingSuggestion && (pendingSuggestion.city || pendingSuggestion.district);
  const headerDisplayPlace = hasSuggestedUnconfirmed
    ? pendingSuggestion.city || pendingSuggestion.district
    : destination.city || destination.district || 'Colombo';
  const hasDifferentDetected =
    destination.isConfirmed &&
    pendingSuggestion &&
    (pendingSuggestion.district !== destination.district ||
      (pendingSuggestion.city &&
        pendingSuggestion.city.toLowerCase() !== (destination.city || '').toLowerCase()));

  const confirmedSummary = formatSriLankanLocationLabel(destination);
  const gpsErrorMessage =
    detectedLocation.status !== 'idle' &&
    detectedLocation.status !== 'detecting' &&
    detectedLocation.status !== 'suggested' &&
    detectedLocation.status !== 'confirmed_match' &&
    detectedLocation.status !== 'prompt_needed'
      ? detectedLocation.message
      : null;

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={togglePopover}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        aria-label={`Delivery destination ${headerDisplayPlace}, Sri Lanka`}
        className={
          compact
            ? 'relative flex items-center gap-1.5 px-2 py-1 rounded-full bg-[#F8F8FC] border border-[#EAE9F1] hover:border-[#DCD6F5] text-[11px] font-semibold text-[#25233A] shrink-0'
            : 'relative flex items-center gap-2 px-2.5 py-1.5 rounded-xl hover:bg-[#F3F0FF]/70 border border-transparent hover:border-[#DCD6F5] text-left transition-all shrink-0'
        }
      >
        <SriLankaFlagIcon />
        {compact ? (
          <span className="max-w-[82px] truncate">{headerDisplayPlace}</span>
        ) : (
          <div className="hidden lg:block leading-tight">
            <span className="text-[10px] text-[#747287] flex items-center gap-1">
              <span>{hasSuggestedUnconfirmed ? 'Suggested GPS' : 'Deliver to'}</span>
              {hasDifferentDetected && (
                <span
                  title="New Sri Lankan device location detected"
                  className="inline-block w-1.5 h-1.5 rounded-full bg-[#6655C8]"
                />
              )}
            </span>
            <span className="text-xs font-bold text-[#25233A] flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-[#6655C8] shrink-0" />
              <span className="max-w-[138px] truncate">{headerDisplayPlace}, Sri Lanka</span>
              <ChevronDown className="w-3 h-3 text-[#747287]" />
            </span>
          </div>
        )}
        {compact && <ChevronDown className="w-3 h-3 text-[#747287]" />}
      </button>

      {isOpen && (
        <div
          role="dialog"
          aria-label="Sri Lankan delivery destination settings"
          className="kc-popover-panel absolute right-0 mt-2 w-80 sm:w-[420px] max-h-[85vh] overflow-y-auto bg-white rounded-2xl border border-[#EAE9F1] shadow-2xl p-5 z-50 animate-fade-in text-xs space-y-3.5"
        >
          {/* Popover Header */}
          <div className="flex items-center justify-between pb-3 border-b border-[#EAE9F1]">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-[#F3F0FF] border border-[#DCD6F5] flex items-center justify-center text-[#6655C8]">
                <MapPin className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-xs font-extrabold text-[#25233A]">
                  Deliver within Sri Lanka
                </h3>
                <p className="text-[10px] text-[#747287]">
                  Islandwide delivery across all 9 provinces · LKR (Rs.)
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close delivery settings"
              className="p-1.5 rounded-lg text-[#747287] hover:text-[#25233A] hover:bg-[#F8F8FC]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Concept B: Confirmed Delivery Destination */}
          <div
            data-testid="confirmed-delivery-box"
            className="p-3 rounded-xl bg-[#F8F8FC] border border-[#EAE9F1] space-y-1"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#747287]">
                Confirmed Delivery Destination
              </span>
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  destination.isConfirmed
                    ? 'bg-emerald-50 text-[#15803D] border border-emerald-200'
                    : 'bg-[#F3F0FF] text-[#6655C8] border border-[#DCD6F5]'
                }`}
              >
                <SriLankaFlagIcon />
                <span>{destination.isConfirmed ? 'Confirmed (LK)' : 'Default Preview'}</span>
              </span>
            </div>
            <p className="font-extrabold text-[#25233A] leading-snug">
              Deliver to: {confirmedSummary}
            </p>
            {destination.street && (
              <p className="text-[11px] text-[#747287] truncate">
                {destination.street}
                {destination.postalCode ? ` • Postal ${destination.postalCode}` : ''}
              </p>
            )}
          </div>

          {/* Use / Retry Current Location Trigger */}
          <button
            type="button"
            onClick={handleUseCurrentLocation}
            disabled={isDetectingLocation}
            className="w-full py-2.5 px-3.5 rounded-xl bg-[#F3F0FF] hover:bg-[#EAE5FF] border border-[#DCD6F5] text-[#6655C8] font-extrabold flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
          >
            {isDetectingLocation ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Detecting fresh GPS location...</span>
              </>
            ) : (
              <>
                <Navigation className="w-4 h-4" />
                <span>
                  {detectedLocation.status === 'permission_denied'
                    ? 'Try location detection again'
                    : 'Use my current location'}
                </span>
              </>
            )}
          </button>

          {/* Permission not yet requested info prompt */}
          {detectedLocation.status === 'prompt_needed' && (
            <div className="p-2.5 rounded-xl bg-[#F3F0FF]/60 border border-[#DCD6F5] text-[11px] text-[#25233A]">
              {detectedLocation.message}
            </div>
          )}

          {/* Non-LK / Permission Denied / Geocode Failed / Timeout Error Alert */}
          {gpsErrorMessage && (
            <div
              role="alert"
              className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-[#DC2626] flex items-start gap-2 text-[11px] font-semibold"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{gpsErrorMessage}</span>
            </div>
          )}

          {/* Concept A: Detected Device Location (Suggested, requires Confirmation) */}
          {pendingSuggestion && (
            <div
              data-testid="detected-location-box"
              className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 space-y-2"
            >
              <div className="flex items-start gap-2 text-[#15803D]">
                <Check className="w-4 h-4 shrink-0 mt-0.5" />
                <div className="space-y-1 flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-extrabold">Detected Device Location</p>
                    {pendingSuggestion.accuracyMeters !== null && (
                      <span className="text-[10px] font-semibold text-[#747287] bg-white px-2 py-0.5 rounded-full border border-emerald-200">
                        ±{pendingSuggestion.accuracyMeters >= 1000
                          ? `${(pendingSuggestion.accuracyMeters / 1000).toFixed(1)} km`
                          : `${pendingSuggestion.accuracyMeters} m`}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-[#25233A] font-semibold">
                    {formatGpsSuggestionText({
                      city: activeDraft.city,
                      district: activeDistrict,
                      province: activeProvince,
                      locality: activeDraft.locality
                    })}
                  </p>
                  {pendingSuggestion.isLowAccuracy && (
                    <p className="text-[10px] font-semibold text-[#B45309] bg-amber-50 border border-amber-200 rounded-lg px-2 py-1">
                      Low GPS accuracy detected (desktop/network IP approximation). Verify or edit your exact Sri Lankan district &amp; town below.
                    </p>
                  )}
                  <p className="text-[10px] text-[#747287]">
                    Review or edit details below, then click Confirm Location to set your delivery destination.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 pt-0.5">
                <button
                  type="button"
                  onClick={handleConfirmDetected}
                  className="px-3 py-1.5 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white font-bold text-[11px]"
                >
                  Confirm Location
                </button>
                <button
                  type="button"
                  onClick={() => {
                    dismissDetectedLocation();
                    setDraftEdits(null);
                  }}
                  className="px-2.5 py-1.5 rounded-lg text-[#747287] hover:text-[#25233A] font-semibold text-[11px]"
                >
                  Dismiss
                </button>
              </div>
            </div>
          )}

          {/* Province, District, City & Locality Selectors */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label htmlFor="kc-ship-province" className="font-bold text-[#25233A] block">
                Select province
              </label>
              <select
                id="kc-ship-province"
                value={activeProvince}
                onChange={(e) => handleProvinceChange(e.target.value)}
                className="w-full px-2.5 py-2 rounded-xl border border-[#EAE9F1] bg-white text-xs font-semibold text-[#25233A] focus:outline-none focus:border-[#6655C8]"
              >
                {SRI_LANKA_PROVINCES.map((prov) => (
                  <option key={prov} value={prov}>
                    {prov}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label htmlFor="kc-ship-district" className="font-bold text-[#25233A] block">
                Select district
              </label>
              <select
                id="kc-ship-district"
                value={activeDistrict}
                onChange={(e) => handleDistrictChange(e.target.value)}
                className="w-full px-2.5 py-2 rounded-xl border border-[#EAE9F1] bg-white text-xs font-semibold text-[#25233A] focus:outline-none focus:border-[#6655C8]"
              >
                {districtsForProvince.map((dist) => (
                  <option key={dist} value={dist}>
                    {dist}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label htmlFor="kc-ship-city" className="font-bold text-[#25233A] block">
                City or town
              </label>
              <input
                id="kc-ship-city"
                type="text"
                value={activeDraft.city}
                onChange={(e) => {
                  setSavedNotice(false);
                  setDraftEdits((prev) => ({ ...(prev || baseForm), city: e.target.value }));
                }}
                placeholder="e.g. Weligama / Colombo"
                className="w-full px-2.5 py-2 rounded-xl border border-[#EAE9F1] bg-[#F8F8FC] focus:bg-white text-xs font-semibold text-[#25233A] focus:outline-none focus:border-[#6655C8]"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="kc-ship-locality" className="font-bold text-[#25233A] block">
                Locality / Area
              </label>
              <input
                id="kc-ship-locality"
                type="text"
                value={activeDraft.locality}
                onChange={(e) => {
                  setSavedNotice(false);
                  setDraftEdits((prev) => ({ ...(prev || baseForm), locality: e.target.value }));
                }}
                placeholder="e.g. Town Centre"
                className="w-full px-2.5 py-2 rounded-xl border border-[#EAE9F1] bg-[#F8F8FC] focus:bg-white text-xs font-semibold text-[#25233A] focus:outline-none focus:border-[#6655C8]"
              />
            </div>
          </div>

          {/* Expandable Full Street Address & Postal Code Management */}
          <div className="border-t border-[#EAE9F1] pt-2.5 space-y-2.5">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setShowManageAddress((prev) => !prev)}
                className="text-[11px] font-extrabold text-[#6655C8] hover:underline inline-flex items-center gap-1"
              >
                <Home className="w-3.5 h-3.5" />
                <span>{showManageAddress ? 'Hide address fields' : 'Manage delivery address'}</span>
              </button>

              <Link
                to="/account/addresses"
                onClick={() => setIsOpen(false)}
                className="text-[11px] font-bold text-[#747287] hover:text-[#6655C8] hover:underline"
              >
                Saved Address Book →
              </Link>
            </div>

            {showManageAddress && (
              <div className="p-3 rounded-xl bg-[#F8F8FC] border border-[#EAE9F1] space-y-2.5">
                <div className="space-y-1">
                  <label htmlFor="kc-ship-street" className="font-bold text-[#25233A] block">
                    Street &amp; building address
                  </label>
                  <input
                    id="kc-ship-street"
                    type="text"
                    value={activeDraft.street}
                    onChange={(e) => {
                      setSavedNotice(false);
                      setDraftEdits((prev) => ({ ...(prev || baseForm), street: e.target.value }));
                    }}
                    placeholder="House No, Street Name, Apartment"
                    className="w-full px-2.5 py-2 rounded-xl border border-[#EAE9F1] bg-white text-xs font-medium text-[#25233A] focus:outline-none focus:border-[#6655C8]"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="kc-ship-postal" className="font-bold text-[#25233A] block">
                    Postal code (5 digits)
                  </label>
                  <input
                    id="kc-ship-postal"
                    type="text"
                    inputMode="numeric"
                    maxLength={5}
                    value={activeDraft.postalCode}
                    onChange={(e) => {
                      setValidationError('');
                      setSavedNotice(false);
                      setDraftEdits((prev) => ({
                        ...(prev || baseForm),
                        postalCode: e.target.value
                      }));
                    }}
                    placeholder="e.g. 81700"
                    className="w-full px-2.5 py-2 rounded-xl border border-[#EAE9F1] bg-white text-xs font-medium text-[#25233A] focus:outline-none focus:border-[#6655C8]"
                  />
                </div>
              </div>
            )}

            {validationError && (
              <p className="text-[11px] font-semibold text-[#DC2626]">{validationError}</p>
            )}

            {savedNotice && (
              <p className="text-[11px] font-bold text-[#15803D] flex items-center gap-1">
                <Check className="w-3.5 h-3.5" />
                <span>Confirmed Sri Lankan delivery location updated.</span>
              </p>
            )}
          </div>

          {/* Live LKR Courier Rate Preview */}
          <div className="p-3 rounded-xl bg-[#F3F0FF]/70 border border-[#DCD6F5] space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-bold text-[#6655C8] flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5" />
                <span>{activeShippingRule?.name || 'Islandwide Courier'}</span>
              </span>
              <span className="font-extrabold text-[#25233A] tabular-nums">
                {formatLKR(activeShippingRule?.baseRate ?? 35000)}
              </span>
            </div>
            <div className="flex items-center justify-between text-[11px] text-[#747287]">
              <span>
                Est. delivery: {activeShippingRule?.estimatedDaysMin ?? 2}–
                {activeShippingRule?.estimatedDaysMax ?? 5} business days
              </span>
              {activeShippingRule?.freeShippingThreshold ? (
                <span className="text-[#15803D] font-bold">
                  Free over {formatLKR(activeShippingRule.freeShippingThreshold)}
                </span>
              ) : null}
            </div>
          </div>

          {/* Actions Footer */}
          <div className="flex items-center justify-between pt-1">
            <span className="text-[10px] text-[#747287] flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-[#15803D]" />
              <span>Sri Lanka Only • LKR (Rs.)</span>
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={pendingSuggestion ? handleConfirmDetected : handleSaveManual}
                className="px-3.5 py-1.5 rounded-xl bg-[#6655C8] hover:bg-[#5846B7] text-white font-bold text-xs shadow-xs"
              >
                {pendingSuggestion ? 'Confirm & Save' : 'Save Location'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
