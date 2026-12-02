import { Link } from 'react-router-dom';
import { resolveImageUrl, getOptimizedImageUrl, handleImageError, DEFAULT_SALON_PLACEHOLDER } from '../../utils/imageUrl';
import { getHinglishSubtitle } from '../../utils/hinglishSubtitles';
import { slugifyServiceName } from '../../config/salonConfig';
import { MessageCircle, Clock, Check, ArrowRight } from 'lucide-react';

/**
 * ServiceCard
 * 
 * Simplified, mobile-first service card tailored for local customers:
 * 1. Service Image with category & typical duration badge (links to service details)
 * 2. Service Name & Hinglish Subtitle
 * 3. What's included highlights + typical duration (no prices displayed)
 * 4. 1-Tap Direct 'Book on WhatsApp' CTA + chat confirmation note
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
  const serviceSlug = service.slug || slugifyServiceName(service.name) || service._id;
  const detailPath = `/services/${serviceSlug}`;
  const durationMins = service.duration || 45;
  const topFeatures = Array.isArray(service.features) ? service.features.slice(0, 2) : [];

  const whatsappText = [
    `Namaste Enrich Salon! I would like to book "${service.name}".`,
    `Preferred Date & Time: [Enter Date / Time]`,
    `Please confirm available time slots in chat.`
  ].join('\n');

  const whatsappUrl = `https://wa.me/919667900313?text=${encodeURIComponent(whatsappText)}`;

  return (
    <div className="bg-white rounded-2xl border border-stone-200/90 overflow-hidden shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between group">
      
      {/* 1. Service Image */}
      <Link
        to={detailPath}
        className="block relative aspect-[4/3] w-full overflow-hidden bg-stone-100 cursor-pointer"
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
        
        {/* Category badge on top-left */}
        {service.category && (
          <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-stone-900/80 text-white backdrop-blur-xs">
            {service.category}
          </span>
        )}

        {/* Typical duration badge on bottom-right */}
        <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-white/95 text-stone-800 shadow-xs backdrop-blur-xs">
          <Clock className="w-3 h-3 text-rose-700" />
          <span>~{durationMins} mins</span>
        </span>
      </Link>

      {/* 2. Service Name, Hinglish Subtitle, Duration & Inclusions */}
      <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between space-y-2.5">
        <div className="space-y-1.5">
          <Link
            to={detailPath}
            className="block hover:text-rose-700 transition-colors"
          >
            <h3 className="text-xs sm:text-sm font-bold text-stone-900 line-clamp-1 leading-snug">
              {service.name}
            </h3>
          </Link>

          {/* Hinglish Subtitle Explainer */}
          {hinglishSubtitle && (
            <p className="text-[11px] text-rose-800 font-medium leading-snug line-clamp-2 bg-rose-50/80 border border-rose-100 rounded-lg px-2 py-1">
              ✨ {hinglishSubtitle}
            </p>
          )}

          {/* Included highlights & Typical Duration before WhatsApp */}
          <div className="space-y-1 pt-0.5">
            <div className="flex items-center justify-between text-[11px] text-stone-600 font-medium">
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3 h-3 text-rose-600 shrink-0" />
                <span>Typical: {durationMins} mins</span>
              </span>
              <Link
                to={detailPath}
                className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-rose-700 hover:underline shrink-0"
              >
                <span>Details</span>
                <ArrowRight className="w-2.5 h-2.5" />
              </Link>
            </div>

            {topFeatures.length > 0 && (
              <ul className="space-y-0.5">
                {topFeatures.map((feat, idx) => (
                  <li key={idx} className="flex items-center gap-1 text-[10px] text-stone-500 leading-tight">
                    <Check className="w-3 h-3 text-emerald-600 shrink-0" />
                    <span className="truncate">{feat}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* 3. 1-Tap WhatsApp Booking CTA & Chat Confirmation Note */}
        <div className="pt-1 space-y-1">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 shadow-2xs transition-all active:scale-95 cursor-pointer select-none"
            title="Book this service on WhatsApp"
          >
            <MessageCircle className="w-3.5 h-3.5 fill-current shrink-0" />
            <span className="truncate">Book on WhatsApp</span>
          </a>
          <p className="text-[10px] text-stone-500 text-center leading-tight">
            Salon confirms time slot in chat
          </p>
        </div>
      </div>

    </div>
  );
}
