import { useState, useEffect, useMemo } from 'react';
import { mediaService } from '../../services/media.service';
import { Link } from 'react-router-dom';
import {
  MessageCircle,
  ArrowRight,
  Maximize2,
  Phone
} from 'lucide-react';
import PhotoLightbox from '../gallery/PhotoLightbox';
import { resolveImageUrl, getOptimizedImageUrl, handleImageError, DEFAULT_SALON_PLACEHOLDER } from '../../utils/imageUrl';

/**
 * 16 Real Bridal Photographs from Enrich Beauty Parlour & Cosmetic Clinic, Sikar
 */
export const ALL_BRIDAL_PHOTOS = [
  {
    id: 'bridal_1',
    title: 'Royal Rajasthani Heritage Bridal Glam',
    category: 'rajasthani',
    categoryLabel: 'Royal Rajasthani',
    description: 'Authentic royal poshak styling, matha patti pinning, antique gold jewelry, and radiant HD base by Anu Saini.',
    url: 'https://res.cloudinary.com/dzahy6r3o/image/upload/v1792325848/enrich/direct_uploads/rwtxitnjispxjnyy2hqs.jpg',
    tag: 'Signature Look'
  },
  {
    id: 'bridal_2',
    title: 'Signature HD Airbrush Crimson Bridal',
    category: 'airbrush',
    categoryLabel: 'HD Airbrush',
    description: '18-hour waterproof airbrush base, deep crimson velvet lips, defined royal kohl eyes.',
    url: 'https://res.cloudinary.com/dzahy6r3o/image/upload/v1792227018/enrich/direct_uploads/vyyui5c3eyspxjmmrncu.jpg',
    tag: '18-Hr Waterproof'
  },
  {
    id: 'bridal_3',
    title: 'Soft Glam Royal Rajputana Portrait',
    category: 'rajasthani',
    categoryLabel: 'Royal Rajasthani',
    description: 'Natural bone structure sculpted with featherweight lashes, soft contouring, and heritage jewelry.',
    url: 'https://res.cloudinary.com/dzahy6r3o/image/upload/v1792227056/enrich/direct_uploads/irxsb86saihhpru4s5i6.jpg',
    tag: 'Soft Royal Glam'
  },
  {
    id: 'bridal_4',
    title: 'Clinical Glass-Skin Bridal Glow',
    category: 'airbrush',
    categoryLabel: 'HD Airbrush',
    description: 'Hydrafacial clinical skin prep ensuring luminous, crease-free endurance under 4K wedding lights.',
    url: 'https://res.cloudinary.com/dzahy6r3o/image/upload/v1792227069/enrich/direct_uploads/hfyuczf9lkdbv1sn0dzr.jpg',
    tag: 'Glass Skin'
  },
  {
    id: 'bridal_5',
    title: 'Pastel Rose & Gold Double-Veil Draping',
    category: 'veil',
    categoryLabel: 'Veil & Draping',
    description: 'Modern romantic pastel palette with couture double-veil placement and poshak styling.',
    url: 'https://res.cloudinary.com/dzahy6r3o/image/upload/v1792227096/enrich/direct_uploads/xtesfwcvix3ahpjwbyls.jpg',
    tag: 'Veil Pinning'
  },
  {
    id: 'bridal_6',
    title: 'Timeless Sangeet & Reception Elegance',
    category: 'reception',
    categoryLabel: 'Reception & Sangeet',
    description: 'Softly blended smokey eyes, sculpted cheekbones, and glass-skin radiance for evening events.',
    url: 'https://res.cloudinary.com/dzahy6r3o/image/upload/v1792227121/enrich/direct_uploads/g85tb2zulgvdbzfubmec.jpg',
    tag: 'Evening Cocktail'
  },
  {
    id: 'bridal_7',
    title: 'Evening Champagne Reception Glam',
    category: 'reception',
    categoryLabel: 'Reception & Sangeet',
    description: 'Contemporary champagne bridal gown makeover with sculpted neckline and diamond choker styling.',
    url: '/images/bridal/bridal1.webp',
    tag: 'Reception Glam'
  },
  {
    id: 'bridal_8',
    title: 'Royal Haldi & Mehendi Yellow Poshak',
    category: 'rajasthani',
    categoryLabel: 'Royal Rajasthani',
    description: 'Vibrant mustard poshak with emerald jadau jewelry, kundan matha patti, and fresh dewy glow.',
    url: '/images/bridal/bridal2.webp',
    tag: 'Haldi & Mehendi'
  },
  {
    id: 'bridal_9',
    title: 'Vibrant Turquoise Sheer Veil Styling',
    category: 'veil',
    categoryLabel: 'Veil & Draping',
    description: 'Luminous teal bridal draping with lightweight poshak pinning and glowing natural radiance.',
    url: '/images/bridal/bridal3.webp',
    tag: 'Veil Styling'
  },
  {
    id: 'bridal_10',
    title: 'Garden Reception Rose Pink Poshak',
    category: 'reception',
    categoryLabel: 'Reception & Sangeet',
    description: 'Romantic rose poshak with pearl-clustered hair setting, soft pink lips, and dewy outdoor finish.',
    url: '/images/bridal/bridal4.webp',
    tag: 'Floral Glamour'
  },
  {
    id: 'bridal_11',
    title: 'Sunlit Red Rajasthani Heritage Bride',
    category: 'rajasthani',
    categoryLabel: 'Royal Rajasthani',
    description: 'Classic crimson poshak, traditional gold aad necklace, nath, and timeless kohl-lined eyes.',
    url: '/images/bridal/bridal5.webp',
    tag: 'Heritage Red'
  },
  {
    id: 'bridal_12',
    title: 'Pastel Blush Lehenga Veil Pinning',
    category: 'veil',
    categoryLabel: 'Veil & Draping',
    description: 'Custom two-tier sheer dupatta draping, emerald kundan set, and soft airbrush complexion.',
    url: '/images/bridal/bridal6.webp',
    tag: 'Bridal Draping'
  },
  {
    id: 'bridal_13',
    title: 'Sunset Courtyard Bridal Portrait',
    category: 'airbrush',
    categoryLabel: 'HD Airbrush',
    description: 'Luminous peach-pink bridal styling tailored for palace and outdoor twilight ceremonies.',
    url: '/images/bridal/bridal7.webp',
    tag: 'Courtyard Bridal'
  },
  {
    id: 'bridal_14',
    title: 'Peacock Royal Blue Poshak Makeover',
    category: 'rajasthani',
    categoryLabel: 'Royal Rajasthani',
    description: 'Rich peacock blue poshak with silver zardozi border, heritage matha patti, and glass skin.',
    url: '/images/bridal/bridal8.webp',
    tag: 'Royal Blue Poshak'
  },
  {
    id: 'bridal_15',
    title: 'Couture Lavender Floral Sangeet Glam',
    category: 'reception',
    categoryLabel: 'Reception & Sangeet',
    description: 'Romantic evening bridal look with intricate floral backdrop, mauve lids, and dewy finish.',
    url: '/images/bridal/bridal9.webp',
    tag: 'Sangeet Look'
  },
  {
    id: 'bridal_16',
    title: 'Grand Banquet Hall Bride in Lilac',
    category: 'rajasthani',
    categoryLabel: 'Royal Rajasthani',
    description: 'Royal aisle entrance look in soft lilac poshak with floral walkway and full jewelry ensemble.',
    url: '/images/bridal/bridal10.webp',
    tag: 'Royal Aisle'
  }
];

