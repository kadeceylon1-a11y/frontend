import shippingService from '../services/shippingService.js';
import {
  INTERNATIONAL_DELIVERY_REJECT_MESSAGE,
  formatSriLankanLocationLabel
} from './sriLankaLocations.js';

export const MAX_FRESH_GPS_AGE_MS = 120000;
export const LOW_ACCURACY_THRESHOLD_METERS = 5000;

export function formatGpsSuggestionText(suggestion) {
  if (!suggestion) return '';
  return `Deliver to: ${formatSriLankanLocationLabel(suggestion)}.`;
}

/**
 * Inspects browser permission state without triggering any user prompt.
 * Returns 'granted' | 'prompt' | 'denied' | 'unsupported'
 */
export async function checkGeolocationPermissionStatus(navigatorObj = typeof navigator !== 'undefined' ? navigator : null) {
  if (!navigatorObj?.geolocation || typeof navigatorObj.geolocation.getCurrentPosition !== 'function') {
    return 'unsupported';
  }
  if (!navigatorObj?.permissions?.query) {
    return 'prompt';
  }
  try {
    const status = await navigatorObj.permissions.query({ name: 'geolocation' });
    return status?.state || 'prompt';
  } catch {
    return 'prompt';
  }
}

/**
 * Prompts or queries browser Geolocation on fresh coordinate settings (maximumAge: 0),
 * validates latitude/longitude/accuracy/timestamp freshness, reverse-geocodes via backend,
 * enforces country code LK, and returns a suggestion for confirmation.
 * Does NOT log coordinates and never substitutes Colombo/Kandy on failure.
 */
export async function detectDeviceDeliveryLocation({
  navigatorObj = typeof navigator !== 'undefined' ? navigator : null,
  reverseGeocodeFn = shippingService.reverseGeocode,
  maxAgeMs = MAX_FRESH_GPS_AGE_MS,
  nowFn = () => Date.now()
} = {}) {
  if (!navigatorObj?.geolocation || typeof navigatorObj.geolocation.getCurrentPosition !== 'function') {
    return {
      status: 'unavailable',
      message:
        'Device location services are not available in this browser. Please select your Sri Lankan province and district manually.'
    };
  }

  let position;
  try {
    position = await new Promise((resolve, reject) => {
      navigatorObj.geolocation.getCurrentPosition(resolve, reject, {
        enableHighAccuracy: true,
        timeout: 12000,
        maximumAge: 0
      });
    });
  } catch (geoErr) {
    if (geoErr?.code === 1) {
      return {
        status: 'permission_denied',
        message:
          'Location permission was denied. Update browser location settings and retry, or select your Sri Lankan province and district manually.'
      };
    }
    if (geoErr?.code === 3) {
      return {
        status: 'timeout',
        message:
          'Location detection timed out before a fresh GPS fix could be acquired. Please retry or select your Sri Lankan location manually.'
      };
    }
    return {
      status: 'unavailable',
      message:
        'Your device location is currently unavailable. Please select your Sri Lankan province and district manually.'
    };
  }

  const latitude = Number(position?.coords?.latitude);
  const longitude = Number(position?.coords?.longitude);
  const accuracy = Number(position?.coords?.accuracy);
  const timestamp = Number(position?.timestamp || nowFn());

  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180
  ) {
    return {
      status: 'unavailable',
      message: 'Valid GPS coordinates were not returned by the device.'
    };
  }

  // Reject stale cached coordinates older than maxAgeMs
  if (Number.isFinite(timestamp) && nowFn() - timestamp > maxAgeMs) {
    return {
      status: 'stale_coordinates',
      message:
        'Only outdated cached coordinates were returned by the device. Please enable high-accuracy location and try again, or choose your Sri Lankan location manually.'
    };
  }

  const normalizedAccuracy = Number.isFinite(accuracy) && accuracy >= 0 ? Math.round(accuracy) : null;
  const isLowAccuracy =
    normalizedAccuracy !== null && normalizedAccuracy > LOW_ACCURACY_THRESHOLD_METERS;

  try {
    const geo = await reverseGeocodeFn({
      latitude,
      longitude,
      accuracy: normalizedAccuracy ?? undefined,
      timestamp
    });

    if (geo?.reverseGeocodeFailed) {
      return {
        status: 'geocode_failed',
        message:
          geo.message ||
          'We could not map your coordinates to a Sri Lankan locality right now. Please select your province and district manually.'
      };
    }

    if (!geo?.deliverable || (geo?.countryCode && geo.countryCode.toUpperCase() !== 'LK')) {
      return {
        status: 'outside_lk',
        countryCode: geo?.countryCode || 'NON_LK',
        countryName: geo?.countryName || 'Outside Sri Lanka',
        message: geo?.message || INTERNATIONAL_DELIVERY_REJECT_MESSAGE
      };
    }

    const suggestion = {
      countryCode: 'LK',
      country: 'Sri Lanka',
      countryName: 'Sri Lanka',
      province: geo.province || '',
      provinceName: geo.provinceName || (geo.province ? `${geo.province} Province` : ''),
      district: geo.district || '',
      city: geo.city || '',
      locality: geo.locality || '',
      postalCode: geo.postalCode || '',
      isPartial: Boolean(geo.isPartial || !geo.province || !geo.district),
      accuracyMeters: normalizedAccuracy,
      isLowAccuracy,
      detectedAt: timestamp,
      formattedLocation:
        geo.formattedLocation ||
        formatSriLankanLocationLabel({
          city: geo.city || geo.district,
          district: geo.district,
          province: geo.province,
          locality: geo.locality
        }),
      shippingPreview: geo.shippingPreview || null
    };

    return {
      status: 'suggested',
      suggestion
    };
  } catch (err) {
    return {
      status: 'geocode_failed',
      message:
        err?.message ||
        'Could not resolve your GPS coordinates to a Sri Lankan locality. Please choose your location manually.'
    };
  }
}
