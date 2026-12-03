import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Reusable Instagram-style press-and-hold 2x playback speed hook.
 *
 * Activates `speedRate` (2.0x) when holding the left or right edge zone of a
 * currently playing <video> for `holdDelayMs` (250ms) via Pointer Events, and
 * restores 1.0x cleanly on release, cancel, move-beyond-slop, reel switch, or unmount.
 */
export function usePressHoldPlaybackRate({
  videoRef,
  holdDelayMs = 250,
  speedRate = 2.0,
  edgeZoneFraction = 0.35,
  moveCancelThresholdPx = 12,
  disabled = false
} = {}) {
  const [isFastForwarding, setIsFastForwarding] = useState(false);

  const holdTimerRef = useRef(null);
  const clickResetTimerRef = useRef(null);
  const activePointerIdRef = useRef(null);
  const startCoordsRef = useRef({ x: 0, y: 0 });
  const isFastForwardingRef = useRef(false);
  const suppressNextClickRef = useRef(false);

  const clearHoldTimer = useCallback(() => {
    if (holdTimerRef.current) {
      clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  }, []);

  const clearClickResetTimer = useCallback(() => {
    if (clickResetTimerRef.current) {
      clearTimeout(clickResetTimerRef.current);
      clickResetTimerRef.current = null;
    }
  }, []);

  const restoreNormalSpeed = useCallback(() => {
    clearHoldTimer();
    activePointerIdRef.current = null;

    if (videoRef?.current && videoRef.current.playbackRate !== 1.0) {
      videoRef.current.playbackRate = 1.0;
    }

    if (isFastForwardingRef.current) {
      isFastForwardingRef.current = false;
      setIsFastForwarding(false);

      // Guard against accidental tap-to-pause click immediately after releasing a hold
      suppressNextClickRef.current = true;
      clearClickResetTimer();
      clickResetTimerRef.current = setTimeout(() => {
        suppressNextClickRef.current = false;
      }, 450);
    }
  }, [clearClickResetTimer, clearHoldTimer, videoRef]);

  // Attach global pointer end/cancel/blur listeners only while a pointer gesture is active
  useEffect(() => {
    const videoEl = videoRef?.current;

    const handleWindowPointerEnd = (e) => {
      if (activePointerIdRef.current !== null && e.pointerId === activePointerIdRef.current) {
        restoreNormalSpeed();
      }
    };

    const handleWindowBlur = () => {
      if (activePointerIdRef.current !== null || isFastForwardingRef.current) {
        restoreNormalSpeed();
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden && (activePointerIdRef.current !== null || isFastForwardingRef.current)) {
        restoreNormalSpeed();
      }
    };

    window.addEventListener('pointerup', handleWindowPointerEnd);
    window.addEventListener('pointercancel', handleWindowPointerEnd);
    window.addEventListener('blur', handleWindowBlur);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    document.addEventListener('fullscreenchange', handleWindowBlur);

    return () => {
      window.removeEventListener('pointerup', handleWindowPointerEnd);
      window.removeEventListener('pointercancel', handleWindowPointerEnd);
      window.removeEventListener('blur', handleWindowBlur);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      document.removeEventListener('fullscreenchange', handleWindowBlur);
      clearHoldTimer();
      clearClickResetTimer();
      if (videoEl) {
        videoEl.playbackRate = 1.0;
      }
    };
  }, [clearClickResetTimer, clearHoldTimer, restoreNormalSpeed, videoRef]);

  const handlePointerDown = useCallback(
    (e) => {
      if (disabled) return;
      // Only primary pointer / left mouse button
      if (e.pointerType === 'mouse' && e.button !== 0) return;

      // Ignore interactive overlay controls (buttons, links, sliders)
      if (e.target?.closest?.('button, a, input, [role="slider"], [data-no-hold-speed="true"]')) {
        return;
      }

      const video = videoRef?.current;
      if (!video || video.paused || video.ended) return;

      const rect = e.currentTarget?.getBoundingClientRect?.();
      if (!rect || rect.width <= 0) return;

      const relativeX = (e.clientX - rect.left) / rect.width;
      const inLeftZone = relativeX <= edgeZoneFraction;
      const inRightZone = relativeX >= 1 - edgeZoneFraction;

      if (!inLeftZone && !inRightZone) return;

      clearHoldTimer();
      activePointerIdRef.current = e.pointerId;
      startCoordsRef.current = { x: e.clientX, y: e.clientY };

      holdTimerRef.current = setTimeout(() => {
        holdTimerRef.current = null;
        const currentVid = videoRef?.current;
        if (!currentVid || currentVid.paused || currentVid.ended) {
          restoreNormalSpeed();
          return;
        }
        currentVid.playbackRate = speedRate;
        isFastForwardingRef.current = true;
        suppressNextClickRef.current = true;
        setIsFastForwarding(true);
      }, holdDelayMs);
    },
    [clearHoldTimer, disabled, edgeZoneFraction, holdDelayMs, restoreNormalSpeed, speedRate, videoRef]
  );

  const handlePointerMove = useCallback(
    (e) => {
      if (activePointerIdRef.current === null || e.pointerId !== activePointerIdRef.current) return;

      // Before 2x triggers, cancel if the user starts swiping/dragging vertically or horizontally
      if (!isFastForwardingRef.current && holdTimerRef.current) {
        const dx = e.clientX - startCoordsRef.current.x;
        const dy = e.clientY - startCoordsRef.current.y;
        if (Math.hypot(dx, dy) > moveCancelThresholdPx) {
          clearHoldTimer();
          activePointerIdRef.current = null;
        }
      }
    },
    [clearHoldTimer, moveCancelThresholdPx]
  );

  const handlePointerUpOrCancel = useCallback(
    (e) => {
      if (activePointerIdRef.current !== null && e.pointerId === activePointerIdRef.current) {
        restoreNormalSpeed();
      }
    },
    [restoreNormalSpeed]
  );

  const consumeSuppressedClick = useCallback(() => {
    if (suppressNextClickRef.current) {
      suppressNextClickRef.current = false;
      clearClickResetTimer();
      return true;
    }
    return false;
  }, [clearClickResetTimer]);

  const handleContextMenu = useCallback((e) => {
    e.preventDefault();
  }, []);

  return {
    isFastForwarding,
    restoreNormalSpeed,
    consumeSuppressedClick,
    pressHoldHandlers: {
      onPointerDown: handlePointerDown,
      onPointerMove: handlePointerMove,
      onPointerUp: handlePointerUpOrCancel,
      onPointerCancel: handlePointerUpOrCancel,
      onPointerLeave: handlePointerUpOrCancel,
      onContextMenu: handleContextMenu
    }
  };
}
