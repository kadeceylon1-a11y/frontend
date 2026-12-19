/**
 * Detects which Kade Ceylon portal is active based on the current hostname.
 *
 * Production subdomains:
 *  - admin.kadeceylon.lk     -> 'ADMIN'
 *  - merchant.kadeceylon.lk  -> 'MERCHANT'
 *  - kadeceylon.lk / www.*   -> 'PUBLIC'
 *
 * Local development:
 *  - admin.localhost         -> 'ADMIN'
 *  - merchant.localhost      -> 'MERCHANT'
 *  - localhost / 127.0.0.1   -> 'PUBLIC' (path aliases /admin/login and /merchant/login also work)
 */
export const PORTAL_TYPES = {
  PUBLIC: 'PUBLIC',
  MERCHANT: 'MERCHANT',
  ADMIN: 'ADMIN'
};

export function getActivePortalHost(hostnameOverride) {
  const host = (
    hostnameOverride ||
    (typeof window !== 'undefined' ? window.location.hostname : '')
  )
    .toLowerCase()
    .trim();

  if (host.startsWith('admin.')) {
    return PORTAL_TYPES.ADMIN;
  }
  if (host.startsWith('merchant.') || host.startsWith('seller.')) {
    return PORTAL_TYPES.MERCHANT;
  }
  return PORTAL_TYPES.PUBLIC;
}

export function isAdminSubdomain() {
  return getActivePortalHost() === PORTAL_TYPES.ADMIN;
}

export function isMerchantSubdomain() {
  return getActivePortalHost() === PORTAL_TYPES.MERCHANT;
}

export function isPublicHost() {
  return getActivePortalHost() === PORTAL_TYPES.PUBLIC;
}

export function getAdminLoginPath() {
  return isAdminSubdomain() ? '/' : '/admin/login';
}

export function getMerchantLoginPath() {
  return isMerchantSubdomain() ? '/' : '/merchant/login';
}

export function getCustomerLoginPath() {
  return '/login';
}

/**
 * Resolves the external public storefront URL when navigating back from a dedicated
 * admin.* or merchant.* subdomain, or a local relative path on localhost.
 */
export function getPublicMarketplaceUrl(path = '/') {
  if (typeof window === 'undefined') return path;
  const host = window.location.hostname.toLowerCase();
  const port = window.location.port ? `:${window.location.port}` : '';
  const protocol = window.location.protocol;

  if (host.startsWith('admin.')) {
    const rootHost = host.replace(/^admin\./, '');
    return `${protocol}//${rootHost}${port}${path}`;
  }
  if (host.startsWith('merchant.')) {
    const rootHost = host.replace(/^merchant\./, '');
    return `${protocol}//${rootHost}${port}${path}`;
  }
  if (host.startsWith('seller.')) {
    const rootHost = host.replace(/^seller\./, '');
    return `${protocol}//${rootHost}${port}${path}`;
  }
  return path;
}

export function getMerchantPortalUrl(path = '/merchant/login') {
  if (typeof window === 'undefined') return path;
  const host = window.location.hostname.toLowerCase();
  const port = window.location.port ? `:${window.location.port}` : '';
  const protocol = window.location.protocol;

  if (host === 'kadeceylon.lk' || host === 'www.kadeceylon.lk') {
    const cleanPath = path === '/merchant/login' ? '/' : path;
    return `${protocol}//merchant.kadeceylon.lk${port}${cleanPath}`;
  }
  return path;
}
