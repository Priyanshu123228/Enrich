import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Scissors,
  Phone,
  Mail,
  MapPin,
  Clock,
  Star,
  ExternalLink,
  ChevronDown
} from 'lucide-react';
import SocialIcon from '../common/SocialIcon';
import socialService from '../../services/social.service';
import { SALON_CONFIG } from '../../config/salonConfig';

export default function Footer() {
  const [socialLinks, setSocialLinks] = useState([]);
  const [openSections, setOpenSections] = useState({
    navigation: false,
    hours: false,
    contact: false
  });

  useEffect(() => {
    let isMounted = true;
    const fetchSocial = async () => {
      try {
        const res = await socialService.getActiveSocialLinks();
        if (isMounted && res?.data) {
          const list = Array.isArray(res.data) ? res.data : res.data.data || [];
          setSocialLinks(list);
        }
      } catch {
        // Fallback links render below
      }
    };
    fetchSocial();
    return () => {
      isMounted = false;
    };
  }, []);

  const toggleSection = (key) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const getSalonStatus = () => {
    try {
      const now = new Date();
      const istTime = new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));
      const minutes = istTime.getHours() * 60 + istTime.getMinutes();
      if (minutes >= 570 && minutes < 1170) {
        return { isOpen: true, label: 'Open Now • Closes 7:30 PM' };
      }
      return {
        isOpen: false,
        label: minutes < 570 ? 'Opens Today 9:30 AM' : 'Closed • Opens 9:30 AM'
      };
    } catch {
      return { isOpen: true, label: 'Open Daily 9:30 AM – 7:30 PM' };
    }
  };

  const [status] = useState(() => getSalonStatus());
  const [currentYear] = useState(() => new Date().getFullYear());

  const fallbackSocials = [
    { platform: 'instagram', displayName: 'Instagram', url: SALON_CONFIG.contact.instagram },
    { platform: 'whatsapp', displayName: 'WhatsApp', url: SALON_CONFIG.contact.whatsapp },
    { platform: 'facebook', displayName: 'Facebook', url: SALON_CONFIG.contact.facebook },
    { platform: 'google', displayName: 'Google Profile', url: SALON_CONFIG.contact.googleMapsUrl },
    { platform: 'threads', displayName: 'Threads', url: SALON_CONFIG.contact.threads }
  ];

  const effectiveSocials = socialLinks.length > 0 ? socialLinks : fallbackSocials;

  return (
    <footer className="bg-[#F8F4ED] text-[#1C1917]/80 border-t border-[#C6A76A]/30 pt-10 sm:pt-14 pb-[calc(env(safe-area-inset-bottom,0px)+8.5rem)] md:pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">
        {/* Main Footer Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-4 md:gap-8 lg:gap-10">
          {/* Column 1: Brand Summary & Social Icons */}
          <div className="lg:col-span-4 space-y-4 pb-4 md:pb-0 border-b md:border-b-0 border-stone-200/80">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-[#900C3F] text-white flex items-center justify-center shadow-xs shrink-0">
                <Scissors className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xl font-bold tracking-tight text-[#1C1917] font-serif leading-none block">
                  Enrich <span className="text-[#900C3F] italic">Beauty</span>
                </span>
                <span className="text-[11px] font-medium tracking-wide text-stone-600 uppercase">
                  Parlour &amp; Cosmetic Clinic
                </span>
              </div>
            </div>

            <p className="text-sm text-stone-600 leading-relaxed">
              Premier beauty atelier &amp; cosmetic clinic in Sikar, Rajasthan specializing in bridal makeup, hair artistry, and clinical skincare.
            </p>

            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-white text-[#1C1917] border border-[#C6A76A]/35">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                4.9 ★ (512 Reviews)
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-white text-[#1C1917] border border-[#C6A76A]/35">
                Est. 2018 • Sikar
              </span>
            </div>

            {/* Social Icons Row */}
            <div className="flex flex-wrap gap-2 pt-1">
              {effectiveSocials.map((link) => (
                <a
                  key={link._id || link.platform}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Enrich on ${link.displayName || link.platform}`}
                  title={link.displayName || link.platform}
                  className="min-w-[44px] min-h-[44px] rounded-xl bg-white hover:bg-[#900C3F] text-[#1C1917] hover:text-white border border-[#C6A76A]/40 hover:border-[#900C3F] flex items-center justify-center transition-colors shadow-2xs"
                >
                  <SocialIcon platform={link.platform} className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Column 2: Quick Navigation (Accordion on Mobile) */}
          <div className="lg:col-span-2 border-b md:border-b-0 border-stone-200/80 pb-2 md:pb-0">
            <button
              type="button"
              onClick={() => toggleSection('navigation')}
              aria-expanded={openSections.navigation}
              className="md:hidden w-full min-h-[44px] flex items-center justify-between text-left text-xs font-bold text-[#1C1917] tracking-wider uppercase cursor-pointer"
            >
              <span>Quick Navigation</span>
              <ChevronDown
                className={`w-4 h-4 text-[#900C3F] transition-transform ${
                  openSections.navigation ? 'rotate-180' : ''
                }`}
              />
            </button>
            <h3 className="hidden md:block text-xs font-bold text-[#1C1917] tracking-wider uppercase mb-4">
              Quick Navigation
            </h3>

            <ul
              className={`${
                openSections.navigation ? 'block' : 'hidden'
              } md:block space-y-2 pb-3 md:pb-0 text-sm font-medium`}
            >
              {[
                { name: 'Home', path: '/' },
                { name: 'Services', path: '/services' },
                { name: 'Bridal Artistry', path: '/bridal' },
                { name: 'Cosmetics', path: '/cosmetics' },
                { name: 'Gallery', path: '/gallery' },
                { name: 'About Studio', path: '/about' },
                { name: 'Contact', path: '/contact' }
              ].map((item) => (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className="inline-flex items-center min-h-[36px] text-stone-700 hover:text-[#900C3F] transition-colors"
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Salon Hours (Accordion on Mobile) */}
          <div className="lg:col-span-3 border-b md:border-b-0 border-stone-200/80 pb-2 md:pb-0">
            <button
              type="button"
              onClick={() => toggleSection('hours')}
              aria-expanded={openSections.hours}
              className="md:hidden w-full min-h-[44px] flex items-center justify-between text-left text-xs font-bold text-[#1C1917] tracking-wider uppercase cursor-pointer"
            >
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#900C3F]" />
                Salon Hours
              </span>
              <ChevronDown
                className={`w-4 h-4 text-[#900C3F] transition-transform ${
                  openSections.hours ? 'rotate-180' : ''
                }`}
              />
            </button>
            <h3 className="hidden md:flex items-center gap-1.5 text-xs font-bold text-[#1C1917] tracking-wider uppercase mb-4">
              <Clock className="w-3.5 h-3.5 text-[#900C3F]" />
              <span>Salon Hours</span>
            </h3>

            <div className={`${openSections.hours ? 'block' : 'hidden'} md:block space-y-3 pb-3 md:pb-0`}>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-white text-[#1C1917] border border-[#C6A76A]/35">
                <span className={`w-2 h-2 rounded-full ${status.isOpen ? 'bg-emerald-500' : 'bg-stone-400'}`} />
                <span>{status.label}</span>
              </div>

              <div className="bg-white rounded-xl border border-[#C6A76A]/25 p-3.5 space-y-2 text-xs sm:text-sm">
                <div className="flex justify-between items-center pb-1.5 border-b border-stone-100">
                  <span className="font-semibold text-[#1C1917]">Mon – Fri</span>
                  <span className="text-stone-600">{SALON_CONFIG.hours.weekday}</span>
                </div>
                <div className="flex justify-between items-center pb-1.5 border-b border-stone-100">
                  <span className="font-semibold text-[#1C1917]">Saturday</span>
                  <span className="text-stone-600">{SALON_CONFIG.hours.saturday}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-[#1C1917]">Sunday</span>
                  <span className="text-stone-600">{SALON_CONFIG.hours.sunday}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Column 4: Contact Information (Accordion on Mobile) */}
          <div className="lg:col-span-3 border-b md:border-b-0 border-stone-200/80 pb-2 md:pb-0">
            <button
              type="button"
              onClick={() => toggleSection('contact')}
              aria-expanded={openSections.contact}
              className="md:hidden w-full min-h-[44px] flex items-center justify-between text-left text-xs font-bold text-[#1C1917] tracking-wider uppercase cursor-pointer"
            >
              <span>Contact Information</span>
              <ChevronDown
                className={`w-4 h-4 text-[#900C3F] transition-transform ${
                  openSections.contact ? 'rotate-180' : ''
                }`}
              />
            </button>
            <h3 className="hidden md:block text-xs font-bold text-[#1C1917] tracking-wider uppercase mb-4">
              Contact Information
            </h3>

            <div className={`${openSections.contact ? 'block' : 'hidden'} md:block space-y-3 pb-3 md:pb-0 text-sm`}>
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#900C3F] shrink-0 mt-1" />
                <div className="space-y-1 min-w-0">
                  <p className="text-stone-700 leading-snug text-xs sm:text-sm break-words">
                    {SALON_CONFIG.contact.address}
                  </p>
                  <a
                    href={SALON_CONFIG.contact.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#900C3F] hover:underline"
                  >
                    <span>Google Maps</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#900C3F] shrink-0" />
                <a
                  href={SALON_CONFIG.contact.phoneTel}
                  className="font-semibold text-[#1C1917] hover:text-[#900C3F] transition-colors text-xs sm:text-sm"
                >
                  {SALON_CONFIG.contact.phoneFormatted}
                </a>
              </div>

              <div className="flex items-center gap-2.5 min-w-0">
                <Mail className="w-4 h-4 text-[#900C3F] shrink-0" />
                <a
                  href={SALON_CONFIG.contact.emailMailto}
                  className="text-stone-700 hover:text-[#900C3F] font-medium break-all text-xs sm:text-sm transition-colors"
                >
                  {SALON_CONFIG.contact.email}
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Legal & Bottom Bar */}
        <div className="pt-6 border-t border-stone-200/80 flex flex-col md:flex-row justify-between items-center gap-3 text-xs text-stone-600 lg:pr-44">
          <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4 text-center sm:text-left">
            <p>© {currentYear} {SALON_CONFIG.business.name}. All rights reserved.</p>
            <div className="flex items-center gap-3">
              <Link to="/privacy-policy" className="hover:text-[#900C3F] transition-colors">
                Privacy Policy
              </Link>
              <span>•</span>
              <Link to="/terms-and-conditions" className="hover:text-[#900C3F] transition-colors">
                Terms &amp; Conditions
              </Link>
            </div>
          </div>

          <p className="text-stone-600 font-medium">Chandpol, Sikar • Rajasthan</p>
        </div>
      </div>
    </footer>
  );
}