const CATEGORY_TABS = [
  { id: 'all', label: 'All Bridal Looks (16)' },
  { id: 'rajasthani', label: 'Royal Rajasthani' },
  { id: 'airbrush', label: 'HD Airbrush' },
  { id: 'reception', label: 'Reception & Sangeet' },
  { id: 'veil', label: 'Veil & Draping' }
];

export default function BridalShowcase({
  isEmbedded = false,
  excludeUrls = [],
  maxEmbeddedLooks = 6
}) {
  const [bridalPhotos, setBridalPhotos] = useState(ALL_BRIDAL_PHOTOS);
  const [activeHeroIdx, setActiveHeroIdx] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [lightboxState, setLightboxState] = useState({ isOpen: false, index: 0, list: [] });

  // Dynamically fetch newly uploaded bridal photos from Admin Gallery
  useEffect(() => {
    let isMounted = true;
    async function loadDynamicBridalMedia() {
      try {
        const res = await mediaService.getGalleryMedia({ category: 'Bridal', limit: 50 });
        const mediaList = res?.data?.media || res?.data || [];
        if (!isMounted || !Array.isArray(mediaList) || mediaList.length === 0) return;

        const formattedDbPhotos = mediaList
          .filter((item) => item.isActive !== false && (item.url || item.thumbnail))
          .map((item) => {
            const cat = (item.subcategory || item.category || 'Bridal').toLowerCase();
            let mappedCat = 'rajasthani';
            if (cat.includes('airbrush') || cat.includes('hd')) mappedCat = 'airbrush';
            else if (cat.includes('reception') || cat.includes('sangeet') || cat.includes('cocktail')) mappedCat = 'reception';
            else if (cat.includes('veil') || cat.includes('draping')) mappedCat = 'veil';

            return {
              id: item._id || item.id,
              title: item.title || 'Enrich Royal Bridal Look',
              category: mappedCat,
              categoryLabel: item.subcategory || item.category || 'Royal Bridal',
              description: item.description || 'Custom bridal makeover and royal poshak styling by Anu Saini.',
              url: item.url || item.thumbnail,
              tag: item.tags?.[0] || 'Latest Bridal Look',
              createdAt: item.createdAt
            };
          });

        const existingUrls = new Set(ALL_BRIDAL_PHOTOS.map((p) => p.url));
        const newUploads = formattedDbPhotos.filter((p) => !existingUrls.has(p.url));

        if (newUploads.length > 0 && isMounted) {
          setBridalPhotos([...newUploads, ...ALL_BRIDAL_PHOTOS]);
        }
      } catch (err) {
        console.warn('Could not load dynamic bridal media, using curated looks:', err);
      }
    }

    loadDynamicBridalMedia();
    return () => {
      isMounted = false;
    };
  }, []);

  // Avoid duplicating photos already showcased (e.g. hero image) on homepage
  const poolPhotos = useMemo(() => {
    if (!isEmbedded || !Array.isArray(excludeUrls) || excludeUrls.length === 0) {
      return bridalPhotos;
    }
    const excluded = new Set(excludeUrls.filter(Boolean));
    const deduped = bridalPhotos.filter((p) => !excluded.has(p.url));
    return deduped.length >= 6 ? deduped : bridalPhotos;
  }, [bridalPhotos, isEmbedded, excludeUrls]);

  const safeHeroIdx = Math.min(activeHeroIdx, Math.max(0, poolPhotos.length - 1));
  const activeHeroPhoto = poolPhotos[safeHeroIdx] || poolPhotos[0];

  const getWhatsAppUrl = (packageOrLookTitle) => {
    const label = packageOrLookTitle || 'Bridal Makeup Consultation';
    const text = [
      `Namaste Anu Saini! I would like to inquire & book "${label}" at Enrich Sikar.`,
      `Event Date: [Enter Wedding / Event Date]`,
      `Venue / Location: [Enter Venue or Salon Visit]`,
      `Please confirm available time slots and details in chat.`
    ].join('\n');
    return `https://wa.me/919667900313?text=${encodeURIComponent(text)}`;
  };

  // Embedded homepage shows 4-6 unique looks excluding the active hero selector photo
  // Dedicated /bridal page shows the full category-filtered 16-look portfolio
  const displayedGridPhotos = useMemo(() => {
    if (isEmbedded) {
      return poolPhotos
        .filter((p) => p.url !== activeHeroPhoto?.url)
        .slice(0, maxEmbeddedLooks);
    }
    if (selectedCategory === 'all') return poolPhotos;
    return poolPhotos.filter((p) => p.category === selectedCategory);
  }, [isEmbedded, poolPhotos, activeHeroPhoto, maxEmbeddedLooks, selectedCategory]);

  const openLightbox = (list, index) => {
    setLightboxState({
      isOpen: true,
      index,
      list: list.map((item) => ({
        url: item.url,
        title: item.title,
        category: item.categoryLabel || 'Bridal Artistry',
        description: item.description
      }))
    });
  };

  const closeLightbox = () => {
    setLightboxState({ isOpen: false, index: 0, list: [] });
  };

  const navigateLightbox = (newIdx) => {
    setLightboxState((prev) => ({ ...prev, index: newIdx }));
  };

  return (
    <div className={`space-y-8 sm:space-y-12 ${isEmbedded ? '' : 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'}`}>
      {/* Consolidated Bridal Showcase Header & Interactive Spotlight */}
      <div className="space-y-6">
        <div className="text-center space-y-2 max-w-2xl mx-auto">
          <span className="text-xs font-bold text-[#900C3F] uppercase tracking-widest block">
            Bridal Artistry • Directed by Anu Saini
          </span>
          {isEmbedded ? (
            <h2 className="text-[26px] sm:text-4xl font-serif font-bold text-[#1C1917] tracking-tight leading-tight">
              Bridal Makeup &amp; Portfolio
            </h2>
          ) : (
            <h1 className="text-3xl sm:text-5xl font-serif font-bold text-[#1C1917] tracking-tight leading-tight">
              Bridal Makeup Studio in Sikar
            </h1>
          )}
          <p className="text-sm sm:text-base text-stone-600">
            Royal Shekhawati poshak draping, HD airbrush glam, and custom bridal styling crafted to stay luminous all ceremony.
          </p>
        </div>

        {/* Interactive Hero Spotlight */}
        {activeHeroPhoto && (
          <div className="w-full max-w-lg mx-auto space-y-4">
            <div
              onClick={() => openLightbox(poolPhotos, safeHeroIdx)}
              className="relative aspect-[3/4] w-full max-h-[460px] sm:max-h-[540px] rounded-2xl overflow-hidden shadow-lg bg-stone-950 border border-[#C6A76A]/35 group cursor-pointer flex items-center justify-center mx-auto"
            >
              <img
                src={resolveImageUrl(activeHeroPhoto.url, DEFAULT_SALON_PLACEHOLDER)}
                alt=""
                aria-hidden="true"
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover blur-2xl opacity-35 scale-110 pointer-events-none"
              />
              <img
                key={activeHeroPhoto.url}
                src={getOptimizedImageUrl(resolveImageUrl(activeHeroPhoto.url, DEFAULT_SALON_PLACEHOLDER), { width: 720 })}
                alt={activeHeroPhoto.title}
                loading="lazy"
                decoding="async"
                className="relative z-1 w-full h-full object-contain mx-auto transition-transform duration-500 group-hover:scale-[1.01]"
                onError={(e) => handleImageError(e, DEFAULT_SALON_PLACEHOLDER)}
              />

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  openLightbox(poolPhotos, safeHeroIdx);
                }}
                className="absolute top-3 right-3 min-w-[44px] min-h-[44px] px-3 rounded-full text-xs font-semibold text-white bg-stone-950/75 hover:bg-stone-950 backdrop-blur-md border border-white/20 inline-flex items-center justify-center gap-1.5 z-10 cursor-pointer"
                aria-label={`View ${activeHeroPhoto.title} in fullscreen`}
              >
                <Maximize2 className="w-3.5 h-3.5 text-[#C6A76A]" />
                <span className="hidden sm:inline">View Full</span>
              </button>
            </div>

            {/* Active Look Title */}
            <div className="text-center space-y-1 px-2">
              <span className="text-[11px] font-bold text-[#900C3F] uppercase tracking-widest block">
                {activeHeroPhoto.categoryLabel}
              </span>
              <h3 className="text-lg sm:text-xl font-serif font-bold text-[#1C1917] tracking-tight">
                {activeHeroPhoto.title}
              </h3>
              <p className="text-xs sm:text-sm text-stone-600 line-clamp-2 max-w-md mx-auto">
                {activeHeroPhoto.description}
              </p>
            </div>

            {/* 5 Interactive Look Selector Thumbnails */}
            <div className="space-y-1.5">
              <p className="text-[11px] font-semibold text-stone-600 uppercase tracking-wider text-center">
                Tap a signature look to preview
              </p>
              <div className="grid grid-cols-5 gap-2 sm:gap-3">
                {poolPhotos.slice(0, 5).map((thumb, idx) => {
                  const isSelected = safeHeroIdx === idx;
                  return (
                    <button
                      key={thumb.id}
                      type="button"
                      onClick={() => setActiveHeroIdx(idx)}
                      className={`min-h-[44px] relative aspect-[3/4] rounded-xl overflow-hidden cursor-pointer transition-all duration-200 ${
                        isSelected
                          ? 'ring-2 ring-[#900C3F] ring-offset-2 ring-offset-[#F8F4ED] shadow-md'
                          : 'border border-stone-200 opacity-80 hover:opacity-100'
                      }`}
                      aria-label={`Select ${thumb.title}`}
                      aria-pressed={isSelected}
                    >
                      <img
                        src={getOptimizedImageUrl(resolveImageUrl(thumb.url, DEFAULT_SALON_PLACEHOLDER), { width: 220 })}
                        alt={thumb.title}
                        loading="lazy"
                        className="w-full h-full object-cover object-top"
                        onError={(e) => handleImageError(e, DEFAULT_SALON_PLACEHOLDER)}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Primary Consultation & Portfolio CTAs (>=44px touch targets, uncompressed) */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-1">
              <a
                href={getWhatsAppUrl(`${activeHeroPhoto.title} bridal look`)}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-bold text-sm shadow-sm transition-all cursor-pointer w-full sm:w-auto"
              >
                <MessageCircle className="w-4 h-4 fill-current shrink-0" />
                <span>Book Bridal Consultation</span>
              </a>

              {isEmbedded ? (
                <Link
                  to="/bridal"
                  className="min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white hover:bg-stone-50 text-[#900C3F] font-semibold text-sm border border-[#C6A76A]/50 shadow-2xs transition-colors w-full sm:w-auto"
                >
                  <span>View Complete Bridal Portfolio</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </Link>
              ) : (
                <a
                  href="tel:+919667900313"
                  className="min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white hover:bg-stone-50 text-[#1C1917] font-semibold text-sm border border-[#C6A76A]/50 shadow-2xs transition-colors w-full sm:w-auto"
                >
                  <Phone className="w-4 h-4 text-[#900C3F] shrink-0" />
                  <span>Call +91 96679 00313</span>
                </a>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Curated Portfolio Grid (4-6 unique looks on Home; full 16 looks with filter tabs on /bridal) */}
      <div id="portfolio" className="space-y-5 scroll-mt-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <span className="text-xs font-bold text-[#900C3F] uppercase tracking-wider block">
              Real Brides of Enrich
            </span>
            <h3 className="text-xl sm:text-2xl font-serif font-bold text-[#1C1917] tracking-tight">
              {isEmbedded ? 'Signature Bridal Looks' : 'Complete Bridal Portfolio'}
            </h3>
          </div>

          {isEmbedded && (
            <Link
              to="/bridal"
              className="min-h-[44px] inline-flex items-center gap-1.5 text-sm font-semibold text-[#900C3F] hover:underline py-2"
            >
              <span>Explore All 16 Looks</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </Link>
          )}
        </div>

        {/* Category Filter Tabs only on dedicated Bridal page */}
        {!isEmbedded && (
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-none py-1">
            {CATEGORY_TABS.map((tab) => {
              const isActive = selectedCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSelectedCategory(tab.id)}
                  className={`min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#900C3F] text-white shadow-xs'
                      : 'bg-white hover:bg-stone-50 text-[#1C1917] border border-stone-200'
                  }`}
                  aria-pressed={isActive}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        )}

        {/* Responsive Grid */}
        <div
          className={`grid gap-3.5 sm:gap-5 ${
            isEmbedded ? 'grid-cols-2 lg:grid-cols-3' : 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4'
          }`}
        >
          {displayedGridPhotos.map((photo, idx) => (
            <div
              key={photo.id}
              className="group bg-white rounded-2xl border border-[#C6A76A]/30 overflow-hidden shadow-2xs hover:shadow-md transition-all duration-200 flex flex-col"
            >
              <button
                type="button"
                onClick={() => openLightbox(displayedGridPhotos, idx)}
                className="relative aspect-[3/4] w-full overflow-hidden bg-stone-100 cursor-pointer block text-left"
                aria-label={`View ${photo.title}`}
              >
                <img
                  src={getOptimizedImageUrl(resolveImageUrl(photo.url, DEFAULT_SALON_PLACEHOLDER), { width: 520 })}
                  alt={photo.title}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                  onError={(e) => handleImageError(e, DEFAULT_SALON_PLACEHOLDER)}
                />
              </button>

              <div className="p-3 sm:p-4 flex flex-col justify-between flex-1 gap-2">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#900C3F] block">
                    {photo.categoryLabel}
                  </span>
                  <h4 className="font-serif font-bold text-xs sm:text-sm text-[#1C1917] line-clamp-1 mt-0.5">
                    {photo.title}
                  </h4>
                </div>

                {!isEmbedded && (
                  <a
                    href={getWhatsAppUrl(`${photo.title} bridal look`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5 fill-current shrink-0" />
                    <span>Book on WhatsApp</span>
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Accessible Fullscreen Lightbox */}
      {lightboxState.isOpen && (
        <PhotoLightbox
          mediaList={lightboxState.list}
          currentIndex={lightboxState.index}
          onClose={closeLightbox}
          onNavigate={navigateLightbox}
        />
      )}
    </div>
  );
}
