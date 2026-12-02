/**
 * Privacy-friendly, lightweight Event & Analytics Tracker
 * Supports Google Analytics 4 (VITE_GA_MEASUREMENT_ID), Google Tag Manager (dataLayer),
 * and CustomEvent dispatching without blocking if unconfigured.
 */

let analyticsInitialized = false;

export const initAnalytics = () => {
  if (analyticsInitialized || typeof window === 'undefined' || typeof document === 'undefined') {
    return;
  }
  analyticsInitialized = true;

  const gaId = typeof import.meta !== 'undefined'
    ? import.meta.env?.VITE_GA_MEASUREMENT_ID?.trim()
    : '';
  if (!gaId) return;

  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag !== 'function') {
    window.gtag = function gtag() {
      window.dataLayer.push(arguments);
    };
  }
  window.gtag('js', new Date());
  window.gtag('config', gaId, { send_page_view: false });

  if (!document.querySelector(`script[src*="gtag/js?id=${gaId}"]`)) {
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
    document.head.appendChild(script);
  }
};

export const trackEvent = (eventName, params = {}) => {
  if (typeof window === 'undefined') return;

  const payload = {
    ...params,
    timestamp: new Date().toISOString(),
    path: window.location.pathname
  };

  if (typeof window.gtag === 'function') {
    try {
      window.gtag('event', eventName, payload);
    } catch {
      // Ignore tracker error in production
    }
  }

  if (Array.isArray(window.dataLayer)) {
    try {
      window.dataLayer.push({ event: eventName, ...payload });
    } catch {
      // Ignore
    }
  }

  try {
    const customEvent = new CustomEvent('enrich:analytics', {
      detail: { event: eventName, ...payload }
    });
    window.dispatchEvent(customEvent);
  } catch {
    // Ignore
  }

  if (import.meta.env.DEV) {
    console.debug(`[Analytics] ${eventName}`, payload);
  }
};

export const trackPageView = (path = window.location.pathname, title = document.title) => {
  trackEvent('page_view', { page_location: path, page_title: title });
};

export const trackBookingClick = (serviceTitle, category) => {
  trackEvent('booking_intent', {
    service_name: serviceTitle,
    category
  });
};

export const trackContactAction = (channel, sourcePath) => {
  trackEvent('contact_channel_click', {
    channel,
    ...(sourcePath ? { source_path: sourcePath } : {})
  });
};

export default {
  initAnalytics,
  trackEvent,
  trackPageView,
  trackBookingClick,
  trackContactAction
};
