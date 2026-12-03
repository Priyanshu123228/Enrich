import SEO from '../components/common/SEO';
import BridalShowcase, { ALL_BRIDAL_PHOTOS } from '../components/bridal/BridalShowcase';
import {
  resolveImageUrl,
  getOptimizedImageUrl,
  handleImageError,
  DEFAULT_SALON_PLACEHOLDER,
  DEFAULT_AVATAR_PLACEHOLDER
} from '../utils/imageUrl';
import { useState, useEffect, useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { serviceService } from '../services/service.service';
import { mediaService } from '../services/media.service';
import { SALON_CONFIG, findServiceFallback } from '../config/salonConfig';
import ServiceCard from '../components/services/ServiceCard';
import PhotoLightbox from '../components/gallery/PhotoLightbox';
import VideoModal from '../components/gallery/VideoModal';
import BeforeAfterSlider from '../components/gallery/BeforeAfterSlider';
import SocialMediaSection from '../components/SocialMediaSection';
import GoogleReviews from '../components/GoogleReviews';
import HomeReelsSection from '../components/HomeReelsSection';
import { CardSkeleton } from '../components/common/SkeletonLoader';
import {
  ArrowRight,
  MapPin,
  Sparkles,
  Phone,
  MessageCircle,
  Star,
  Clock,
  Check,
  X,
  ShieldCheck,
  Car,
  Compass
} from 'lucide-react';

const SIGNATURE_SERVICE_SLUGS = [
  'bridal-makeup-in-sikar',
  'bridal-hairstyle-in-sikar',
  'hydrafacial-in-sikar',
  'keratin-treatment-in-sikar',
  'party-makeup-near-me-in-sikar',
  'manicure',
  'pedicure',
  'massage-spa-services'
];

const CURATED_STUDIO_FALLBACK_PHOTOS = [
  {
    _id: 'cur_interior',
    title: 'Modern Parlour Styling Suite',
    category: 'Interior',
    type: 'photo',
    url: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1000&q=80',
    thumbnail: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=600&q=80'
  },
  {
    _id: 'cur_hair_color',
    title: 'Dimensional Caramel Balayage',
    category: 'Hair',
    type: 'photo',
    url: 'https://res.cloudinary.com/dzahy6r3o/image/upload/v1792227109/enrich/direct_uploads/arg8v55hqkviehqtnnla.jpg',
    thumbnail: 'https://res.cloudinary.com/dzahy6r3o/image/upload/f_auto,q_auto:good,w_600,c_limit/v1792227109/enrich/direct_uploads/arg8v55hqkviehqtnnla.jpg'
  },
  {
    _id: 'cur_nails',
    title: 'Custom Gel Nail & Ombre Art',
    category: 'Nails',
    type: 'photo',
    url: 'https://res.cloudinary.com/dzahy6r3o/image/upload/v1792227133/enrich/direct_uploads/kd6tsvhna4fisdod4o43.jpg',
    thumbnail: 'https://res.cloudinary.com/dzahy6r3o/image/upload/f_auto,q_auto:good,w_600,c_limit/v1792227133/enrich/direct_uploads/kd6tsvhna4fisdod4o43.jpg'
  },
  {
    _id: 'cur_hydrafacial',
    title: 'Clinical Hydrafacial Ritual',
    category: 'Skin',
    type: 'photo',
    url: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=900&q=80',
    thumbnail: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=600&q=80'
  },
  {
    _id: 'cur_manicure',
    title: 'Luxury Nail & Cuticle Care',
    category: 'Nails',
    type: 'photo',
    url: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&w=900&q=80',
    thumbnail: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&w=600&q=80'
  },
  {
    _id: 'cur_hair_spa',
    title: 'Silk Keratin & Blowout Finish',
    category: 'Hair',
    type: 'photo',
    url: 'https://images.unsplash.com/photo-1580618672591-eb180b1a973f?auto=format&fit=crop&w=900&q=80',
    thumbnail: 'https://images.unsplash.com/photo-1580618672591-eb180b1a973f?auto=format&fit=crop&w=600&q=80'
  }
];

function HomeGalleryCard({ item, onOpenPhoto }) {
  const rawUrl = item.url || item.thumbnail || '';
  const thumbSrc = getOptimizedImageUrl(resolveImageUrl(rawUrl, DEFAULT_SALON_PLACEHOLDER), { width: 560 });

  return (
    <button
      type="button"
      onClick={() => onOpenPhoto(item)}
      className="group relative bg-white rounded-2xl border border-[#C6A76A]/30 overflow-hidden shadow-2xs hover:shadow-md transition-all duration-200 flex flex-col text-left cursor-pointer"
      aria-label={`View ${item.title || 'salon work'} in fullscreen`}
    >
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-stone-100">
        <img
          src={thumbSrc}
          alt={item.title || 'Enrich Salon Portfolio'}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
          onError={(e) => handleImageError(e, DEFAULT_SALON_PLACEHOLDER)}
        />
      </div>
      <div className="px-3 py-2.5 sm:px-4 sm:py-3 border-t border-stone-100 w-full">
        <h3 className="font-serif font-semibold text-xs sm:text-sm text-[#1C1917] group-hover:text-[#900C3F] transition-colors line-clamp-1">
          {item.title || 'Enrich Studio Portfolio'}
        </h3>
      </div>
    </button>
  );
}

export default function Home() {
  const [services, setServices] = useState(() => SALON_CONFIG.defaultServices || []);
  const [mediaItems, setMediaItems] = useState(() => {
    const def = SALON_CONFIG.defaultMedia || {};
    const defAll = [...(def.photos || []), ...(def.videos || []), ...(def.transformations || [])];
    return { ...def, all: defAll };
  });

  const [activeServiceCategory, setActiveServiceCategory] = useState('All');
  const [selectedService, setSelectedService] = useState(null);
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [activeVideo, setActiveVideo] = useState(null);
  const [heroPhotoUrl, setHeroPhotoUrl] = useState('');
  const [ownerProfile, setOwnerProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const location = useLocation();

  useEffect(() => {
    if (location.hash === '#bridal') {
      const timer = setTimeout(() => {
        document.getElementById('bridal')?.scrollIntoView({ behavior: 'smooth' });
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [location.hash]);

  // Close Service Details modal/sheet on Escape
  useEffect(() => {
    if (!selectedService) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setSelectedService(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedService]);

  useEffect(() => {
    let isMounted = true;

    async function loadHomepageData() {
      try {
        const [servicesRes, mediaRes, heroRes, ownerRes, allVideosRes] = await Promise.allSettled([
          serviceService.getAllServices({ limit: 50 }),
          mediaService.getFeaturedMedia(),
          mediaService.getHeroPhoto(),
          mediaService.getOwnerPhoto(),
          mediaService.getGalleryMedia({ type: 'video', limit: 20 })
        ]);

        if (!isMounted) return;

        if (heroRes?.status === 'fulfilled' && heroRes.value?.data?.url) {
          setHeroPhotoUrl(heroRes.value.data.url);
        }

        if (ownerRes?.status === 'fulfilled' && ownerRes.value?.data?.url) {
          setOwnerProfile(ownerRes.value.data);
        }

        if (servicesRes.status === 'fulfilled' && servicesRes.value?.data?.services?.length > 0) {
          setServices(servicesRes.value.data.services.filter((s) => s.isActive !== false));
        } else if (servicesRes.status === 'fulfilled' && Array.isArray(servicesRes.value?.data) && servicesRes.value.data.length > 0) {
          setServices(servicesRes.value.data.filter((s) => s.isActive !== false));
        } else {
          setServices(SALON_CONFIG.defaultServices);
        }

        const def = SALON_CONFIG.defaultMedia || {};
        const defAll = [...(def.photos || []), ...(def.videos || []), ...(def.transformations || [])];
        let loadedMedia = null;

        let fullVideoReels = [];
        if (allVideosRes?.status === 'fulfilled' && allVideosRes.value?.data?.media) {
          fullVideoReels = allVideosRes.value.data.media;
        } else if (allVideosRes?.status === 'fulfilled' && Array.isArray(allVideosRes.value?.data)) {
          fullVideoReels = allVideosRes.value.data;
        }

        if (mediaRes.status === 'fulfilled' && mediaRes.value) {
          const raw = mediaRes.value;
          const data = raw.data || raw;
          const photos = data.photos || (Array.isArray(data.media) ? data.media.filter((m) => m.type === 'photo') : []);
          const featVideos = data.videos || (Array.isArray(data.media) ? data.media.filter((m) => m.type === 'video') : []);
          const videos = fullVideoReels.length > 0 ? fullVideoReels : featVideos;
          const transformations =
            data.transformations ||
            data.beforeAfters ||
            (Array.isArray(data.media) ? data.media.filter((m) => m.category === 'Before & After') : []);
          const rawAll =
            Array.isArray(data.media) && data.media.length > 0
              ? data.media
              : [...photos, ...videos, ...transformations];
          const seenMediaIds = new Set();
          const all = rawAll.filter((item) => {
            const key = item._id || item.url || item.title;
            if (!key || seenMediaIds.has(key)) return false;
            seenMediaIds.add(key);
            return true;
          });

          if (all.length > 0) {
            loadedMedia = { photos, videos, transformations, all };
          }
        }

        if (!loadedMedia) {
          try {
            const galleryRes = await mediaService.getGalleryMedia({ limit: 12 });
            const gData = galleryRes?.data?.media || galleryRes?.data || [];
            if (Array.isArray(gData) && gData.length > 0) {
              const photos = gData.filter((m) => m.type === 'photo');
              const videos = gData.filter((m) => m.type === 'video');
              const transformations = gData.filter((m) => m.category === 'Before & After');
              loadedMedia = { photos, videos, transformations, all: gData };
            }
          } catch (gErr) {
            console.warn('Fallback gallery fetch error:', gErr);
          }
        }

        if (loadedMedia) {
          setMediaItems(loadedMedia);
        } else {
          setMediaItems({ ...def, all: defAll });
        }
      } catch (err) {
        console.error('Error fetching homepage dynamic resources:', err);
        if (isMounted) {
          setServices(SALON_CONFIG.defaultServices);
          const defCatch = SALON_CONFIG.defaultMedia || {};
          const defCatchAll = [...(defCatch.photos || []), ...(defCatch.videos || []), ...(defCatch.transformations || [])];
          setMediaItems({ ...defCatch, all: defCatchAll });
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadHomepageData();
    return () => {
      isMounted = false;
    };
  }, []);

  const effectiveHeroUrl = useMemo(() => {
    return heroPhotoUrl || SALON_CONFIG.hero?.imageUrl || ALL_BRIDAL_PHOTOS[1].url;
  }, [heroPhotoUrl]);

  const serviceCategories = useMemo(() => {
    const base = ['All', 'Bridal', 'Makeup', 'Hair', 'Skin', 'Nails', 'Spa'];
    const set = new Set(base);
    services.forEach((s) => {
      if (s.category && typeof s.category === 'string') {
        set.add(s.category.trim());
      }
    });
    return Array.from(set);
  }, [services]);

  // Curate 6-8 signature services on 'All', up to 8 per category
  const filteredServices = useMemo(() => {
    if (activeServiceCategory === 'All') {
      const picked = [];
      const seen = new Set();
      SIGNATURE_SERVICE_SLUGS.forEach((slug) => {
        const match = services.find(
          (s) => (s.slug && s.slug.toLowerCase() === slug) || s._id === slug
        );
        if (match && !seen.has(match._id || match.name)) {
          seen.add(match._id || match.name);
          picked.push(match);
        }
      });
      services.forEach((s) => {
        if (picked.length < 8 && !seen.has(s._id || s.name)) {
          seen.add(s._id || s.name);
          picked.push(s);
        }
      });
      return picked.slice(0, 8);
    }

    return services
      .filter((s) => s.category && s.category.toLowerCase() === activeServiceCategory.toLowerCase())
      .slice(0, 8);
  }, [services, activeServiceCategory]);

  // Curated 4-6 unique studio photos avoiding Hero, Founder portrait, and Bridal duplicates
  const curatedGalleryItems = useMemo(() => {
    const bridalShowcaseUrls = new Set(ALL_BRIDAL_PHOTOS.slice(0, 6).map((p) => p.url));
    const sourceItems = [
      ...(mediaItems.photos || []),
      ...(mediaItems.transformations || []),
      ...CURATED_STUDIO_FALLBACK_PHOTOS
    ];

    const seenUrls = new Set([effectiveHeroUrl, ownerProfile?.url].filter(Boolean));
    const unique = [];
    let transformCount = 0;

    for (const item of sourceItems) {
      const url = item.url || item.thumbnail || item.afterImage || item.beforeAfter?.afterUrl;
      const isVideo = item.type === 'video' || item.mediaType === 'video' || item.duration > 0 || !!item.videoUrl;
      const cat = (item.category || '').toLowerCase();
      const titleLower = (item.title || '').toLowerCase();
      const isOwnerPortrait =
        item.isOwnerPhoto ||
        cat.includes('owner') ||
        cat.includes('founder') ||
        cat.includes('about') ||
        titleLower.includes('anu saini') ||
        titleLower.includes('crafting confidence');
      const isTransformation =
        item.category === 'Before & After' ||
        item.type === 'before_after' ||
        Boolean(item.beforeAfter?.beforeUrl && item.beforeAfter?.afterUrl);

      if (!url || isVideo || isOwnerPortrait) continue;
      if (isTransformation && transformCount >= 1) continue;
      if (seenUrls.has(url) || bridalShowcaseUrls.has(url)) continue;

      seenUrls.add(url);
      if (isTransformation) transformCount += 1;
      unique.push(item);
      if (unique.length >= 6) break;
    }

    return unique;
  }, [mediaItems, effectiveHeroUrl, ownerProfile]);

  const lightboxMediaList = useMemo(() => {
    return curatedGalleryItems.filter(
      (m) =>
        m.category !== 'Before & After' &&
        !m.beforeImage &&
        !m.beforeAfter?.beforeUrl
    );
  }, [curatedGalleryItems]);

  return (
    <div className="bg-[#F8F4ED] text-[#1C1917] font-sans">
      <SEO
        title="Enrich Ladies Beauty Parlor & Cosmetic Clinic | Best Salon in Sikar (4.9★)"
        description="Rated 4.9★ on Google in Sikar (512 reviews). Specializing in HD bridal makeup, hydrafacial, hairstyling, nail art, and clinical skincare at Sharda Heights."
        url="/"
      />

      {/* =====================================================================
          1. HERO SECTION (Bridal photography & CTA above the fold on mobile)
          ===================================================================== */}
      <section className="bg-[#F8F4ED] py-4 sm:py-10 lg:py-16 border-b border-stone-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-12 items-center">
            {/* Hero Copy & CTAs */}
            <div className="lg:col-span-7 space-y-2.5 sm:space-y-5 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-stone-700">
                <MapPin className="w-3.5 h-3.5 text-[#900C3F] shrink-0" />
                <span>Sharda Heights, Chandpol, Sikar</span>
              </div>

              <h1 className="text-[34px] sm:text-5xl lg:text-6xl font-serif font-bold tracking-tight text-[#1C1917] leading-[1.06]">
                Your Beauty,{' '}
                <span className="font-normal font-serif text-[#900C3F] italic">
                  Our Artistry
                </span>
              </h1>

              <p className="text-sm sm:text-base lg:text-lg text-stone-600 max-w-xl mx-auto lg:mx-0 leading-snug sm:leading-relaxed">
                Bridal makeup, custom hairstyling, and clinical skincare crafted in Chandpol, Sikar.
              </p>

              {/* Mobile-First Visual Guarantee: Taller Bridal Portrait & Optimized Framing */}
              <div className="lg:hidden relative aspect-[4/3] max-h-[240px] sm:max-h-[320px] w-full max-w-md mx-auto rounded-2xl overflow-hidden shadow-md border border-[#C6A76A]/35 bg-stone-100">
                <img
                  src={getOptimizedImageUrl(resolveImageUrl(effectiveHeroUrl, DEFAULT_SALON_PLACEHOLDER), { width: 720 })}
                  alt="Enrich Ladies Beauty Parlor Bridal Artistry in Sikar"
                  fetchPriority="high"
                  loading="eager"
                  decoding="async"
                  className="w-full h-full object-cover object-[50%_18%]"
                  onError={(e) => handleImageError(e, DEFAULT_SALON_PLACEHOLDER)}
                />
              </div>

              {/* Primary & Secondary CTAs */}
              <div className="pt-1 flex flex-col sm:flex-row items-stretch sm:items-center justify-center lg:justify-start gap-2.5 sm:gap-3">
                <a
                  href="https://wa.me/919667900313?text=Hi%20Enrich%20Salon,%20I%20would%20like%20to%20book%20an%20appointment."
                  target="_blank"
                  rel="noopener noreferrer"
                  id="hero-book-cta"
                  className="min-h-[48px] px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-bold text-sm shadow-sm inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <MessageCircle className="w-4 h-4 fill-current shrink-0" />
                  <span>Book on WhatsApp</span>
                </a>

                <a
                  href="#services"
                  id="hero-services-cta"
                  className="min-h-[48px] px-6 py-3 rounded-xl bg-white hover:bg-stone-50 text-[#1C1917] font-semibold text-sm border border-[#C6A76A]/50 shadow-2xs inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <span>Explore Services</span>
                  <ArrowRight className="w-4 h-4 text-[#900C3F] shrink-0" />
                </a>
              </div>

              {/* Secondary Bridal Link + Simplified Hours */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-5 gap-y-2 text-xs sm:text-sm text-stone-600 pt-0.5">
                <a
                  href="#bridal"
                  id="hero-bridal-cta"
                  onClick={(e) => {
                    const el = document.getElementById('bridal');
                    if (el) {
                      e.preventDefault();
                      el.scrollIntoView({ behavior: 'smooth' });
                    }
                  }}
                  className="min-h-[44px] inline-flex items-center gap-1.5 font-semibold text-[#900C3F] hover:underline"
                >
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  <span>View Bridal Services</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </a>

                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#C6A76A] shrink-0" />
                  <span>Open Daily: {SALON_CONFIG.hours.weekday}</span>
                </span>
              </div>
            </div>

            {/* Desktop Split-Screen Editorial Bridal Photo */}
            <div className="hidden lg:block lg:col-span-5 w-full">
              <div className="relative rounded-2xl overflow-hidden border border-[#C6A76A]/35 shadow-xl bg-stone-100 aspect-[3/4]">
                <img
                  src={getOptimizedImageUrl(resolveImageUrl(effectiveHeroUrl, DEFAULT_SALON_PLACEHOLDER), { width: 900 })}
                  alt="Enrich Ladies Beauty Parlor & Cosmetic Clinic Bridal Artistry in Sikar"
                  fetchPriority="high"
                  loading="eager"
                  decoding="async"
                  className="w-full h-full object-cover object-[50%_18%]"
                  onError={(e) => handleImageError(e, DEFAULT_SALON_PLACEHOLDER)}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          2. STUDIO REELS (Immediately after Hero section)
          ===================================================================== */}
      <HomeReelsSection
        videos={mediaItems.videos || []}
        onSelectVideo={(video) => setActiveVideo(video)}
        isPreviewDisabled={Boolean(activeVideo) || lightboxIndex !== null || Boolean(selectedService)}
      />

      {/* =====================================================================
          3. TRUST INDICATORS (Retains verified Google rating & salon highlights)
          ===================================================================== */}
      <section aria-label="Salon Highlights" className="bg-[#F8F4ED] border-b border-stone-200/80 py-6 sm:py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            <div className="flex items-center gap-3 p-3.5 sm:p-4 rounded-xl bg-white border border-[#C6A76A]/25 shadow-2xs">
              <div className="w-9 h-9 rounded-lg bg-[#F8F4ED] border border-[#C6A76A]/30 flex items-center justify-center shrink-0">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
              </div>
              <div className="min-w-0">
                <p className="font-bold text-xs sm:text-sm text-[#1C1917] leading-tight">4.9 ★ Google Rated</p>
                <p className="text-[11px] sm:text-xs text-stone-600 mt-0.5 leading-tight">512 Google reviews</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3.5 sm:p-4 rounded-xl bg-white border border-[#C6A76A]/25 shadow-2xs">
              <div className="w-9 h-9 rounded-lg bg-[#F8F4ED] border border-[#C6A76A]/30 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4 text-[#900C3F]" />
              </div>
              <div className="min-w-0">
                <p className="font-bold text-xs sm:text-sm text-[#1C1917] leading-tight">Certified Specialists</p>
                <p className="text-[11px] sm:text-xs text-stone-600 mt-0.5 leading-tight">Trained cosmetology team</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3.5 sm:p-4 rounded-xl bg-white border border-[#C6A76A]/25 shadow-2xs">
              <div className="w-9 h-9 rounded-lg bg-[#F8F4ED] border border-[#C6A76A]/30 flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4 text-[#C6A76A]" />
              </div>
              <div className="min-w-0">
                <p className="font-bold text-xs sm:text-sm text-[#1C1917] leading-tight">Clean Disposables</p>
                <p className="text-[11px] sm:text-xs text-stone-600 mt-0.5 leading-tight">Sanitized salon kits</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3.5 sm:p-4 rounded-xl bg-white border border-[#C6A76A]/25 shadow-2xs">
              <div className="w-9 h-9 rounded-lg bg-[#F8F4ED] border border-[#C6A76A]/30 flex items-center justify-center shrink-0">
                <Clock className="w-4 h-4 text-[#900C3F]" />
              </div>
              <div className="min-w-0">
                <p className="font-bold text-xs sm:text-sm text-[#1C1917] leading-tight">Open All 7 Days</p>
                <p className="text-[11px] sm:text-xs text-stone-600 mt-0.5 leading-tight">{SALON_CONFIG.hours.weekday}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          3. POPULAR SERVICES (6-8 signature services + details bottom sheet)
          ===================================================================== */}
      <section id="services" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 lg:py-20 space-y-6 sm:space-y-8 scroll-mt-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <span className="text-xs font-bold tracking-widest text-[#900C3F] uppercase block">
              Treatment Catalog
            </span>
            <h2 className="text-[26px] sm:text-4xl font-serif font-bold text-[#1C1917] tracking-tight leading-tight">
              Popular Services &amp; Treatments
            </h2>
            <p className="text-sm text-stone-600 max-w-xl">
              Signature bridal, hair, clinical skincare, nail, and spa rituals tailored to you.
            </p>
          </div>

          <Link
            to="/services"
            className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-white hover:bg-stone-50 text-[#900C3F] border border-[#C6A76A]/50 font-semibold text-sm shadow-2xs transition-colors shrink-0 w-full sm:w-auto"
          >
            <span>Explore All Services</span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </Link>
        </div>

        {/* Scrollable Category Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none -mx-4 px-4 sm:mx-0 sm:px-0">
          {serviceCategories.map((cat) => {
            const isActive = activeServiceCategory.toLowerCase() === cat.toLowerCase();
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveServiceCategory(cat)}
                className={`min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#900C3F] text-white shadow-xs'
                    : 'bg-white text-[#1C1917] hover:bg-stone-50 border border-stone-200'
                }`}
                aria-pressed={isActive}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-6">
            {[1, 2, 3, 4].map((n) => (
              <CardSkeleton key={n} />
            ))}
          </div>
        ) : filteredServices.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-6">
            {filteredServices.map((service) => (
              <ServiceCard
                key={service._id}
                service={service}
                onViewDetails={(srv) => setSelectedService(srv)}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-stone-200 p-8 text-center max-w-md mx-auto space-y-3 shadow-xs">
            <p className="text-sm text-stone-600">
              No services found under &ldquo;{activeServiceCategory}&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => setActiveServiceCategory('All')}
              className="min-h-[44px] px-4 text-sm font-semibold text-[#900C3F] underline cursor-pointer"
            >
              Show All Signature Services
            </button>
          </div>
        )}
      </section>

      {/* =====================================================================
          4. BRIDAL SHOWCASE & PORTFOLIO (Consolidated, 4-6 curated looks)
          ===================================================================== */}
      <section id="bridal" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 lg:py-20 border-t border-stone-200/80 scroll-mt-20">
        <BridalShowcase isEmbedded={true} excludeUrls={[effectiveHeroUrl]} maxEmbeddedLooks={6} />
      </section>

      {/* =====================================================================
          5. MEET THE FOUNDER (Clean Editorial Layout, No Clutter)
          ===================================================================== */}
      <section id="founder" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 lg:py-20 border-t border-stone-200/80 scroll-mt-20">
        <div className="bg-white rounded-2xl border border-[#C6A76A]/30 p-5 sm:p-10 lg:p-12 shadow-xs">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Editorial Portrait + Below-Photo Identity */}
            <div className="lg:col-span-5 flex flex-col items-center lg:items-start">
              <div className="w-full max-w-sm aspect-[4/5] rounded-2xl overflow-hidden bg-stone-100">
                <img
                  src={resolveImageUrl(
                    ownerProfile?.url || DEFAULT_AVATAR_PLACEHOLDER,
                    DEFAULT_AVATAR_PLACEHOLDER
                  )}
                  alt="Anu Saini - Founder & Lead Aesthetician at Enrich Beauty Parlour Sikar"
                  loading="lazy"
                  onError={(e) => handleImageError(e, DEFAULT_AVATAR_PLACEHOLDER)}
                  className="w-full h-full object-cover object-top"
                />
              </div>

              <div className="mt-4 text-center lg:text-left">
                <h3 className="text-xl font-serif font-bold text-[#1C1917]">Anu Saini</h3>
                <p className="text-sm font-medium text-[#900C3F] mt-0.5">
                  Founder &amp; Lead Cosmetologist
                </p>
              </div>
            </div>

            {/* Founder Bio & Verified Stats */}
            <div className="lg:col-span-7 space-y-5 text-left">
              <div className="space-y-2">
                <span className="text-xs font-bold tracking-widest text-[#900C3F] uppercase block">
                  Meet the Founder
                </span>
                <h2 className="text-[26px] sm:text-4xl font-serif font-bold text-[#1C1917] tracking-tight leading-tight">
                  {ownerProfile?.title || 'Crafting Confidence, Redefining Elegance'}
                </h2>
              </div>

              <div className="text-stone-600 text-sm sm:text-base leading-relaxed space-y-3">
                {ownerProfile?.description ? (
                  ownerProfile.description
                    .split('\n')
                    .slice(0, 2)
                    .map((paragraph, pIdx) => <p key={pIdx}>{paragraph}</p>)
                ) : (
                  <>
                    <p>
                      Established in Sikar in {SALON_CONFIG.business.establishedYear}, Enrich Ladies Beauty Parlor &amp; Cosmetic Clinic brings personalized bridal makeup, hair aesthetics, and clinical skincare together under one roof.
                    </p>
                    <p>
                      Every session is tailored to your skin type, hair health, and occasion — delivered by our trained cosmetologists using sanitized tools and authentic salon formulations.
                    </p>
                  </>
                )}
              </div>

              {/* Compact Horizontal Verifiable Stats */}
              <div className="grid grid-cols-3 gap-3 sm:gap-4 pt-1">
                <div className="p-3 sm:p-4 rounded-xl bg-[#F8F4ED] border border-[#C6A76A]/30 text-center">
                  <span className="block font-serif font-bold text-lg sm:text-2xl text-[#1C1917]">
                    Est. {SALON_CONFIG.business.establishedYear}
                  </span>
                  <span className="text-xs text-stone-600">In Sikar</span>
                </div>
                <div className="p-3 sm:p-4 rounded-xl bg-[#F8F4ED] border border-[#C6A76A]/30 text-center">
                  <span className="block font-serif font-bold text-lg sm:text-2xl text-[#1C1917]">
                    4.9 ★
                  </span>
                  <span className="text-xs text-stone-600">Google Rating</span>
                </div>
                <div className="p-3 sm:p-4 rounded-xl bg-[#F8F4ED] border border-[#C6A76A]/30 text-center">
                  <span className="block font-serif font-bold text-lg sm:text-2xl text-[#1C1917]">
                    512
                  </span>
                  <span className="text-xs text-stone-600">Client Reviews</span>
                </div>
              </div>

              {/* Single Primary Consultation CTA */}
              <div className="pt-1">
                <a
                  href="https://wa.me/919667900313?text=Hi%20Anu%20Saini%2C%20I%20would%20like%20to%20schedule%20a%20consultation%20at%20Enrich%20Sikar."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-sm transition-colors w-full sm:w-auto"
                >
                  <MessageCircle className="w-4 h-4 fill-current shrink-0" />
                  <span>Book Consultation with Anu Saini</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          7. CURATED SALON GALLERY (4-6 unique photos, 2-col on mobile)
          ===================================================================== */}
      <section id="gallery" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 lg:py-20 space-y-6 sm:space-y-8 border-t border-stone-200/80 scroll-mt-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <span className="text-xs font-bold tracking-widest text-[#900C3F] uppercase block">
              Curated Portfolio
            </span>
            <h2 className="text-[26px] sm:text-4xl font-serif font-bold text-[#1C1917] tracking-tight leading-tight">
              Inside Enrich Salon
            </h2>
            <p className="text-sm text-stone-600 max-w-xl">
              Hair artistry, clinical facials, gel nail extensions, and our private studio suites.
            </p>
          </div>

          <Link
            to="/gallery"
            className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-white hover:bg-stone-50 text-[#900C3F] border border-[#C6A76A]/50 font-semibold text-sm shadow-2xs transition-colors shrink-0 w-full sm:w-auto"
          >
            <span>View Complete Gallery</span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-6">
          {curatedGalleryItems.map((item, idx) => {
            const isTransformation =
              item.category === 'Before & After' ||
              item.type === 'before_after' ||
              (item.beforeAfter?.beforeUrl && item.beforeAfter?.afterUrl);

            if (isTransformation) {
              return (
                <BeforeAfterSlider
                  key={item._id || idx}
                  beforeImage={resolveImageUrl(item.beforeAfter?.beforeUrl || item.beforeImage, DEFAULT_SALON_PLACEHOLDER)}
                  afterImage={resolveImageUrl(item.beforeAfter?.afterUrl || item.afterImage, DEFAULT_SALON_PLACEHOLDER)}
                  title={item.title || 'Salon Transformation'}
                  category={item.category || 'Before & After'}
                  aspectRatio="aspect-[3/4]"
                />
              );
            }

            return (
              <HomeGalleryCard
                key={item._id || idx}
                item={item}
                onOpenPhoto={(photoItem) => {
                  const photoIndex = lightboxMediaList.findIndex(
                    (m) => m._id === photoItem._id || m.url === photoItem.url
                  );
                  setLightboxIndex(photoIndex >= 0 ? photoIndex : 0);
                }}
              />
            );
          })}
        </div>
      </section>

      {/* =====================================================================
          8. GOOGLE REVIEWS (Swipeable Carousel Mobile, 3 Columns Desktop)
          ===================================================================== */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 lg:py-20 border-t border-stone-200/80">
        <GoogleReviews />
      </div>

      {/* =====================================================================
          9. SOCIAL MEDIA SECTION (Compact Links + Instagram Preview)
          ===================================================================== */}
      <SocialMediaSection />

      {/* =====================================================================
          10. LOCATION & CONTACT (Responsive Map, Directions & Call CTA)
          ===================================================================== */}
      <section id="location" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 lg:py-20 scroll-mt-20">
        <div className="bg-white rounded-2xl border border-[#C6A76A]/30 overflow-hidden shadow-xs">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Simplified Studio Info */}
            <div className="lg:col-span-6 p-5 sm:p-8 lg:p-10 space-y-5 min-w-0">
              <div className="space-y-1.5">
                <span className="text-xs font-bold tracking-widest text-[#900C3F] uppercase block">
                  Location &amp; Hours
                </span>
                <h2 className="text-[26px] sm:text-3xl font-serif font-bold text-[#1C1917] leading-tight">
                  Visit {SALON_CONFIG.business.name}
                </h2>
              </div>

              <div className="space-y-3.5 text-sm">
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

                <div className="flex items-start gap-3 min-w-0">
                  <Phone className="w-4.5 h-4.5 text-[#900C3F] shrink-0 mt-1" />
                  <div className="min-w-0">
                    <a
                      href={SALON_CONFIG.contact.phoneTel}
                      className="font-semibold text-[#1C1917] hover:text-[#900C3F] block"
                    >
                      {SALON_CONFIG.contact.phoneFormatted}
                    </a>
                    <a
                      href={SALON_CONFIG.contact.emailMailto}
                      className="text-stone-600 hover:text-[#900C3F] text-xs sm:text-sm break-all block mt-0.5"
                    >
                      {SALON_CONFIG.contact.email}
                    </a>
                  </div>
                </div>
              </div>

              {/* 2 Clear Actions */}
              <div className="pt-2 flex flex-col sm:flex-row gap-3">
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
                  <span>Call Salon</span>
                </a>
              </div>
            </div>

            {/* Responsive Lazy-Loaded Google Map */}
            <div className="lg:col-span-6 bg-stone-100 border-t lg:border-t-0 lg:border-l border-stone-200/80 h-[260px] sm:h-[320px] lg:h-auto lg:min-h-[380px]">
              <iframe
                title="Enrich Ladies Beauty Parlor & Cosmetic Clinic Location Map"
                src={SALON_CONFIG.location.mapEmbedUrl}
                className="w-full h-full border-0"
                allowFullScreen=""
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          11. FINAL BOOKING CTA (Clean Royal Burgundy Banner)
          ===================================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 sm:pb-16 lg:pb-20">
        <div className="rounded-2xl bg-[#900C3F] text-[#F8F4ED] p-6 sm:p-12 text-center space-y-5 shadow-md">
          <div className="space-y-2 max-w-xl mx-auto">
            <h2 className="text-[26px] sm:text-4xl font-serif font-bold tracking-tight text-white">
              Ready for Your Salon Appointment?
            </h2>
            <p className="text-sm sm:text-base text-rose-100 leading-relaxed">
              Message us directly on WhatsApp or call our desk at Sharda Heights, Sikar to confirm your time slot.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row justify-center gap-3 pt-1">
            <a
              href="https://wa.me/919667900313?text=Namaste%20Enrich%20Salon!%20I%20would%20like%20to%20book%20an%20appointment."
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[48px] inline-flex items-center justify-center gap-2 px-7 py-3 rounded-xl text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 transition-colors shadow-sm"
            >
              <MessageCircle className="w-4 h-4 fill-current shrink-0" />
              <span>Book on WhatsApp</span>
            </a>

            <a
              href="tel:+919667900313"
              className="min-h-[48px] inline-flex items-center justify-center gap-2 px-7 py-3 rounded-xl text-sm font-bold text-white bg-white/15 hover:bg-white/25 border border-white/30 transition-colors"
            >
              <Phone className="w-4 h-4 shrink-0" />
              <span>Call +91 96679 00313</span>
            </a>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SERVICE DETAILS MODAL / ACCESSIBLE BOTTOM SHEET
          ===================================================================== */}
      {selectedService && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#1C1917]/60 backdrop-blur-xs p-0 sm:p-4 animate-in fade-in duration-150"
          role="dialog"
          aria-modal="true"
          aria-labelledby="service-detail-title"
          onClick={() => setSelectedService(null)}
        >
          <div
            className="w-full max-w-lg bg-[#F8F4ED] rounded-t-3xl sm:rounded-2xl border border-[#C6A76A]/40 p-5 sm:p-6 pb-[calc(env(safe-area-inset-bottom,0px)+1.25rem)] sm:pb-6 shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 rounded-full bg-stone-300 mx-auto sm:hidden" aria-hidden="true" />
            <div className="flex items-start justify-between gap-3">
              <div>
                {selectedService.category && (
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#900C3F] block">
                    {selectedService.category} · {selectedService.duration || 45} mins
                  </span>
                )}
                <h3 id="service-detail-title" className="text-xl sm:text-2xl font-serif font-bold text-[#1C1917] mt-0.5">
                  {selectedService.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedService(null)}
                className="min-w-[44px] min-h-[44px] rounded-full bg-white border border-stone-200 text-[#1C1917] flex items-center justify-center hover:bg-stone-100 cursor-pointer shrink-0"
                aria-label="Close service details"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {selectedService.description && (
              <p className="text-sm text-stone-700 leading-relaxed bg-white rounded-xl p-4 border border-stone-200/80">
                {selectedService.description}
              </p>
            )}

            {(() => {
              const fallbackSrv = findServiceFallback(selectedService.slug || selectedService.name);
              const modalFeatures =
                Array.isArray(selectedService.features) && selectedService.features.length > 0
                  ? selectedService.features
                  : fallbackSrv?.features || [
                      'Personalized consultation before treatment',
                      'Hygienic single-use kits & sanitized tools',
                      'Confirmed appointment slot on WhatsApp'
                    ];
              return (
                <div className="space-y-2 bg-white rounded-xl p-4 border border-stone-200/80">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#900C3F]">
                    Treatment Benefits &amp; Inclusions
                  </h4>
                  <ul className="space-y-2">
                    {modalFeatures.map((feat, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-sm text-[#1C1917]">
                        <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })()}

            <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
              <a
                href={`https://wa.me/919667900313?text=${encodeURIComponent(
                  `Namaste Enrich Salon! I would like to book "${selectedService.name}". Please confirm available time slots.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-sm transition-colors"
              >
                <MessageCircle className="w-4 h-4 fill-current shrink-0" />
                <span>Book on WhatsApp</span>
              </a>
              <Link
                to={`/services/${selectedService.slug || selectedService._id}`}
                onClick={() => setSelectedService(null)}
                className="min-h-[48px] inline-flex items-center justify-center gap-1.5 px-5 py-3 rounded-xl bg-white hover:bg-stone-50 text-[#900C3F] border border-[#C6A76A]/50 font-semibold text-sm transition-colors"
              >
                <span>Full Page</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          LIGHTBOX & REEL MODAL
          ===================================================================== */}
      {lightboxIndex !== null && (
        <PhotoLightbox
          mediaList={lightboxMediaList}
          currentIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onNavigate={(newIdx) => setLightboxIndex(newIdx)}
        />
      )}

      {activeVideo && (
        <VideoModal
          video={activeVideo}
          videos={mediaItems.videos || []}
          onSelectVideo={(v) => setActiveVideo(v)}
          onClose={() => setActiveVideo(null)}
        />
      )}
    </div>
  );
}
