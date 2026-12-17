import { endpoints } from './api.js';

export const WEBSITE_ANALYTICS_VERSION = 'website-1.0.0';
export const ANALYTICS_OPT_OUT_KEY = 'flowstate_website_analytics_opt_out';
export const SESSION_ID_KEY = 'flowstate_web_session_id';

const ALLOWED_STATIC_ROUTES = new Set([
  '/',
  '/docs',
  '/roadmap',
  '/feedback',
]);

const ALLOWED_DOC_TOPICS = new Set([
  'overview',
  'features',
  'installation',
  'privacy-and-backups',
  'updates-and-troubleshooting',
  'changelog',
]);

const ALLOWED_SHOWCASE_TABS = new Set([
  'dashboard',
  'tasks',
  'notes',
  'habits',
  'focus',
]);

const ALLOWED_INSTALLER_FORMATS = new Set(['exe', 'msi']);
const ALLOWED_INSTALLER_PLACEMENTS = new Set([
  'hero',
  'navbar',
  'navbar_mobile',
  'download',
  'docs',
]);
const DEFAULT_CLICK_COALESCE_MS = 1000;

function generateSessionId(cryptoObj) {
  if (cryptoObj && typeof cryptoObj.randomUUID === 'function') {
    return `web-${cryptoObj.randomUUID()}`;
  }
  const rand = Math.random().toString(16).slice(2, 10);
  return `web-${Date.now().toString(36)}-${rand}`;
}

export function normalizePageRoute(rawPath) {
  const pathOnly = String(rawPath || '/').split('?')[0].split('#')[0] || '/';
  const cleaned = pathOnly.length > 1 && pathOnly.endsWith('/') ? pathOnly.slice(0, -1) : pathOnly;
  if (ALLOWED_STATIC_ROUTES.has(cleaned)) return cleaned;
  if (cleaned.startsWith('/docs/')) {
    const slug = cleaned.slice('/docs/'.length);
    return ALLOWED_DOC_TOPICS.has(slug) ? `/docs/${slug}` : '/docs/other';
  }
  return '/other';
}

export function hasPrivacySignalBlocking(nav) {
  if (!nav) return false;
  if (nav.globalPrivacyControl === true) return true;
  if (nav.doNotTrack === '1' || nav.doNotTrack === 'yes') return true;
  return false;
}

export function isWebsiteAnalyticsOptedOut(localStorageObj) {
  try {
    return localStorageObj?.getItem(ANALYTICS_OPT_OUT_KEY) === 'true';
  } catch {
    return false;
  }
}

export function createWebsiteAnalytics({
  endpoint = endpoints.telemetryPing,
  getNavigator = () => (typeof navigator !== 'undefined' ? navigator : null),
  getLocalStorage = () => (typeof window !== 'undefined' ? window.localStorage : null),
  getSessionStorage = () => (typeof window !== 'undefined' ? window.sessionStorage : null),
  getCrypto = () => (typeof globalThis !== 'undefined' ? globalThis.crypto : null),
  getNow = () => Date.now(),
  clickCoalesceMs = DEFAULT_CLICK_COALESCE_MS,
  fetchImpl = (url, opts) => (typeof fetch === 'function' ? fetch(url, opts) : Promise.resolve()),
} = {}) {
  let lastPageRoute = null;
  let lastInstallerClickKey = null;
  let lastInstallerClickAt = -Infinity;

  function isEnabled() {
    if (hasPrivacySignalBlocking(getNavigator())) return false;
    if (isWebsiteAnalyticsOptedOut(getLocalStorage())) return false;
    return true;
  }

  function getOrCreateSessionId() {
    const store = getSessionStorage();
    if (!store) return generateSessionId(getCrypto());
    try {
      const existing = store.getItem(SESSION_ID_KEY);
      if (existing) return existing;
      const created = generateSessionId(getCrypto());
      store.setItem(SESSION_ID_KEY, created);
      return created;
    } catch {
      return generateSessionId(getCrypto());
    }
  }

  function setOptOut(optedOut) {
    const localStore = getLocalStorage();
    const sessionStore = getSessionStorage();
    try {
      if (optedOut) {
        localStore?.setItem(ANALYTICS_OPT_OUT_KEY, 'true');
        sessionStore?.removeItem(SESSION_ID_KEY);
        lastPageRoute = null;
      } else {
        localStore?.removeItem(ANALYTICS_OPT_OUT_KEY);
      }
    } catch {
      // Ignore storage failures
    }
  }

  async function sendEvent(eventName, { preferBeacon = false } = {}) {
    if (!eventName || !isEnabled()) return false;

    const payload = {
      clientId: getOrCreateSessionId(),
      appVersion: WEBSITE_ANALYTICS_VERSION,
      platform: 'web',
      event: eventName,
    };
    const body = JSON.stringify(payload);

    if (preferBeacon) {
      const nav = getNavigator();
      if (nav && typeof nav.sendBeacon === 'function' && typeof Blob !== 'undefined') {
        try {
          const queued = nav.sendBeacon(
            endpoint,
            new Blob([body], { type: 'application/json' }),
          );
          if (queued) return true;
        } catch {
          // Fall back to keepalive fetch silently
        }
      }
    }

    try {
      await fetchImpl(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
        keepalive: true,
      });
      return true;
    } catch {
      // Fail closed & silently so ad blockers or offline states never break UX
      return false;
    }
  }

  async function trackPageView(pathname) {
    const normalized = normalizePageRoute(pathname);
    if (normalized === lastPageRoute) return false;
    lastPageRoute = normalized;
    return sendEvent(`web_page_view:${normalized}`);
  }

  async function trackShowcaseTab(tabId) {
    const normalized = String(tabId || '').trim().toLowerCase();
    if (!ALLOWED_SHOWCASE_TABS.has(normalized)) return false;
    return sendEvent(`web_showcase_tab:${normalized}`);
  }

  async function trackInstallerClick(format, placement = 'download') {
    const normalizedFormat = String(format || '').trim().toLowerCase();
    if (!ALLOWED_INSTALLER_FORMATS.has(normalizedFormat)) return false;

    const rawPlacement = String(placement || 'download').trim().toLowerCase();
    const normalizedPlacement = ALLOWED_INSTALLER_PLACEMENTS.has(rawPlacement)
      ? rawPlacement
      : 'download';

    const eventKey = `${normalizedFormat}:${normalizedPlacement}`;
    const now = getNow();
    if (lastInstallerClickKey === eventKey && now - lastInstallerClickAt < clickCoalesceMs) {
      return false;
    }
    lastInstallerClickKey = eventKey;
    lastInstallerClickAt = now;

    return sendEvent(`web_installer_click:${normalizedFormat}:${normalizedPlacement}`, {
      preferBeacon: true,
    });
  }

  function handleInstallerLinkClick(format, placement = 'download') {
    try {
      void trackInstallerClick(format, placement).catch(() => false);
    } catch {
      // Never block native anchor download navigation
    }
  }

  return {
    isEnabled,
    isOptedOut: () => isWebsiteAnalyticsOptedOut(getLocalStorage()),
    isBlockedByBrowserSignal: () => hasPrivacySignalBlocking(getNavigator()),
    setOptOut,
    sendEvent,
    trackPageView,
    trackShowcaseTab,
    trackInstallerClick,
    handleInstallerLinkClick,
  };
}

export const websiteAnalytics = createWebsiteAnalytics();
