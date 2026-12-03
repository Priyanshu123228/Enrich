import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Play, Clock, Film, ArrowRight } from 'lucide-react';
import { getVideoPosterUrl, DEFAULT_SALON_PLACEHOLDER } from '../utils/imageUrl';
import { HoverVideoLayer } from './gallery/HoverVideoPreview';
import { useHoverVideoPreview } from '../hooks/useHoverVideoPreview';

/**
 * Format video duration in seconds to MM:SS or Xs
 */
function formatVideoDuration(seconds) {
  if (!seconds || seconds <= 0) return '';
  if (seconds < 60) return `${seconds}s`;
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

const DEFAULT_FALLBACK_REELS = [
  {
    _id: 'fallback_reel_1',
    title: 'Couture Bridal Hair & Veil Placement',
    category: 'Bridal',
    url: 'https://res.cloudinary.com/dzahy6r3o/video/upload/v1792226953/enrich/direct_uploads/qkdiswgerwtf7heyyamp.mp4',
    thumbnail: 'https://res.cloudinary.com/dzahy6r3o/video/upload/so_1,f_auto,q_auto:good,w_540,c_limit/v1792226953/enrich/direct_uploads/qkdiswgerwtf7heyyamp.jpg',
    duration: 45,
    description: 'Behind the scenes styling featuring intricate crown braiding and veil pinning.'
  },
  {
    _id: 'fallback_reel_2',
    title: 'New Vibes Studio Tour',
    category: 'Salon Tour',
    url: 'https://res.cloudinary.com/dzahy6r3o/video/upload/v1792226758/enrich/direct_uploads/qafpuiy3hlluqdftavcv.mp4',
    thumbnail: 'https://res.cloudinary.com/dzahy6r3o/video/upload/so_1,f_auto,q_auto:good,w_540,c_limit/v1792226758/enrich/direct_uploads/qafpuiy3hlluqdftavcv.jpg',
    duration: 36,
    description: 'Step inside Enrich Ladies Beauty Parlor at Sharda Heights, Sikar.'
  },
  {
    _id: 'fallback_reel_3',
    title: 'Chrome Ombre Nail Art',
    category: 'Nails',
    url: 'https://res.cloudinary.com/dzahy6r3o/video/upload/v1792226670/enrich/direct_uploads/y96ogvxcfdc6iqbqs35j.mp4',
    thumbnail: 'https://res.cloudinary.com/dzahy6r3o/video/upload/so_1,f_auto,q_auto:good,w_540,c_limit/v1792226670/enrich/direct_uploads/y96ogvxcfdc6iqbqs35j.jpg',
    duration: 75,
    description: 'Mirror-finish French ombre gel nails sculpted in studio.'
  },
  {
    _id: 'fallback_reel_4',
    title: 'Client Experience & Glow',
    category: 'Reviews',
    url: 'https://res.cloudinary.com/dzahy6r3o/video/upload/v1792226785/enrich/direct_uploads/vw13ercmaiu47gvomdxb.mp4',
    thumbnail: 'https://res.cloudinary.com/dzahy6r3o/video/upload/so_1,f_auto,q_auto:good,w_540,c_limit/v1792226785/enrich/direct_uploads/vw13ercmaiu47gvomdxb.jpg',
    duration: 20,
    description: 'Real smiles and glowing feedback from clients at Enrich.'
  }
];

function HomeReelCard({ video, onSelectVideo, isPreviewDisabled = false }) {
  const posterSrc = getVideoPosterUrl(video, DEFAULT_SALON_PLACEHOLDER, { width: 540 });
  const {
    videoSrc,
    shouldRenderVideo,
    isPlaying,
    setIsPlaying,
    stopPreview,
    hoverProps
  } = useHoverVideoPreview({ video, disabled: isPreviewDisabled });

  const handleActivate = () => {
    stopPreview();
    onSelectVideo(video);
  };

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={`Watch reel: ${video.title || 'Salon transformation'}`}
      {...hoverProps}
      onClick={handleActivate}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleActivate();
        }
      }}
      className="group relative rounded-2xl overflow-hidden bg-stone-950 border border-[#C6A76A]/25 hover:border-[#900C3F] shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between aspect-[9/16] w-[58vw] sm:w-[40vw] md:w-[30vw] lg:w-auto shrink-0 snap-start cursor-pointer select-none active:scale-[0.98]"
    >
      {/* Background Media Container */}
      <div className="absolute inset-0 w-full h-full overflow-hidden bg-stone-950">
        <HoverVideoLayer
          posterSrc={posterSrc}
          alt={video.title || 'Salon Reel Poster'}
          videoSrc={videoSrc}
          shouldPlay={shouldRenderVideo}
          isPlaying={isPlaying}
          onPlayingChange={setIsPlaying}
          loading="lazy"
        />
        <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-stone-950/75 via-stone-950/25 to-transparent pointer-events-none z-10" />
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-stone-950 via-stone-950/70 to-transparent pointer-events-none z-10" />
      </div>

      {/* Top Overlay: Clean Non-Overflowing Category & Duration */}
      <div className="relative p-3 flex items-center justify-between gap-2 z-10 min-w-0">
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/60 text-stone-100 border border-white/15 text-[11px] font-medium backdrop-blur-xs min-w-0 max-w-[65%]">
          <Film className="w-3 h-3 text-[#C6A76A] shrink-0" />
          <span className="truncate">{video.category || 'Studio'}</span>
        </span>

        {video.duration ? (
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-black/60 text-stone-100 text-[11px] font-medium backdrop-blur-xs border border-white/15 shrink-0">
            <Clock className="w-3 h-3 text-[#C6A76A] shrink-0" />
            <span>{formatVideoDuration(video.duration)}</span>
          </span>
        ) : null}
      </div>

      {/* Center Play Indicator */}
      <div
        className={`relative flex items-center justify-center z-10 my-auto transition-all duration-300 pointer-events-none ${
          isPlaying ? 'opacity-0 scale-75' : 'opacity-100 scale-100'
        }`}
      >
        <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#900C3F]/90 text-white border border-white/80 flex items-center justify-center shadow-lg transition-transform duration-300 group-hover:scale-110">
          <Play className="w-5 h-5 sm:w-6 sm:h-6 fill-current ml-0.5 text-white" />
        </div>
      </div>

      {/* Bottom Overlay: Title */}
      <div className="relative p-3 sm:p-4 z-10 space-y-1 min-w-0">
        <h3 className="text-sm font-serif font-bold text-white tracking-tight leading-snug line-clamp-2 drop-shadow-sm">
          {video.title || 'Studio Transformation'}
        </h3>
        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#C6A76A]">
          <span>{isPlaying ? 'Tap for sound' : 'Watch reel'}</span>
          <ArrowRight className="w-3 h-3 shrink-0" />
        </span>
      </div>
    </div>
  );
}

