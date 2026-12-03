import { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import {
  Home,
  Scissors,
  CalendarCheck,
  Film,
  Sparkles,
  MessageCircle,
  PhoneCall,
  X,
  ArrowRight
} from 'lucide-react';
import { SALON_CONFIG } from '../../config/salonConfig';
import { trackContactAction } from '../../utils/analytics';

/**
 * MobileQuickActionBar / Unified Mobile Bottom Navigation + Booking Bottom Sheet
 *
 * Single consolidated fixed navigation bar on mobile (< md) with:
 * - Warm ivory frosted-glass bar & royal burgundy (#900C3F) active states
 * - Five core destinations: Home, Services, Book (opens bottom sheet), Gallery, Bridal
 * - Mobile safe-area inset clearance
 */
export default function MobileQuickActionBar() {
  const location = useLocation();
  const [isBookSheetOpen, setIsBookSheetOpen] = useState(false);

  // Close sheet on route change
  useEffect(() => {
    setIsBookSheetOpen(false);
  }, [location.pathname, location.hash]);

  // Close sheet on Escape key
  useEffect(() => {
    if (!isBookSheetOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setIsBookSheetOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isBookSheetOpen]);

  // Hide only on admin panel routes
  if (location.pathname.startsWith('/admin')) {
    return null;
  }

  const pathname = location.pathname;
  const hash = location.hash;

  const handleHomeClick = (e) => {
    setIsBookSheetOpen(false);
    if (pathname === '/' && !hash) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleBridalClick = (e) => {
    setIsBookSheetOpen(false);
    if (pathname === '/') {
      e.preventDefault();
      const el = document.getElementById('bridal');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        window.history.replaceState(null, '', '#bridal');
      }
    }
  };

  const whatsappBookUrl = `${SALON_CONFIG.contact.whatsapp}?text=${encodeURIComponent(
    'Namaste Enrich Salon! I would like to book an appointment. Please share available slots.'
  )}`;

  const navItems = [
    {
      id: 'home',
      label: 'Home',
      icon: Home,
      to: '/',
      onClick: handleHomeClick,
      isActive: pathname === '/' && !hash && !isBookSheetOpen
    },
    {
      id: 'services',
      label: 'Services',
      icon: Scissors,
      to: '/services',
      isActive: pathname.startsWith('/services') && !isBookSheetOpen
    },
    {
      id: 'book',
      label: 'Book',
      icon: CalendarCheck,
      isCenterCTA: true,
      isActive: isBookSheetOpen || pathname.startsWith('/book')
    },
    {
      id: 'gallery',
      label: 'Gallery',
      icon: Film,
      to: '/gallery',
      isActive: pathname.startsWith('/gallery') && !isBookSheetOpen
    },
    {
      id: 'bridal',
      label: 'Bridal',
      icon: Sparkles,
      to: pathname === '/' ? '#bridal' : '/bridal',
      onClick: handleBridalClick,
      isActive: (pathname.startsWith('/bridal') || (pathname === '/' && hash === '#bridal')) && !isBookSheetOpen
    }
  ];

  return (
    <>
      {/* Accessible Booking Bottom Sheet */}
      {isBookSheetOpen && (
        <div
          className="fixed inset-0 z-50 md:hidden flex items-end justify-center bg-[#1C1917]/55 backdrop-blur-xs animate-in fade-in duration-150"
          role="dialog"
          aria-modal="true"
          aria-labelledby="mobile-book-sheet-title"
          onClick={() => setIsBookSheetOpen(false)}
        >
          <div
            className="w-full max-w-md bg-[#F8F4ED] border-t border-[#C6A76A]/45 rounded-t-3xl px-5 pt-4 pb-[calc(env(safe-area-inset-bottom,0px)+1.5rem)] shadow-2xl space-y-4 animate-in slide-in-from-bottom-4 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drag Handle & Header */}
            <div className="w-10 h-1 rounded-full bg-stone-300 mx-auto" aria-hidden="true" />
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 id="mobile-book-sheet-title" className="text-xl font-serif font-bold text-[#1C1917]">
                  Book Appointment
                </h2>
                <p className="text-xs text-stone-600 mt-0.5">
                  Enrich Ladies Beauty Parlor · Sharda Heights, Sikar ({SALON_CONFIG.hours.monSat})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsBookSheetOpen(false)}
                className="min-w-[44px] min-h-[44px] rounded-full bg-white border border-stone-200 text-[#1C1917] flex items-center justify-center hover:bg-stone-100 cursor-pointer"
                aria-label="Close booking options"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Primary Actions */}
            <div className="space-y-2.5">
              <a
                href={whatsappBookUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  trackContactAction('whatsapp');
                  setIsBookSheetOpen(false);
                }}
                className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition-colors"
              >
                <MessageCircle className="w-4.5 h-4.5 fill-current shrink-0" />
                <span>Book on WhatsApp</span>
              </a>

              <a
                href={`tel:+91${SALON_CONFIG.contact.phone.replace(/\s+/g, '')}`}
                onClick={() => {
                  trackContactAction('call');
                  setIsBookSheetOpen(false);
                }}
                className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-white hover:bg-stone-50 text-[#1C1917] border border-[#C6A76A]/50 font-semibold text-sm flex items-center justify-center gap-2 shadow-2xs transition-colors"
              >
                <PhoneCall className="w-4 h-4 text-[#900C3F] shrink-0" />
                <span>Call {SALON_CONFIG.contact.phoneFormatted}</span>
              </a>

              <Link
                to="/book"
                onClick={() => setIsBookSheetOpen(false)}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl text-[#900C3F] hover:bg-[#900C3F]/8 font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors"
              >
                <span>Choose Service &amp; Preferred Slot Online</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Unified Bottom Navigation Bar */}
      <nav
        aria-label="Mobile Bottom Navigation"
        className="fixed bottom-0 left-0 right-0 z-40 md:hidden bg-[#F8F4ED]/95 backdrop-blur-xl border-t border-[#C6A76A]/35 shadow-[0_-4px_20px_rgba(28,25,23,0.08)] px-2 pt-1.5 pb-[calc(env(safe-area-inset-bottom,0px)+0.25rem)] select-none"
      >
        <div className="max-w-md mx-auto grid grid-cols-5 items-center gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = item.isActive;

            if (item.isCenterCTA) {
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setIsBookSheetOpen((prev) => !prev)}
                  className={`min-h-[44px] flex flex-col items-center justify-center px-2 py-1.5 rounded-xl font-bold text-xs transition-all duration-150 cursor-pointer active:scale-95 shadow-sm ${
                    active
                      ? 'bg-[#750932] text-white ring-2 ring-[#C6A76A]/60'
                      : 'bg-[#900C3F] hover:bg-[#750932] text-white'
                  }`}
                  aria-label="Book Appointment Options"
                  aria-expanded={isBookSheetOpen}
                >
                  <Icon className="w-4.5 h-4.5 stroke-[2.2] shrink-0" />
                  <span className="text-[11px] tracking-tight mt-0.5 leading-none">{item.label}</span>
                </button>
              );
            }

            return (
              <Link
                key={item.id}
                to={item.to}
                onClick={item.onClick}
                className={`min-h-[44px] flex flex-col items-center justify-center py-1 px-1 rounded-xl transition-all duration-150 cursor-pointer active:scale-95 ${
                  active
                    ? 'bg-[#900C3F]/10 text-[#900C3F] font-bold'
                    : 'text-[#1C1917]/70 hover:text-[#900C3F]'
                }`}
                aria-label={item.label}
                aria-current={active ? 'page' : undefined}
              >
                <Icon
                  className={`w-4.5 h-4.5 shrink-0 ${
                    active ? 'stroke-[2.3] text-[#900C3F]' : 'stroke-[1.8]'
                  }`}
                />
                <span className="text-[11px] tracking-tight mt-0.5 leading-none">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
