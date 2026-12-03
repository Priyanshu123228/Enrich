import { useEffect, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import SocialIcon from './common/SocialIcon';
import socialService from '../services/social.service';
import { SALON_CONFIG } from '../config/salonConfig';
import { getOptimizedImageUrl, resolveImageUrl, handleImageError, DEFAULT_SALON_PLACEHOLDER } from '../utils/imageUrl';

const FALLBACK_SOCIAL_LINKS = [
  {
    platform: 'instagram',
    displayName: 'Instagram',
    handle: '@enrich_beauty25',
    url: SALON_CONFIG.contact.instagram
  },
  {
    platform: 'whatsapp',
    displayName: 'WhatsApp',
    handle: '+91 96679 00313',
    url: SALON_CONFIG.contact.whatsapp
  },
  {
    platform: 'facebook',
    displayName: 'Facebook',
    handle: 'Enrich Parlour Sikar',
    url: SALON_CONFIG.contact.facebook
  },
  {
    platform: 'google',
    displayName: 'Google Profile',
    handle: '4.9 ★ Reviews',
    url: SALON_CONFIG.contact.googleMapsUrl
  },
  {
    platform: 'threads',
    displayName: 'Threads',
    handle: '@enrich_beauty25',
    url: SALON_CONFIG.contact.threads
  }
];

const INSTAGRAM_PREVIEW_MEDIA = [
  {
    id: 'ig_preview_1',
    title: 'Caramel Balayage & Keratin',
    url: 'https://res.cloudinary.com/dzahy6r3o/image/upload/v1792227109/enrich/direct_uploads/arg8v55hqkviehqtnnla.jpg'
  },
  {
    id: 'ig_preview_2',
    title: 'Chrome Ombre Nail Art',
    url: 'https://res.cloudinary.com/dzahy6r3o/image/upload/v1792227133/enrich/direct_uploads/kd6tsvhna4fisdod4o43.jpg'
  },
  {
    id: 'ig_preview_3',
    title: 'Pastel Double-Veil Bridal Look',
    url: 'https://res.cloudinary.com/dzahy6r3o/image/upload/v1792227096/enrich/direct_uploads/xtesfwcvix3ahpjwbyls.jpg'
  },
  {
    id: 'ig_preview_4',
    title: 'Soft Glam Rajputana Bridal',
    url: 'https://res.cloudinary.com/dzahy6r3o/image/upload/v1792227056/enrich/direct_uploads/irxsb86saihhpru4s5i6.jpg'
  }
];

/**
 * Compact SocialMediaSection
 *
 * Preserves Instagram, WhatsApp, Facebook, Google Business Profile & Threads links
 * with accessible labels and a compact existing-media Instagram strip.
 */
export default function SocialMediaSection() {
  const [socialLinks, setSocialLinks] = useState(FALLBACK_SOCIAL_LINKS);

  useEffect(() => {
    let isMounted = true;
    const fetchSocialLinks = async () => {
      try {
        const res = await socialService.getActiveSocialLinks();
        const list = Array.isArray(res?.data) ? res.data : res?.data?.data || [];
        if (isMounted && list.length > 0) {
          // Ensure Google & Threads remain included if backend omitted them
          const merged = [...list];
          FALLBACK_SOCIAL_LINKS.forEach((fb) => {
            if (!merged.some((item) => item.platform?.toLowerCase() === fb.platform)) {
              merged.push(fb);
            }
          });
          setSocialLinks(merged);
        }
      } catch (err) {
        console.warn('Social media links fallback active:', err?.message || err);
      }
    };

    fetchSocialLinks();
    return () => {
      isMounted = false;
    };
  }, []);

  const instagramUrl =
    socialLinks.find((l) => l.platform?.toLowerCase() === 'instagram')?.url ||
    SALON_CONFIG.contact.instagram;

  return (
    <section
      id="social-journey"
      aria-label="Connect with Enrich Beauty Parlour on social media"
      className="bg-[#F8F4ED] text-[#1C1917] py-10 sm:py-16 lg:py-20 border-t border-stone-200/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-xl">
            <span className="text-xs font-bold text-[#900C3F] uppercase tracking-widest block">
              Follow Enrich
            </span>
            <h2 className="text-[26px] sm:text-4xl font-serif font-bold text-[#1C1917] tracking-tight leading-tight">
              Connect With Our Studio
            </h2>
            <p className="text-sm text-stone-600">
              Daily bridal transformations, beauty tips, and client stories on Instagram and across our channels.
            </p>
          </div>

          {/* Compact Accessible Social Buttons */}
          <div className="flex flex-wrap items-center gap-2.5">
            {socialLinks.map((link) => {
              const label = link.displayName || link.platform;
              return (
                <a
                  key={link._id || link.platform}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Visit Enrich on ${label}`}
                  title={`${label}${link.handle ? ` (${link.handle})` : ''}`}
                  className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-[#900C3F] text-[#1C1917] hover:text-white border border-[#C6A76A]/40 hover:border-[#900C3F] text-xs sm:text-sm font-semibold shadow-2xs transition-colors group"
                >
                  <SocialIcon platform={link.platform} className="w-4 h-4 shrink-0" />
                  <span>{label}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100 shrink-0" />
                </a>
              );
            })}
          </div>
        </div>

        {/* Small Instagram Preview Strip using Existing Salon Media */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          {INSTAGRAM_PREVIEW_MEDIA.map((photo) => (
            <a
              key={photo.id}
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`View ${photo.title} on Instagram`}
              className="group relative aspect-square rounded-2xl overflow-hidden bg-stone-100 border border-[#C6A76A]/30 shadow-2xs"
            >
              <img
                src={getOptimizedImageUrl(resolveImageUrl(photo.url, DEFAULT_SALON_PLACEHOLDER), { width: 420 })}
                alt={photo.title}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
                onError={(e) => handleImageError(e, DEFAULT_SALON_PLACEHOLDER)}
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors flex items-end p-3">
                <span className="opacity-0 group-hover:opacity-100 transition-opacity text-xs font-semibold text-white bg-black/60 px-2.5 py-1 rounded-full">
                  @enrich_beauty25
                </span>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
