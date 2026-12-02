import { useRef, useEffect } from 'react';
import {
  handleImageError,
  DEFAULT_SALON_PLACEHOLDER
} from '../../utils/imageUrl';

/**
 * Shared background media layer that shows a compressed poster <img> by default
 * and mounts a silent, looped <video> preview only while hovering on desktop.
 */
export function HoverVideoLayer({
  posterSrc,
  alt = 'Salon Video Poster',
  videoSrc = '',
  shouldPlay = false,
  isPlaying = false,
  onPlayingChange = () => {},
  loading = 'lazy',
  imgClassName = 'w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105 opacity-95',
  videoClassName = 'absolute inset-0 w-full h-full object-cover object-top transition-opacity duration-300 pointer-events-none'
}) {
  const videoRef = useRef(null);

  useEffect(() => {
    const el = videoRef.current;
    if (!shouldPlay || !videoSrc || !el) return undefined;

    el.muted = true;
    el.defaultMuted = true;
    el.volume = 0;

    const playPromise = el.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {});
    }

    return () => {
      try {
        el.pause();
        el.removeAttribute('src');
        el.load();
      } catch {
        // Ignore cleanup errors during rapid hover/leave transitions
      }
    };
  }, [shouldPlay, videoSrc]);

  return (
    <>
      <img
        src={posterSrc}
        alt={alt}
        loading={loading}
        decoding="async"
        className={imgClassName}
        onError={(e) => handleImageError(e, DEFAULT_SALON_PLACEHOLDER)}
      />

      {shouldPlay && videoSrc && (
        <video
          ref={videoRef}
          src={videoSrc}
          poster={posterSrc}
          muted
          playsInline
          autoPlay
          loop
          preload="auto"
          aria-hidden="true"
          onPlaying={() => onPlayingChange(true)}
          onEnded={() => onPlayingChange(false)}
          onError={() => onPlayingChange(false)}
          className={`${videoClassName} ${isPlaying ? 'opacity-100' : 'opacity-0'}`}
        />
      )}
    </>
  );
}
