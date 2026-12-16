"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { prefersReducedMotion } from "@/lib/motion";
import type { WorkProjectItem } from "./work-content";
import { WorkVideoSkeleton } from "./WorkVideoSkeleton";
import styles from "./WorkSection.module.css";

export interface WorkScreeningOverlayProps {
  open: boolean;
  projects: WorkProjectItem[];
  activeIndex: number;
  activeAspectRatio: number;
  initialTime?: number;
  onClose: () => void;
  onStep: (delta: number) => void;
}

interface LenisControl {
  stop?: () => void;
  start?: () => void;
}

const CLOSE_EXIT_MS = 200;

/**
 * Portaled, minimalist full-viewport cinema screening overlay.
 * Escapes section stacking contexts, locks document/Lenis scroll, hides the
 * fixed site header while active, maximizes video real estate on desktop,
 * and fills 100% viewport width on mobile.
 */
export function WorkScreeningOverlay({
  open,
  projects,
  activeIndex,
  activeAspectRatio,
  initialTime = 0,
  onClose,
  onStep,
}: WorkScreeningOverlayProps) {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const progressLineRef = useRef<HTMLSpanElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const waitTimerRef = useRef<number | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const initialSeekPendingRef = useRef(false);

  const [closing, setClosing] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [bufferProgress, setBufferProgress] = useState(0);
  const [viewport, setViewport] = useState<{
    width: number;
    height: number;
  }>({ width: 0, height: 0 });

  const projectCount = projects.length;
  const activeProject = projects[activeIndex] ?? projects[0];
  const totalStr = String(projectCount).padStart(2, "0");

  const finishClose = useCallback(() => {
    setClosing(false);
    onClose();
    previousFocusRef.current?.focus();
    previousFocusRef.current = null;
  }, [onClose]);

  const requestAnimatedClose = useCallback(() => {
    if (prefersReducedMotion()) {
      finishClose();
      return;
    }
    if (closing) return;
    setClosing(true);
    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null;
      finishClose();
    }, CLOSE_EXIT_MS);
  }, [closing, finishClose]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
      if (waitTimerRef.current !== null) {
        window.clearTimeout(waitTimerRef.current);
      }
    };
  }, []);

  const markModalReady = useCallback(() => {
    if (waitTimerRef.current !== null) {
      window.clearTimeout(waitTimerRef.current);
      waitTimerRef.current = null;
    }
    setIsBuffering(false);
  }, []);

  const scheduleModalBuffering = useCallback((immediate = false) => {
    if (waitTimerRef.current !== null) {
      window.clearTimeout(waitTimerRef.current);
      waitTimerRef.current = null;
    }
    if (immediate) {
      setIsBuffering(true);
      return;
    }
    waitTimerRef.current = window.setTimeout(() => {
      waitTimerRef.current = null;
      const el = videoRef.current;
      if (el && el.readyState >= 3) return;
      setIsBuffering(true);
    }, 180);
  }, []);

  const updateModalBuffer = useCallback((videoEl: HTMLVideoElement) => {
    const duration = videoEl.duration;
    if (!Number.isFinite(duration) || duration <= 0 || videoEl.buffered.length === 0) {
      return;
    }
    const bufferedEnd = videoEl.buffered.end(videoEl.buffered.length - 1);
    const pct = Math.min(1, Math.max(0, bufferedEnd / duration));
    setBufferProgress((prev) =>
      Math.abs(prev - pct) < 0.03 && pct < 0.99 ? prev : pct
    );
  }, []);

  // Track initialTime seek only for the opening session
  useEffect(() => {
    if (open) {
      initialSeekPendingRef.current = initialTime > 0.2;
    } else {
      initialSeekPendingRef.current = false;
    }
  }, [open, initialTime]);

  // Lock page & Lenis scroll, hide fixed site header, manage focus
  useEffect(() => {
    if (!open) return;

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    document.documentElement.dataset.screeningOpen = "true";

    const win = window as unknown as { lenis?: LenisControl };
    win.lenis?.stop?.();

    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 30);

    return () => {
      window.clearTimeout(focusTimer);
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      delete document.documentElement.dataset.screeningOpen;
      win.lenis?.start?.();
    };
  }, [open]);

  // Keyboard shortcuts (Escape / ArrowLeft / ArrowRight)
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        requestAnimatedClose();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        initialSeekPendingRef.current = false;
        onStep(1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        initialSeekPendingRef.current = false;
        onStep(-1);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onStep, requestAnimatedClose]);

  // Measure viewport on open & resize for desktop aspect-fit sizing
  useEffect(() => {
    if (!open) return;

    const updateViewport = () => {
      setViewport({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };

    updateViewport();
    window.addEventListener("resize", updateViewport, { passive: true });
    return () => window.removeEventListener("resize", updateViewport);
  }, [open]);

  // Sync playback + live bottom amber hairline progress
  useEffect(() => {
    if (!open) return;
    const videoEl = videoRef.current;
    const lineEl = progressLineRef.current;

    if (lineEl) {
      lineEl.style.transform = "scaleX(0)";
    }
    if (!videoEl) return;

    setBufferProgress(0);
    if (videoEl.readyState >= 3) {
      markModalReady();
    } else {
      scheduleModalBuffering(true);
    }

    let rafId = 0;
    const reduced = prefersReducedMotion();

    const syncProgress = () => {
      if (!lineEl || !videoEl) return;
      const duration = videoEl.duration;
      const pct =
        Number.isFinite(duration) && duration > 0
          ? Math.min(1, Math.max(0, videoEl.currentTime / duration))
          : 0;
      lineEl.style.transform = `scaleX(${pct.toFixed(4)})`;
    };

    const tick = () => {
      syncProgress();
      if (!videoEl.paused && !videoEl.ended) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const startRaf = () => {
      if (reduced || rafId) return;
      rafId = window.requestAnimationFrame(tick);
    };

    const stopRaf = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const handleLoadedMetadata = () => {
      if (
        initialSeekPendingRef.current &&
        Number.isFinite(videoEl.duration) &&
        initialTime < videoEl.duration - 0.25
      ) {
        videoEl.currentTime = initialTime;
      }
      initialSeekPendingRef.current = false;
      syncProgress();
    };

    const attemptAutoPlay = async () => {
      videoEl.muted = false;
      try {
        await videoEl.play();
      } catch {
        videoEl.muted = true;
        try {
          await videoEl.play();
        } catch {
          // User can trigger playback via native controls
        }
      }
    };

    videoEl.addEventListener("loadedmetadata", handleLoadedMetadata);
    videoEl.addEventListener("play", startRaf);
    videoEl.addEventListener("pause", stopRaf);
    videoEl.addEventListener("ended", stopRaf);
    videoEl.addEventListener("timeupdate", syncProgress);

    if (videoEl.readyState >= 1) {
      handleLoadedMetadata();
    }
    void attemptAutoPlay();

    return () => {
      stopRaf();
      videoEl.removeEventListener("loadedmetadata", handleLoadedMetadata);
      videoEl.removeEventListener("play", startRaf);
      videoEl.removeEventListener("pause", stopRaf);
      videoEl.removeEventListener("ended", stopRaf);
      videoEl.removeEventListener("timeupdate", syncProgress);
    };
  }, [
    open,
    activeProject.id,
    initialTime,
    markModalReady,
    scheduleModalBuffering,
  ]);

  if (!open || typeof document === "undefined") return null;

  const isMobileViewport = viewport.width > 0 && viewport.width < 768;
  let desktopFrameStyle: CSSProperties | undefined;

  if (!isMobileViewport && viewport.width > 0 && viewport.height > 0) {
    const padX = Math.min(152, Math.max(96, viewport.width * 0.1));
    const padY = Math.min(84, Math.max(56, viewport.height * 0.085));
    const availW = Math.max(280, viewport.width - padX);
    const availH = Math.max(220, viewport.height - padY);
    const fitW = Math.min(availW, availH * activeAspectRatio);
    const fitH = fitW / Math.max(0.25, activeAspectRatio);
    desktopFrameStyle = {
      width: `${Math.round(fitW)}px`,
      height: `${Math.round(fitH)}px`,
    };
  }

  const handleStepClick = (delta: number) => {
    initialSeekPendingRef.current = false;
    onStep(delta);
  };

  return createPortal(
    <div
      className={styles.screeningOverlay}
      data-theme="dark"
      data-closing={closing ? "true" : "false"}
      role="dialog"
      aria-modal="true"
      aria-label={`Proyección: ${activeProject.title}`}
      onClick={requestAnimatedClose}
    >
      <header
        className={styles.screeningTopBar}
        onClick={(event) => event.stopPropagation()}
      >
        <div className={styles.screeningIdentity}>
          <span className={styles.screeningLiveDot} aria-hidden="true" />
          <span className={styles.screeningCounter}>
            <span className={styles.screeningCounterCurrent}>
              {activeProject.index}
            </span>
            <span className={styles.screeningCounterSlash}>/</span>
            <span>{totalStr}</span>
          </span>
          <span key={activeProject.id} className={styles.screeningTitleMask}>
            <span className={styles.screeningTitleText}>
              {activeProject.title}
            </span>
          </span>
        </div>

        <div className={styles.screeningTopActions}>
          <button
            type="button"
            className={styles.screeningMobileNavBtn}
            onClick={() => handleStepClick(-1)}
            aria-label="Video anterior"
          >
            <svg
              viewBox="0 0 20 20"
              width="15"
              height="15"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <polyline points="12.5 4.5 7 10 12.5 15.5" />
            </svg>
          </button>

          <button
            type="button"
            className={styles.screeningMobileNavBtn}
            onClick={() => handleStepClick(1)}
            aria-label="Siguiente video"
          >
            <svg
              viewBox="0 0 20 20"
              width="15"
              height="15"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <polyline points="7.5 4.5 13 10 7.5 15.5" />
            </svg>
          </button>

          <span className={styles.screeningEscHint} aria-hidden="true">
            ESC
          </span>

          <button
            ref={closeBtnRef}
            type="button"
            className={styles.screeningCloseBtn}
            onClick={requestAnimatedClose}
            aria-label="Cerrar proyección"
          >
            <svg
              viewBox="0 0 20 20"
              width="16"
              height="16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              className={styles.screeningCloseIcon}
              aria-hidden="true"
            >
              <line x1="4.5" y1="4.5" x2="15.5" y2="15.5" />
              <line x1="15.5" y1="4.5" x2="4.5" y2="15.5" />
            </svg>
          </button>
        </div>
      </header>

      <button
        type="button"
        className={`${styles.screeningEdgeNav} ${styles.screeningEdgePrev}`}
        onClick={(event) => {
          event.stopPropagation();
          handleStepClick(-1);
        }}
        aria-label="Video anterior"
      >
        <svg
          viewBox="0 0 24 24"
          width="20"
          height="20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <polyline points="15 18 9 12 15 6" />
        </svg>
      </button>

      <button
        type="button"
        className={`${styles.screeningEdgeNav} ${styles.screeningEdgeNext}`}
        onClick={(event) => {
          event.stopPropagation();
          handleStepClick(1);
        }}
        aria-label="Siguiente video"
      >
        <svg
          viewBox="0 0 24 24"
          width="20"
          height="20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <polyline points="9 18 15 12 9 6" />
        </svg>
      </button>

      <div
        className={styles.screeningStage}
        onClick={(event) => event.stopPropagation()}
      >
        <div
          key={activeProject.id}
          className={styles.screeningFrame}
          style={desktopFrameStyle}
        >
          {activeProject.media.type === "video" &&
          activeProject.media.videoSrc ? (
            <>
              <video
                ref={videoRef}
                key={activeProject.media.videoSrc}
                src={activeProject.media.videoSrc}
                poster={activeProject.media.poster ?? activeProject.media.src}
                controls
                autoPlay
                loop
                playsInline
                onLoadStart={() => scheduleModalBuffering(false)}
                onWaiting={() => scheduleModalBuffering(false)}
                onStalled={() => scheduleModalBuffering(false)}
                onCanPlay={markModalReady}
                onCanPlayThrough={markModalReady}
                onPlaying={markModalReady}
                onError={markModalReady}
                onProgress={(e) => updateModalBuffer(e.currentTarget)}
                onLoadedMetadata={(e) => updateModalBuffer(e.currentTarget)}
                className={styles.screeningVideo}
              />
              <WorkVideoSkeleton
                visible={isBuffering}
                posterSrc={activeProject.media.poster ?? activeProject.media.src}
                tint={activeProject.backdropTint}
                progress={bufferProgress}
              />
            </>
          ) : (
            <Image
              src={activeProject.media.src}
              alt={activeProject.media.alt}
              fill
              sizes="100vw"
              className={styles.screeningImage}
            />
          )}
        </div>
      </div>

      <div className={styles.screeningProgressTrack} aria-hidden="true">
        <span ref={progressLineRef} className={styles.screeningProgressFill} />
      </div>
    </div>,
    document.body
  );
}