/**
 * HomeReelsSection
 *
 * Mobile: Horizontal swipeable 9:16 carousel showing ~1.5-2 cards cleanly.
 * Desktop: Clean 4-column showcase with muted hover preview & fullscreen playback.
 */
export default function HomeReelsSection({
  videos = [],
  onSelectVideo = () => {},
  isPreviewDisabled = false
}) {
  const displayReels = useMemo(() => {
    const list = Array.isArray(videos) && videos.length > 0 ? videos : [];
    if (list.length >= 4) {
      return list.slice(0, 6);
    }
    const existingIds = new Set(list.map((v) => v._id || v.id));
    const needed = 4 - list.length;
    const fillers = DEFAULT_FALLBACK_REELS.filter((f) => !existingIds.has(f._id)).slice(0, needed);
    return [...list, ...fillers].slice(0, 4);
  }, [videos]);

  return (
    <section
      aria-label="Studio Reels and Transformations"
      className="bg-[#F8F4ED] text-[#1C1917] py-10 sm:py-16 lg:py-20 border-y border-stone-200/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <span className="text-xs font-bold text-[#900C3F] uppercase tracking-widest block">
              Studio Reels
            </span>
            <h2 className="text-[26px] sm:text-4xl font-serif font-bold text-[#1C1917] tracking-tight leading-tight">
              Real Transformations, Filmed Live
            </h2>
            <p className="text-sm text-stone-600 max-w-xl">
              Watch our bridal artistry, nail work, and studio moments in motion.
            </p>
          </div>

          <Link
            to="/gallery?type=video"
            className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-white hover:bg-stone-50 text-[#900C3F] border border-[#C6A76A]/50 font-semibold text-sm transition-colors shadow-2xs shrink-0 w-full sm:w-auto"
          >
            <span>View All Reels</span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </Link>
        </div>

        {/* Horizontal Swipe Carousel on Mobile -> 4-Column Grid on Desktop */}
        <div className="flex lg:grid lg:grid-cols-4 gap-3.5 sm:gap-5 lg:gap-6 overflow-x-auto lg:overflow-visible snap-x snap-mandatory -mx-4 px-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0 pb-2 scrollbar-none">
          {displayReels.slice(0, 4).map((reel) => (
            <HomeReelCard
              key={reel._id || reel.id || reel.title}
              video={reel}
              onSelectVideo={onSelectVideo}
              isPreviewDisabled={isPreviewDisabled}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
