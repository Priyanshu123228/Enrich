import { renderToString } from 'react-dom/server';
import { StaticRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import MainLayout from './components/layout/MainLayout';
import OfflineBanner from './components/common/OfflineBanner';
import WhatsAppWidget from './components/common/WhatsAppWidget';

import Home from './pages/Home';
import Services from './pages/Services';
import ServiceDetail from './pages/ServiceDetail';
import Bridal from './pages/Bridal';
import Cosmetics from './pages/Cosmetics';
import ProductDetail from './pages/ProductDetail';
import Gallery from './pages/Gallery';
import About from './pages/About';
import Contact from './pages/Contact';
import BookingWizard from './pages/booking/BookingWizard';
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsAndConditions from './pages/TermsAndConditions';
import NotFound from './pages/NotFound';

export function render(url) {
  return renderToString(
    <StaticRouter location={url}>
      <OfflineBanner />
      <AuthProvider>
        <ToastProvider>
          <Routes>
            <Route path="/" element={<MainLayout />}>
              <Route index element={<Home />} />
              <Route path="services" element={<Services />} />
              <Route path="services/:id" element={<ServiceDetail />} />
              <Route path="bridal" element={<Bridal />} />
              <Route path="cosmetics" element={<Cosmetics />} />
              <Route path="cosmetics/:id" element={<ProductDetail />} />
              <Route path="products" element={<Cosmetics />} />
              <Route path="products/:id" element={<ProductDetail />} />
              <Route path="gallery" element={<Gallery />} />
              <Route path="about" element={<About />} />
              <Route path="contact" element={<Contact />} />
              <Route path="book" element={<BookingWizard />} />
              <Route path="booking" element={<Navigate to="/book" replace />} />
              <Route path="privacy-policy" element={<PrivacyPolicy />} />
              <Route path="terms-and-conditions" element={<TermsAndConditions />} />
              <Route path="404" element={<NotFound />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
          <WhatsAppWidget />
        </ToastProvider>
      </AuthProvider>
    </StaticRouter>
  );
}
