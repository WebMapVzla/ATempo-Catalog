export const COOKIE_CONSENT_STORAGE_KEY = 'atempo_cookie_consent_v1';
export const COOKIE_POLICY_VERSION = '2026.1';

export interface CookieConsentPreferences {
  version: string;
  updatedAt: string;
  essential: true;
  analytics: boolean;
  marketing: boolean;
}

const VALID_GA4_REGEX = /^G-[A-Z0-9]{6,16}$/;
const VALID_META_PIXEL_REGEX = /^\d{8,20}$/;

interface WindowWithTrackers extends Window {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  fbq?: ((...args: unknown[]) => void) & {
    callMethod?: (...args: unknown[]) => void;
    queue?: unknown[][];
    push?: (...args: unknown[]) => void;
    loaded?: boolean;
    version?: string;
  };
  _fbq?: unknown;
}

let gaLoadedId: string | null = null;
let metaPixelLoadedId: string | null = null;

function readValidatedEnvIds(): { gaId: string | null; metaPixelId: string | null } {
  const rawGa = (import.meta.env.VITE_GA_MEASUREMENT_ID as string | undefined)?.trim() ?? '';
  const rawPixel = (import.meta.env.VITE_META_PIXEL_ID as string | undefined)?.trim() ?? '';

  return {
    gaId: VALID_GA4_REGEX.test(rawGa) ? rawGa : null,
    metaPixelId: VALID_META_PIXEL_REGEX.test(rawPixel) ? rawPixel : null,
  };
}

export function getConfiguredTrackerStatus(): {
  hasGa4Configured: boolean;
  hasMetaPixelConfigured: boolean;
} {
  const { gaId, metaPixelId } = readValidatedEnvIds();
  return {
    hasGa4Configured: gaId !== null,
    hasMetaPixelConfigured: metaPixelId !== null,
  };
}

export function loadCookieConsent(): CookieConsentPreferences | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      parsed.version !== COOKIE_POLICY_VERSION ||
      parsed.essential !== true ||
      typeof parsed.analytics !== 'boolean' ||
      typeof parsed.marketing !== 'boolean' ||
      typeof parsed.updatedAt !== 'string'
    ) {
      return null;
    }

    return {
      version: COOKIE_POLICY_VERSION,
      updatedAt: parsed.updatedAt,
      essential: true,
      analytics: parsed.analytics,
      marketing: parsed.marketing,
    };
  } catch {
    return null;
  }
}

export function saveCookieConsent(selection: {
  analytics: boolean;
  marketing: boolean;
}): CookieConsentPreferences {
  const prefs: CookieConsentPreferences = {
    version: COOKIE_POLICY_VERSION,
    updatedAt: new Date().toISOString(),
    essential: true,
    analytics: Boolean(selection.analytics),
    marketing: Boolean(selection.marketing),
  };

  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(COOKIE_CONSENT_STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // Ignore storage quota errors gracefully while still applying in-memory preference
    }
  }

  applyConsentToTrackers(prefs);
  return prefs;
}

function loadGoogleAnalytics(gaId: string): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const win = window as WindowWithTrackers;

  if (!win.dataLayer) {
    win.dataLayer = [];
  }
  if (!win.gtag) {
    win.gtag = function gtag(...args: unknown[]) {
      win.dataLayer?.push(args);
    };
  }

  if (gaLoadedId !== gaId) {
    const existingScript = document.querySelector<HTMLScriptElement>(
      `script[data-atempo-tracker="ga4"]`
    );
    if (!existingScript) {
      const script = document.createElement('script');
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
      script.dataset.atempoTracker = 'ga4';
      document.head.appendChild(script);
    }
    win.gtag('js', new Date());
    win.gtag('config', gaId, { anonymize_ip: true });
    gaLoadedId = gaId;
  }

  win.gtag('consent', 'update', {
    analytics_storage: 'granted',
  });
}

function disableGoogleAnalytics(): void {
  if (typeof window === 'undefined') return;
  const win = window as WindowWithTrackers;
  if (typeof win.gtag === 'function') {
    win.gtag('consent', 'update', {
      analytics_storage: 'denied',
    });
  }
}

function loadMetaPixel(pixelId: string): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const win = window as WindowWithTrackers;

  if (!win.fbq) {
    const fbqFn: NonNullable<WindowWithTrackers['fbq']> = (...args: unknown[]) => {
      if (fbqFn.callMethod) {
        fbqFn.callMethod(...args);
      } else {
        fbqFn.queue?.push(args);
      }
    };
    fbqFn.push = fbqFn;
    fbqFn.loaded = true;
    fbqFn.version = '2.0';
    fbqFn.queue = [];
    win.fbq = fbqFn;
    win._fbq = fbqFn;
  }

  if (metaPixelLoadedId !== pixelId) {
    const existingScript = document.querySelector<HTMLScriptElement>(
      `script[data-atempo-tracker="meta-pixel"]`
    );
    if (!existingScript) {
      const script = document.createElement('script');
      script.async = true;
      script.src = 'https://connect.facebook.net/en_US/fbevents.js';
      script.dataset.atempoTracker = 'meta-pixel';
      document.head.appendChild(script);
    }
    win.fbq('consent', 'grant');
    win.fbq('init', pixelId);
    win.fbq('track', 'PageView');
    metaPixelLoadedId = pixelId;
  } else {
    win.fbq('consent', 'grant');
  }
}

function disableMetaPixel(): void {
  if (typeof window === 'undefined') return;
  const win = window as WindowWithTrackers;
  if (typeof win.fbq === 'function') {
    win.fbq('consent', 'revoke');
  }
}

/**
 * Compuerta estricta de consentimiento (Opt-In):
 * Solo inyecta y activa Google Analytics 4 o Meta Pixel si el usuario otorgó permiso
 * explícito para esa categoría y el ID público está configurado con formato válido.
 */
export function applyConsentToTrackers(prefs: CookieConsentPreferences | null): void {
  const { gaId, metaPixelId } = readValidatedEnvIds();

  if (prefs?.analytics && gaId) {
    loadGoogleAnalytics(gaId);
  } else {
    disableGoogleAnalytics();
  }

  if (prefs?.marketing && metaPixelId) {
    loadMetaPixel(metaPixelId);
  } else {
    disableMetaPixel();
  }
}
