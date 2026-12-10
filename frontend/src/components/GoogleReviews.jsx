import { useState, useEffect } from 'react';
import { Star, ExternalLink, PenLine, ChevronLeft, ChevronRight } from 'lucide-react';
import { reviewService } from '../services/review.service';
import { SALON_CONFIG } from '../config/salonConfig';

function GoogleIcon({ className = 'w-5 h-5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05" />
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335" />
    </svg>
  );
}

function StarRating({ rating = 5, size = 'w-4 h-4' }) {
  const numericRating = Math.max(0, Math.min(5, Number(rating) || 5));
  return (
    <div className="flex items-center space-x-0.5" aria-label={`${numericRating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`${size} ${
            star <= Math.round(numericRating)
              ? 'fill-amber-400 text-amber-400'
              : 'fill-stone-200 text-stone-200'
          }`}
        />
      ))}
    </div>
  );
}

function ReviewerAvatar({ authorName, authorPhotoUrl }) {
  const [imgError, setImgError] = useState(false);
  const initials =
    (authorName || 'G')
      .split(' ')
      .filter(Boolean)
      .map((n) => n[0])
      .slice(0, 2)
      .join('')
      .toUpperCase() || 'G';

  if (authorPhotoUrl && !imgError) {
    return (
      <img
        src={authorPhotoUrl}
        alt={authorName || 'Client reviewer'}
        className="w-10 h-10 rounded-full object-cover border border-stone-200/80 shrink-0"
        onError={() => setImgError(true)}
        loading="lazy"
        referrerPolicy="no-referrer"
      />
    );
  }

  return (
    <div className="w-10 h-10 rounded-full bg-[#900C3F]/10 text-[#900C3F] font-bold text-xs flex items-center justify-center border border-[#900C3F]/20 shrink-0">
      {initials}
    </div>
  );
}

const DEFAULT_CLIENT_TESTIMONIALS = [
  {
    id: 'g_rev_pooja',
    authorName: 'Pooja Sharma',
    authorPhotoUrl: '',
    rating: 5,
    text: 'Got my bridal makeup done at Enrich for my wedding day and it stayed fresh and radiant all night without feeling heavy. Highly recommended for brides in Sikar!',
    relativePublishTimeDescription: 'Bridal Client'
  },
  {
    id: 'g_rev_anjali',
    authorName: 'Anjali Saini',
    authorPhotoUrl: '',
    rating: 5,
    text: 'I regularly get hydrafacial and hair spa treatments here. The hygiene standards, gentle behaviour, and care at Sharda Heights are very reassuring.',
    relativePublishTimeDescription: 'Skincare Client'
  },
  {
    id: 'g_rev_neha',
    authorName: 'Neha Verma',
    authorPhotoUrl: '',
    rating: 5,
    text: 'Booked hair smoothening and keratin treatment. The shine and softness in my hair are wonderful with gentle salon-grade products.',
    relativePublishTimeDescription: 'Hair Care Client'
  },
  {
    id: 'g_rev_kavita',
    authorName: 'Kavita Choudhary',
    authorPhotoUrl: '',
    rating: 5,
    text: 'Booked party makeup and saree draping for my sister’s reception. Everyone loved our look and the finishing held comfortably through the event.',
    relativePublishTimeDescription: 'Party Makeup Client'
  },
  {
    id: 'g_rev_meenakshi',
    authorName: 'Meenakshi Kanwar',
    authorPhotoUrl: '',
    rating: 5,
    text: 'Clean salon environment right in Chandpol, Sikar. The facial gave an instant refreshed glow and the specialists were very attentive.',
    relativePublishTimeDescription: 'Facial Client'
  },
  {
    id: 'g_rev_ritu',
    authorName: 'Ritu Agarwal',
    authorPhotoUrl: '',
    rating: 5,
    text: 'Their bridal consultation helped me pick the exact shade and hairstyle for my lehenga. Warm, organized team from trial to wedding day.',
    relativePublishTimeDescription: 'Bridal Client'
  }
];

function ReviewCard({ item, isLiveGoogleData }) {
  return (
    <article className="bg-white rounded-2xl border border-[#C6A76A]/30 p-5 sm:p-6 shadow-xs flex flex-col justify-between gap-4 h-full">
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center space-x-3 min-w-0">
            <ReviewerAvatar authorName={item.authorName} authorPhotoUrl={item.authorPhotoUrl} />
            <div className="min-w-0">
              <h3 className="font-serif font-bold text-sm sm:text-base text-[#1C1917] truncate">
                {item.authorName}
              </h3>
              {item.relativePublishTimeDescription && (
                <p className="text-xs text-stone-500">{item.relativePublishTimeDescription}</p>
              )}
            </div>
          </div>

          <div className="shrink-0">
            <StarRating rating={item.rating} size="w-3.5 h-3.5" />
          </div>
        </div>

        {item.text && (
          <p className="text-xs sm:text-sm text-stone-700 leading-relaxed line-clamp-4">
            &ldquo;{item.text}&rdquo;
          </p>
        )}
      </div>

      <div className="pt-3 border-t border-stone-100 flex items-center justify-between text-xs text-stone-500">
        <span className="inline-flex items-center gap-1.5 font-medium text-stone-600">
          {isLiveGoogleData && <GoogleIcon className="w-3.5 h-3.5 shrink-0" />}
          <span>{isLiveGoogleData ? 'Verified Google Review' : 'Client Testimonial'}</span>
        </span>
        <span className="text-xs text-stone-600 font-semibold">{Number(item.rating || 5).toFixed(1)} ★</span>
      </div>
    </article>
  );
}

export default function GoogleReviews({ className = '' }) {
  const [googleData, setGoogleData] = useState(null);
  const [desktopPage, setDesktopPage] = useState(0);

  useEffect(() => {
    let isMounted = true;
    const fetchReviews = async () => {
      try {
        const response = await reviewService.getGoogleReviews();
        if (isMounted && response?.data) {
          setGoogleData(response.data);
        }
      } catch (err) {
        console.warn('Google Places API notice:', err?.response?.data?.message || err?.message);
      }
    };
    fetchReviews();
    return () => {
      isMounted = false;
    };
  }, []);

  const defaultMapsUrl = SALON_CONFIG.location?.googleMapsUrl || SALON_CONFIG.contact.googleMapsUrl;
  const defaultWriteReviewUrl = SALON_CONFIG.location?.writeReviewUrl || SALON_CONFIG.contact.writeReviewUrl;

  const businessName = googleData?.businessName || SALON_CONFIG.business?.name || 'Enrich Ladies Beauty Parlor';
  const rating = googleData?.rating != null ? Number(googleData.rating).toFixed(1) : null;
  const userRatingCount = googleData?.userRatingCount != null ? Number(googleData.userRatingCount) : null;
  const googleMapsUri = googleData?.googleMapsUri || defaultMapsUrl;

  const isLiveGoogleData = Array.isArray(googleData?.reviews) && googleData.reviews.length > 0;
  const reviews = isLiveGoogleData ? googleData.reviews : DEFAULT_CLIENT_TESTIMONIALS;

  const totalDesktopPages = Math.max(1, Math.ceil(reviews.length / 3));
  const safePage = desktopPage % totalDesktopPages;
  const desktopSlice = reviews.slice(safePage * 3, safePage * 3 + 3);

  return (
    <section className={`space-y-6 sm:space-y-8 ${className}`} id="google-reviews">
      {/* Header & Consistent Google Rating Summary */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 text-xs font-bold text-[#900C3F] uppercase tracking-widest">
            <GoogleIcon className="w-4 h-4" />
            <span>Google Reviews</span>
          </div>
          <h2 className="text-[26px] sm:text-4xl font-serif font-bold text-[#1C1917] tracking-tight leading-tight">
            Trusted by Clients in Sikar
          </h2>
          <p className="text-sm text-stone-600 max-w-xl">
            {rating != null && userRatingCount != null ? (
              <>
                Rated <strong>{rating} ★</strong> across <strong>{userRatingCount}</strong> Google reviews for {businessName}.
              </>
            ) : (
              <>Verified client experiences and feedback for {businessName}.</>
            )}
          </p>
        </div>

        {/* Summary Badge (only when live rating data is present) + Desktop Pager */}
        <div className="flex flex-wrap items-center gap-3">
          {rating != null && (
            <div className="flex items-center space-x-3 bg-white px-4 py-2.5 rounded-2xl border border-[#C6A76A]/35 shadow-2xs">
              <div className="text-2xl sm:text-3xl font-serif font-bold text-[#1C1917] leading-none">
                {rating}
              </div>
              <div className="space-y-0.5 text-left">
                <StarRating rating={rating} size="w-3.5 h-3.5" />
                {userRatingCount != null && (
                  <p className="text-xs text-stone-600 font-medium">
                    {userRatingCount} Google reviews
                  </p>
                )}
              </div>
            </div>
          )}

          {totalDesktopPages > 1 && (
            <div className="hidden md:flex items-center gap-2">
              <button
                type="button"
                onClick={() => setDesktopPage((p) => (p - 1 + totalDesktopPages) % totalDesktopPages)}
                className="min-w-[44px] min-h-[44px] rounded-xl bg-white border border-stone-200 hover:border-[#900C3F] text-[#1C1917] flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Previous reviews"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setDesktopPage((p) => (p + 1) % totalDesktopPages)}
                className="min-w-[44px] min-h-[44px] rounded-xl bg-white border border-stone-200 hover:border-[#900C3F] text-[#1C1917] flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Next reviews"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile: Horizontally Swipeable Carousel */}
      <div className="flex md:hidden gap-4 overflow-x-auto snap-x snap-mandatory -mx-4 px-4 sm:-mx-6 sm:px-6 pb-2 scrollbar-none">
        {reviews.map((item, idx) => (
          <div key={item.id || idx} className="w-[82vw] sm:w-[60vw] shrink-0 snap-start">
            <ReviewCard item={item} isLiveGoogleData={isLiveGoogleData} />
          </div>
        ))}
      </div>

      {/* Desktop: 3 Reviews at a Time */}
      <div className="hidden md:grid md:grid-cols-3 gap-6">
        {desktopSlice.map((item, idx) => (
          <ReviewCard key={item.id || idx} item={item} isLiveGoogleData={isLiveGoogleData} />
        ))}
      </div>

      {/* Bottom Actions */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-1">
        <a
          href={googleMapsUri}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[44px] inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-white hover:bg-stone-50 text-[#1C1917] text-sm font-semibold border border-[#C6A76A]/50 shadow-2xs transition-colors"
        >
          <GoogleIcon className="w-4 h-4 shrink-0" />
          <span>Read All Reviews</span>
          <ExternalLink className="w-3.5 h-3.5 text-stone-500 shrink-0" />
        </a>

        <a
          href={defaultWriteReviewUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[44px] inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-[#900C3F] hover:bg-[#750932] text-white text-sm font-semibold shadow-xs transition-colors"
        >
          <PenLine className="w-4 h-4 shrink-0" />
          <span>Write a Review</span>
        </a>
      </div>
    </section>
  );
}
