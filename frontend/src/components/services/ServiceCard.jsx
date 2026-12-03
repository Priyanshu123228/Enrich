import { Link } from 'react-router-dom';
import { resolveImageUrl, getOptimizedImageUrl, handleImageError, DEFAULT_SALON_PLACEHOLDER } from '../../utils/imageUrl';
import { getHinglishSubtitle } from '../../utils/hinglishSubtitles';
import { slugifyServiceName } from '../../config/salonConfig';
import { MessageCircle, Clock, ArrowRight } from 'lucide-react';

/**
 * ServiceCard
 *
 * Refined card with consistent 4:3 image ratio, 16px border radius,
 * single duration indicator, concise summary, 44px WhatsApp Book Now CTA,
 * and optional bottom-sheet/modal details callback.
 */
export default function ServiceCard({ service, onViewDetails }) {
  const rawImage =
    service.images?.[0]?.url ||
    (typeof service.images?.[0] === 'string' ? service.images[0] : '') ||
    service.image ||
    service.imageUrl ||
    '';
  const imageUrl = getOptimizedImageUrl(resolveImageUrl(rawImage, DEFAULT_SALON_PLACEHOLDER), { width: 520 });

  const hinglishSubtitle = getHinglishSubtitle(service);
  const serviceSlug = service.slug || slugifyServiceName(service.name) || service._id;
  const detailPath = `/services/${serviceSlug}`;
  const durationMins = service.duration || 45;
  const conciseSummary = hinglishSubtitle || service.description || '';

  const whatsappText = [
    `Namaste Enrich Salon! I would like to book "${service.name}".`,
    `Preferred Date & Time: [Enter Date / Time]`,
    `Please confirm available time slots in chat.`
  ].join('\n');

  const whatsappUrl = `https://wa.me/919667900313?text=${encodeURIComponent(whatsappText)}`;

  const handleImageClick = (e) => {
    if (onViewDetails) {
      e.preventDefault();
      onViewDetails(service);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-[#C6A76A]/30 overflow-hidden shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between h-full group">
      {/* 1. Service Image (Clean 4:3 Frame) */}
      <Link
        to={detailPath}
        onClick={handleImageClick}
        className="block relative aspect-[4/3] w-full overflow-hidden bg-stone-100 cursor-pointer shrink-0"
        title={`View details for ${service.name}`}
      >
        <img
          src={imageUrl}
          alt={service.name}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
          onError={(e) => handleImageError(e, DEFAULT_SALON_PLACEHOLDER)}
        />
        {service.category && (
          <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#1C1917]/80 text-[#F8F4ED] backdrop-blur-xs">
            {service.category}
          </span>
        )}
      </Link>

      {/* 2. Concise Content Body */}
      <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between gap-2.5">
        <div className="space-y-1">
          <h3 className="text-sm sm:text-base font-serif font-bold text-[#1C1917] line-clamp-1 leading-snug">
            {service.name}
          </h3>

          {conciseSummary && (
            <p className="text-xs text-stone-600 leading-relaxed line-clamp-2">
              {conciseSummary}
            </p>
          )}

          {/* Single Duration Indicator + Accessible Benefits Details Trigger */}
          <div className="flex items-center justify-between gap-2 text-xs text-stone-600 font-medium">
            <span className="inline-flex items-center gap-1 text-stone-700">
              <Clock className="w-3.5 h-3.5 text-[#900C3F] shrink-0" />
              <span>{durationMins} mins</span>
            </span>

            {onViewDetails ? (
              <button
                type="button"
                onClick={() => onViewDetails(service)}
                className="min-h-[44px] inline-flex items-center gap-1 px-2 -mr-2 text-xs font-semibold text-[#900C3F] hover:underline shrink-0 cursor-pointer"
              >
                <span>Benefits</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            ) : (
              <Link
                to={detailPath}
                className="min-h-[44px] inline-flex items-center gap-1 px-2 -mr-2 text-xs font-semibold text-[#900C3F] hover:underline shrink-0"
              >
                <span>Details</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            )}
          </div>
        </div>

        {/* 3. Compact 44px WhatsApp CTA */}
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 shadow-2xs transition-all active:scale-[0.98] cursor-pointer select-none"
          title={`Book ${service.name} on WhatsApp`}
        >
          <MessageCircle className="w-4 h-4 fill-current shrink-0" />
          <span className="truncate">Book Now</span>
        </a>
      </div>
    </div>
  );
}
