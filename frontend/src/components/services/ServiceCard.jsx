import { resolveImageUrl, getOptimizedImageUrl, handleImageError, DEFAULT_SALON_PLACEHOLDER } from '../../utils/imageUrl';
import { getHinglishSubtitle } from '../../utils/hinglishSubtitles';
import { MessageCircle, Clock } from 'lucide-react';

/**
 * ServiceCard
 *
 * Clean service card with 4:3 image ratio, 16px border radius,
 * single duration indicator, concise summary, and 44px WhatsApp Book Now CTA.
 */
export default function ServiceCard({ service }) {
  const rawImage =
    service.images?.[0]?.url ||
    (typeof service.images?.[0] === 'string' ? service.images[0] : '') ||
    service.image ||
    service.imageUrl ||
    '';
  const imageUrl = getOptimizedImageUrl(resolveImageUrl(rawImage, DEFAULT_SALON_PLACEHOLDER), { width: 520 });

  const hinglishSubtitle = getHinglishSubtitle(service);
  const durationMins = service.duration || 45;
  const conciseSummary = hinglishSubtitle || service.description || '';

  const whatsappText = [
    `Namaste Enrich Salon! I would like to book "${service.name}".`,
    `Preferred Date & Time: [Enter Date / Time]`,
    `Please confirm appointment timing in chat.`
  ].join('\n');

  const whatsappUrl = `https://wa.me/919667900313?text=${encodeURIComponent(whatsappText)}`;

  return (
    <div className="bg-white rounded-2xl border border-[#C6A76A]/30 overflow-hidden shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between h-full group">
      {/* 1. Service Image (Clean 4:3 Frame) */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-stone-100 shrink-0">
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
      </div>

      {/* 2. Concise Content Body */}
      <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between gap-2.5">
        <div className="space-y-1.5">
          <h3 className="text-sm sm:text-base font-serif font-bold text-[#1C1917] line-clamp-1 leading-snug">
            {service.name}
          </h3>

          {conciseSummary && (
            <p className="text-xs text-stone-600 leading-relaxed line-clamp-2">
              {conciseSummary}
            </p>
          )}

          {/* Single Duration Indicator */}
          <div className="pt-0.5 text-xs text-stone-700 font-medium">
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-[#900C3F] shrink-0" />
              <span>{durationMins} mins</span>
            </span>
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
