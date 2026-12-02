import { useEffect } from 'react';
import OfflineBanner from './components/common/OfflineBanner';
import { BrowserRouter, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import AppRoutes from './routes/AppRoutes';
import ScrollToTop from './components/common/ScrollToTop';
import CookieConsent from './components/common/CookieConsent';
import ErrorBoundary from './components/common/ErrorBoundary';
import WhatsAppWidget from './components/common/WhatsAppWidget';
import PWAInstallPrompt from './components/common/PWAInstallPrompt';
import { initAnalytics, trackPageView, trackContactAction } from './utils/analytics';

/**
 * Tracks route page views and delegated WhatsApp / Tel conversion clicks once globally.
 */
function AnalyticsTracker() {
  const location = useLocation();

  useEffect(() => {
    initAnalytics();
  }, []);

  useEffect(() => {
    trackPageView(location.pathname + location.search, document.title);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const handleGlobalClick = (e) => {
      const anchor = e.target?.closest?.('a[href]');
      if (!anchor) return;
      const href = anchor.getAttribute('href') || '';
      if (href.startsWith('https://wa.me/') || href.startsWith('https://api.whatsapp.com/')) {
        trackContactAction('whatsapp', window.location.pathname);
      } else if (href.startsWith('tel:')) {
        trackContactAction('phone', window.location.pathname);
      }
    };
    document.addEventListener('click', handleGlobalClick, { passive: true });
    return () => document.removeEventListener('click', handleGlobalClick);
  }, []);

  return null;
}

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AnalyticsTracker />
        <OfflineBanner />
        <ScrollToTop />
        <AuthProvider>
          <ToastProvider>
            <AppRoutes />
            <CookieConsent />
            <WhatsAppWidget />
            <PWAInstallPrompt />
          </ToastProvider>
        </AuthProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
