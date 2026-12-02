import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { resolveImageUrl } from '../utils/imageUrl';

/**
 * Checks whether the current device supports true desktop mouse hover previews.
 * Returns false on touch-only devices, SSR, and when reduced motion is preferred.
 */
function supportsHoverPreview() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  const hasFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return hasFinePointer && !prefersReducedMotion;
}

/**
 * Coordinates muted desktop hover-to-play video previews while keeping
 * poster-first mobile performance (zero <video> tags or downloads before hover/tap).
 */
export function useHoverVideoPreview({
  video,
  enabled = true,
  disabled = false,
  delayMs = 120
} = {}) {
  const [shouldRenderVideo, setShouldRenderVideo] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const hoverTimerRef = useRef(null);

  const videoSrc = useMemo(() => {
    if (!enabled || !video) return '';
    return resolveImageUrl(video.url || video.videoUrl, '');
  }, [enabled, video]);

  const canPreview = enabled && !disabled && Boolean(videoSrc);

  const clearHoverTimer = useCallback(() => {
    if (hoverTimerRef.current) {
      clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
  }, []);

  const stopPreview = useCallback(() => {
    clearHoverTimer();
    setShouldRenderVideo(false);
    setIsPlaying(false);
  }, [clearHoverTimer]);

  const handlePointerEnter = useCallback(
    (e) => {
      if (!canPreview || !supportsHoverPreview()) return;
      if (e?.pointerType && e.pointerType !== 'mouse') return;

      clearHoverTimer();
      hoverTimerRef.current = setTimeout(() => {
        setShouldRenderVideo(true);
      }, delayMs);
    },
    [canPreview, clearHoverTimer, delayMs]
  );

  // Cancel any pending hover timer when preview is disabled
  useEffect(() => {
    if (!canPreview) {
      clearHoverTimer();
    }
  }, [canPreview, clearHoverTimer]);

  // Pause preview when tab becomes hidden and cleanup timer on unmount
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (typeof document !== 'undefined' && document.hidden) {
        stopPreview();
      }
    };
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', handleVisibilityChange);
    }
    return () => {
      clearHoverTimer();
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', handleVisibilityChange);
      }
    };
  }, [clearHoverTimer, stopPreview]);

  const activeShouldRenderVideo = canPreview && shouldRenderVideo;
  const activeIsPlaying = activeShouldRenderVideo && isPlaying;

  return {
    videoSrc,
    shouldRenderVideo: activeShouldRenderVideo,
    isPlaying: activeIsPlaying,
    setIsPlaying,
    stopPreview,
    hoverProps: {
      onPointerEnter: handlePointerEnter,
      onPointerLeave: stopPreview,
      onTouchStart: stopPreview
    }
  };
}
