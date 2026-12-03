/**
 * Minimal, semi-transparent "2× Speed »" indicator displayed at the top centre
 * of a playing video during press-and-hold fast playback.
 */
export default function PlaybackSpeedIndicator({ active = false, className = '' }) {
  return (
    <div
      aria-live="polite"
      aria-hidden={!active}
      className={`pointer-events-none select-none z-30 transition-all duration-200 ease-out ${
        active
          ? 'opacity-100 scale-100 translate-y-0'
          : 'opacity-0 scale-95 -translate-y-1'
      } ${className}`}
    >
      <div className="inline-flex items-center gap-1 px-3.5 py-1 rounded-full bg-black/65 text-white/95 border border-white/15 backdrop-blur-md shadow-lg text-xs font-semibold tracking-wide">
        <span>2&times; Speed</span>
        <span aria-hidden="true" className="text-rose-300 font-bold leading-none">
          &raquo;
        </span>
      </div>
    </div>
  );
}
