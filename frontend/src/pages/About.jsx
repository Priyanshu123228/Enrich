import { Award, Car, Clock, Compass, MapPin, MessageCircle, Phone, ShieldCheck, Users } from 'lucide-react';
import SEO from '../components/common/SEO';
import FounderAboutSection from '../components/common/FounderAboutSection';
import { SALON_CONFIG } from '../config/salonConfig';

const PARLOUR_PILLARS = [
  {
    icon: Award,
    title: 'Certified Cosmetologists',
    description: 'Every treatment is performed by trained beauty specialists using authentic salon cosmetics.'
  },
  {
    icon: Users,
    title: 'Personal Consultation',
    description: 'One-on-one skin, hair, and bridal consultation before every session for results tailored to you.'
  },
  {
    icon: ShieldCheck,
    title: 'Sanitized Parlour Standards',
    description: 'Sanitized styling tools, fresh single-use disposables, and private bridal suites for your comfort.'
  }
];

export default function About() {
  return (
    <div className="bg-[#F8F4ED] text-[#1C1917] font-sans min-h-screen">
      <SEO
        title="About Enrich Beauty Parlour & Cosmetics | Sikar"
        description="Learn about Enrich Ladies Beauty Parlor & Cosmetics in Chandpol, Sikar. Directed by Founder Anu Saini, offering bridal makeup, hair artistry, skincare, and authentic cosmetics."
        url="/about"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16 space-y-10 sm:space-y-14">
        {/* 1. Clean Editorial Page Header */}
        <header className="text-center max-w-2xl mx-auto space-y-3">
          <span className="text-xs font-bold tracking-widest text-[#900C3F] uppercase block">
            About Our Parlour
          </span>
          <h1 className="text-[30px] sm:text-4xl lg:text-5xl font-serif font-bold text-[#1C1917] tracking-tight leading-tight">
            Enrich Beauty Parlour &amp; <span className="font-normal italic text-[#900C3F]">Cosmetics</span>
          </h1>
          <p className="text-stone-600 text-sm sm:text-base leading-relaxed">
            Founded in Chandpol, Sikar under the direction of Lead Cosmetologist <strong>Anu Saini</strong>, bringing together bridal artistry, hairstyling, skincare, and curated salon cosmetics.
          </p>
        </header>

        {/* 2. Live Owner / Founder Section (Synced Directly With Admin Panel) */}
        <section aria-label="Founder and Owner Story">
          <FounderAboutSection fetchIfMissing={true} showAboutLink={false} />
        </section>

        {/* 3. Three Parlour Pillars */}
        <section aria-label="Our Parlour Promise" className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
          {PARLOUR_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="bg-white p-6 rounded-2xl border border-[#C6A76A]/30 shadow-2xs space-y-2.5 text-center md:text-left"
              >
                <div className="w-10 h-10 mx-auto md:mx-0 rounded-xl bg-[#900C3F]/10 text-[#900C3F] flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h2 className="text-base sm:text-lg font-serif font-bold text-[#1C1917]">
                  {pillar.title}
                </h2>
                <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                  {pillar.description}
                </p>
              </div>
            );
          })}
        </section>

        {/* 4. Visit Enrich in Sikar + Embedded Google Map (Direct Parlour Address) */}
        <section
          aria-label="Parlour Location and Directions"
          className="bg-white rounded-2xl border border-[#C6A76A]/30 overflow-hidden shadow-xs"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-6 p-5 sm:p-8 lg:p-10 space-y-5 min-w-0">
              <div className="space-y-1.5">
                <span className="text-xs font-bold tracking-widest text-[#900C3F] uppercase block">
                  Visit Our Parlour
                </span>
                <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#1C1917] leading-tight">
                  {SALON_CONFIG.business.name}
                </h2>
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4.5 h-4.5 text-[#900C3F] shrink-0 mt-1" />
                  <p className="text-stone-700 leading-relaxed break-words">
                    {SALON_CONFIG.contact.address}
                  </p>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-4.5 h-4.5 text-[#900C3F] shrink-0 mt-1" />
                  <p className="text-stone-700">
                    Open Daily: <strong>{SALON_CONFIG.hours.weekday}</strong>
                  </p>
                </div>

                <div className="flex items-start gap-3">
                  <Car className="w-4.5 h-4.5 text-[#900C3F] shrink-0 mt-1" />
                  <p className="text-stone-700">
                    {SALON_CONFIG.location.parkingHint}
                  </p>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="w-4.5 h-4.5 text-[#900C3F] shrink-0 mt-1" />
                  <a
                    href={SALON_CONFIG.contact.phoneTel}
                    className="font-semibold text-[#1C1917] hover:text-[#900C3F]"
                  >
                    {SALON_CONFIG.contact.phoneFormatted}
                  </a>
                </div>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row flex-wrap gap-3">
                <a
                  href="https://wa.me/919667900313?text=Hi%20Enrich%20Salon,%20I%20would%20like%20to%20book%20an%20appointment."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-xs transition-colors"
                >
                  <MessageCircle className="w-4 h-4 fill-current shrink-0" />
                  <span>Book on WhatsApp</span>
                </a>

                <a
                  href={SALON_CONFIG.location.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#900C3F] hover:bg-[#750932] text-white rounded-xl text-sm font-semibold transition-colors shadow-xs"
                >
                  <Compass className="w-4 h-4 shrink-0" />
                  <span>Get Directions</span>
                </a>

                <a
                  href={SALON_CONFIG.contact.phoneTel}
                  className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-white hover:bg-stone-50 text-[#1C1917] border border-[#C6A76A]/50 rounded-xl text-sm font-semibold transition-colors shadow-2xs"
                >
                  <Phone className="w-4 h-4 text-[#900C3F] shrink-0" />
                  <span>Call Parlour</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-6 bg-stone-100 border-t lg:border-t-0 lg:border-l border-stone-200/80 h-[260px] sm:h-[320px] lg:h-auto lg:min-h-[360px]">
              <iframe
                title="Enrich Ladies Beauty Parlor & Cosmetics — First Floor, Sharda Heights, Chandpol, Sikar Map"
                src={SALON_CONFIG.location.mapEmbedUrl}
                className="w-full h-full border-0"
                allowFullScreen=""
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
