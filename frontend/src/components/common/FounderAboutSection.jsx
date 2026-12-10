import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { mediaService } from '../../services/media.service';
import { SALON_CONFIG } from '../../config/salonConfig';
import {
  DEFAULT_AVATAR_PLACEHOLDER,
  handleImageError,
  resolveImageUrl
} from '../../utils/imageUrl';

export default function FounderAboutSection({
  ownerProfile: initialOwnerProfile = null,
  fetchIfMissing = true,
  showAboutLink = true
}) {
  const [ownerProfile, setOwnerProfile] = useState(initialOwnerProfile);

  useEffect(() => {
    if (initialOwnerProfile) {
      setOwnerProfile(initialOwnerProfile);
    }
  }, [initialOwnerProfile]);

  useEffect(() => {
    if (initialOwnerProfile || !fetchIfMissing) return undefined;

    let isMounted = true;
    async function loadOwnerProfile() {
      try {
        const res = await mediaService.getOwnerPhoto();
        if (!isMounted) return;
        const data = res?.data;
        if (data && (data.url || data.title || data.description)) {
          setOwnerProfile(data);
        }
      } catch (err) {
        console.warn('Could not load owner profile:', err);
      }
    }

    loadOwnerProfile();
    return () => {
      isMounted = false;
    };
  }, [initialOwnerProfile, fetchIfMissing]);

  const customParagraphs = useMemo(() => {
    if (!ownerProfile?.description || typeof ownerProfile.description !== 'string') {
      return [];
    }
    return ownerProfile.description
      .split(/\r?\n+/)
      .map((p) => p.trim())
      .filter(Boolean);
  }, [ownerProfile?.description]);

  return (
    <div className="bg-white rounded-2xl border border-[#C6A76A]/30 p-5 sm:p-10 lg:p-12 shadow-xs">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Editorial Portrait + Below-Photo Identity */}
        <div className="lg:col-span-5 flex flex-col items-center lg:items-start">
          <div
            className="w-full max-w-sm aspect-[4/5] rounded-2xl overflow-hidden bg-stone-100 select-none"
            onContextMenu={(e) => e.preventDefault()}
          >
            <img
              src={resolveImageUrl(
                ownerProfile?.url || DEFAULT_AVATAR_PLACEHOLDER,
                DEFAULT_AVATAR_PLACEHOLDER
              )}
              alt="Anu Saini - Founder & Lead Cosmetologist at Enrich Beauty Parlour & Cosmetics Sikar"
              loading="lazy"
              draggable={false}
              onContextMenu={(e) => e.preventDefault()}
              onError={(e) => handleImageError(e, DEFAULT_AVATAR_PLACEHOLDER)}
              className="w-full h-full object-cover object-top select-none"
            />
          </div>

          <div className="mt-4 text-center lg:text-left">
            <h3 className="text-xl font-serif font-bold text-[#1C1917]">Anu Saini</h3>
            <p className="text-sm font-medium text-[#900C3F] mt-0.5">
              Founder &amp; Lead Cosmetologist
            </p>
          </div>
        </div>

        {/* Founder Bio & About Editorial */}
        <div className="lg:col-span-7 space-y-5 text-left">
          <div className="space-y-2">
            <span className="text-xs font-bold tracking-widest text-[#900C3F] uppercase block">
              About Us · Meet the Founder
            </span>
            <h2 className="text-[26px] sm:text-4xl font-serif font-bold text-[#1C1917] tracking-tight leading-tight">
              {ownerProfile?.title || 'Crafting Confidence, Redefining Elegance'}
            </h2>
          </div>

          <div className="text-stone-600 text-sm sm:text-base leading-relaxed space-y-3">
            {customParagraphs.length > 0 ? (
              customParagraphs.map((paragraph, pIdx) => <p key={pIdx}>{paragraph}</p>)
            ) : (
              <>
                <p>
                  Established in Sikar in {SALON_CONFIG.business.establishedYear}, Enrich Ladies Beauty Parlor &amp; Cosmetics brings personalized bridal makeup, hair aesthetics, and targeted skincare together under one roof.
                </p>
                <p>
                  Guided by Lead Cosmetologist Anu Saini, every session is tailored to your skin type, hair health, and occasion — delivered using sanitized tools, clean disposables, and authentic salon cosmetics.
                </p>
              </>
            )}
          </div>

          {/* Clean Editorial Parlour Highlights */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-[#C6A76A]/30">
            <div className="py-1">
              <span className="block font-serif font-bold text-sm sm:text-base text-[#1C1917]">
                Bridal &amp; Occasion Artistry
              </span>
              <span className="text-xs text-stone-600 leading-snug block mt-0.5">
                Customized HD, airbrush &amp; royal draping
              </span>
            </div>
            <div className="py-1">
              <span className="block font-serif font-bold text-sm sm:text-base text-[#1C1917]">
                Skin &amp; Hair Care
              </span>
              <span className="text-xs text-stone-600 leading-snug block mt-0.5">
                Tailored facials, keratin &amp; scalp rituals
              </span>
            </div>
            <div className="py-1">
              <span className="block font-serif font-bold text-sm sm:text-base text-[#1C1917]">
                Curated Cosmetics
              </span>
              <span className="text-xs text-stone-600 leading-snug block mt-0.5">
                Authentic salon-grade beauty essentials
              </span>
            </div>
          </div>

          {/* Primary Consultation CTA + Optional About Story Link */}
          <div className="pt-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <a
              href="https://wa.me/919667900313?text=Hi%20Anu%20Saini%2C%20I%20would%20like%20to%20schedule%20a%20consultation%20at%20Enrich%20Sikar."
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-sm transition-colors w-full sm:w-auto"
            >
              <MessageCircle className="w-4 h-4 fill-current shrink-0" />
              <span>Book Consultation with Anu Saini</span>
            </a>
            {showAboutLink && (
              <Link
                to="/about"
                className="min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#F8F4ED] hover:bg-stone-100 text-[#900C3F] border border-[#C6A76A]/50 text-sm font-semibold transition-colors w-full sm:w-auto"
              >
                <span>About Our Parlour</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
