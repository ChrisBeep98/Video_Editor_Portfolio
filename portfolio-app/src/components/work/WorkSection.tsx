"use client";

import {
  Fragment,
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import {
  EASE,
  REVEAL,
  SCRUB,
  prefersReducedMotion,
} from "@/lib/motion";
import { WORK_CONTENT, type WorkSectionContent } from "./work-content";
import { WorkScreeningOverlay } from "./WorkScreeningOverlay";
import { WorkVideoSkeleton } from "./WorkVideoSkeleton";
import styles from "./WorkSection.module.css";

interface WorkSectionProps {
  content?: WorkSectionContent;
}

interface LenisLike {
  scrollTo: (
    target: number,
    options?: { duration?: number; immediate?: boolean }
  ) => void;
  stop?: () => void;
  start?: () => void;
}

const STEP_DEG = 24; // 15 slots (3 cycles of 5) * 24deg = 360deg closed wheel
const CYCLES = [0, 1, 2];
const CAMERA_METER_TICKS = Array.from({ length: 33 }, (_, i) => i);
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

function normalizeDeg(deg: number): number {
  let d = ((deg + 180) % 360 + 360) % 360 - 180;
  if (d === -180) d = 180;
  return d;
}

/**
 * Section 2 ("La Rueda de Proyección"):
 * - Desktop & Tablet (>= 768px): Dynamic 16:9 / 9:16 viewfinder + scroll-scrubbed circular wheel.
 * - Mobile (< 768px): Full-width 3D stacked vertical cards matching the blurred backdrop,
 *   4-corner L-bracket viewfinder, and straight horizontal title sequence reference.
 */
export function WorkSection({ content = WORK_CONTENT }: WorkSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const ambientLayerRef = useRef<HTMLDivElement | null>(null);
  const ambientCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const centerStageRef = useRef<HTMLDivElement | null>(null);
  const frameWrapRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLSpanElement | null>(null);
  const wheelViewportRef = useRef<HTMLDivElement | null>(null);
  const wheelRotorRef = useRef<HTMLDivElement | null>(null);
  const slotButtonRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const mobileCardRefs = useRef<(HTMLElement | null)[]>([]);
  const mobileCardInnerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const mobileCardVeilRefs = useRef<(HTMLDivElement | null)[]>([]);
  const waitTimersRef = useRef<(number | null)[]>([]);
  const activeIndexRef = useRef(0);

  const projects = content.projects;
  const projectCount = projects.length;

  const [activeIndex, setActiveIndex] = useState(0);
  const [loadingMap, setLoadingMap] = useState<boolean[]>(() =>
    projects.map(() => false)
  );
  const [bufferMap, setBufferMap] = useState<number[]>(() =>
    projects.map(() => 0)
  );
  const [revealed, setRevealed] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalInitialTime, setModalInitialTime] = useState(0);
  const [muted, setMuted] = useState(true);
  const [latentActive, setLatentActive] = useState(false);
  const [wheelRadius, setWheelRadius] = useState(780);
  const [isDesktopScrollWheel, setIsDesktopScrollWheel] = useState(true);
  const [isMobileLayout, setIsMobileLayout] = useState(false);
  const [ratios, setRatios] = useState<number[]>(() =>
    projects.map((p) => p.aspectRatio)
  );
  const [stageBounds, setStageBounds] = useState<{
    width: number;
    height: number;
    isMobile: boolean;
  }>({ width: 1200, height: 420, isMobile: false });

  const activeProject = projects[activeIndex] ?? projects[0];
  const activeAspectRatio = ratios[activeIndex] ?? activeProject.aspectRatio;

  useEffect(() => {
    activeIndexRef.current = activeIndex;
  }, [activeIndex]);

  // Measure Row 2 available box for desktop/tablet
  useEffect(() => {
    const stageEl = centerStageRef.current;
    if (!stageEl) return;

    const measure = () => {
      const w = stageEl.clientWidth;
      const h = stageEl.clientHeight;
      if (w > 0 && h > 0) {
        setStageBounds({
          width: w,
          height: h,
          isMobile: window.innerWidth < 768,
        });
      }
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(stageEl);
    return () => ro.disconnect();
  }, [isMobileLayout]);

  const maxBoxW = stageBounds.isMobile
    ? stageBounds.width * 0.92
    : Math.min(stageBounds.width * 0.7, 880);
  const maxBoxH = Math.max(160, stageBounds.height - 34);
  const fitWidth = Math.min(maxBoxW, maxBoxH * activeAspectRatio);
  const fitHeight = fitWidth / Math.max(0.25, activeAspectRatio);
  const frameBoxStyle =
    !isMobileLayout && stageBounds.width > 0 && stageBounds.height > 0
      ? {
          width: `${Math.round(fitWidth)}px`,
          height: `${Math.round(fitHeight)}px`,
        }
      : undefined;

  // Apply circular wheel rotation & centered slot luminance (desktop/tablet)
  const applyWheelTransform = useCallback(
    (continuousIndex: number, progress: number) => {
      const rotorEl = wheelRotorRef.current;
      const wheelAngleDeg = -continuousIndex * STEP_DEG;

      if (rotorEl) {
        rotorEl.style.transform = `translate3d(0, 0, 0) rotate(${wheelAngleDeg.toFixed(3)}deg)`;
      }

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${Math.max(0.06, progress).toFixed(4)})`;
      }

      const totalSlots = CYCLES.length * projectCount;
      for (let slot = 0; slot < totalSlots; slot++) {
        const btn = slotButtonRefs.current[slot];
        if (!btn) continue;
        const baseAngle = (slot - projectCount) * STEP_DEG;
        const relAngle = Math.abs(normalizeDeg(baseAngle + wheelAngleDeg));
        const focus = clamp01(1 - relAngle / (STEP_DEG * 1.15));
        const mixPct = Math.round(32 + focus * 68);
        const scale = 0.9 + focus * 0.1;
        btn.style.color = `color-mix(in srgb, var(--color-text-primary) ${mixPct}%, var(--color-surface-bg-base))`;
        btn.style.transform = `translate(-50%, -52%) scale(${scale.toFixed(4)})`;
        btn.dataset.focused = focus > 0.62 ? "true" : "false";
      }
    },
    [projectCount]
  );

  // Responsive metrics: Desktop/Tablet (>= 768px) vs Mobile (< 768px)
  useEffect(() => {
    const updateMetrics = () => {
      const w = window.innerWidth;
      const reduced = prefersReducedMotion();
      const mobile = w < 768;
      setIsMobileLayout(mobile);
      setIsDesktopScrollWheel(!mobile && !reduced);

      if (w >= 1200) {
        setWheelRadius(Math.round(Math.min(860, Math.max(680, w * 0.56))));
      } else if (w >= 768) {
        setWheelRadius(Math.round(Math.max(540, w * 0.68)));
      }
    };

    updateMetrics();
    window.addEventListener("resize", updateMetrics, { passive: true });
    return () => window.removeEventListener("resize", updateMetrics);
  }, []);

  // Desktop & Tablet (>= 768px): 1:1 scroll-scrubbed circular wheel rotation (unchanged)
  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl || !isDesktopScrollWheel) return;

    let rafId = 0;

    const syncFromScroll = () => {
      rafId = 0;
      const vh = Math.max(1, window.innerHeight);
      const rect = sectionEl.getBoundingClientRect();
      const activeSpan = Math.max(1, sectionEl.offsetHeight - vh * 2.2);
      const rawP = clamp01((-rect.top - vh) / activeSpan);
      const continuousIndex = rawP * Math.max(1, projectCount - 1);

      applyWheelTransform(continuousIndex, rawP);

      const snapped = Math.min(
        projectCount - 1,
        Math.max(0, Math.round(continuousIndex))
      );
      if (snapped !== activeIndexRef.current) {
        activeIndexRef.current = snapped;
        setActiveIndex(snapped);
      }
    };

    const scheduleSync = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(syncFromScroll);
      }
    };

    syncFromScroll();
    window.addEventListener("scroll", scheduleSync, { passive: true });
    window.addEventListener("resize", scheduleSync, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleSync);
      window.removeEventListener("resize", scheduleSync);
    };
  }, [applyWheelTransform, isDesktopScrollWheel, projectCount]);

  // Mobile (< 768px): 3D Stacked Vertical Cards scroll physics (compositor-only transform + veil opacity)
  useEffect(() => {
    if (!isMobileLayout || prefersReducedMotion()) return;

    let rafId = 0;

    const syncMobileStack = () => {
      rafId = 0;
      const vh = Math.max(
        1,
        mobileCardRefs.current[0]?.offsetHeight ?? window.innerHeight
      );
      let currentActive = 0;

      for (let i = 0; i < projectCount; i++) {
        const cardEl = mobileCardRefs.current[i];
        const innerEl = mobileCardInnerRefs.current[i];
        const veilEl = mobileCardVeilRefs.current[i];
        if (!cardEl || !innerEl) continue;

        const rect = cardEl.getBoundingClientRect();
        if (rect.top <= vh * 0.55) {
          currentActive = i;
        }

        const nextCard = mobileCardRefs.current[i + 1];
        let cover = 0;
        if (nextCard) {
          const nextRect = nextCard.getBoundingClientRect();
          cover = clamp01((vh - nextRect.top) / vh);
        }

        const scale = 1 - cover * 0.085;
        const y = -cover * 16;
        const rx = cover * 3.5;

        innerEl.style.transform = `perspective(1100px) translate3d(0, ${y.toFixed(2)}px, 0) scale(${scale.toFixed(4)}) rotateX(${rx.toFixed(2)}deg)`;
        if (veilEl) {
          veilEl.style.opacity = (cover * 0.78).toFixed(3);
        }
      }

      if (currentActive !== activeIndexRef.current) {
        activeIndexRef.current = currentActive;
        setActiveIndex(currentActive);
      }
    };

    const scheduleSync = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(syncMobileStack);
      }
    };

    syncMobileStack();
    window.addEventListener("scroll", scheduleSync, { passive: true });
    window.addEventListener("resize", scheduleSync, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleSync);
      window.removeEventListener("resize", scheduleSync);
    };
  }, [isMobileLayout, projectCount]);

  const selectProject = useCallback(
    (targetIndex: number) => {
      const clamped = ((targetIndex % projectCount) + projectCount) % projectCount;

      if (isMobileLayout && sectionRef.current) {
        setActiveIndex(clamped);
        const vh = Math.max(
          1,
          mobileCardRefs.current[0]?.offsetHeight ?? window.innerHeight
        );
        const sectionDocTop =
          window.scrollY + sectionRef.current.getBoundingClientRect().top;
        const targetY =
          clamped === 0 ? sectionDocTop + vh : sectionDocTop + vh * (clamped + 1);
        window.scrollTo({ top: Math.round(targetY), behavior: "smooth" });
        return;
      }

      if (!isDesktopScrollWheel || !sectionRef.current) {
        setActiveIndex(clamped);
        return;
      }

      const sectionEl = sectionRef.current;
      const vh = Math.max(1, window.innerHeight);
      const activeSpan = Math.max(1, sectionEl.offsetHeight - vh * 2.2);
      const sectionDocTop = window.scrollY + sectionEl.getBoundingClientRect().top;
      const targetProgress =
        projectCount > 1 ? clamped / (projectCount - 1) : 0;
      const targetScrollY = Math.round(
        sectionDocTop + vh + targetProgress * activeSpan
      );

      const lenis = (window as unknown as { lenis?: LenisLike }).lenis;
      if (lenis) {
        lenis.scrollTo(targetScrollY, { duration: 1.05 });
      } else {
        window.scrollTo({ top: targetScrollY, behavior: "smooth" });
      }
    },
    [isDesktopScrollWheel, isMobileLayout, projectCount]
  );

  const stepProject = useCallback(
    (delta: number) => {
      selectProject(activeIndexRef.current + delta);
    },
    [selectProject]
  );

  const openScreening = useCallback((targetIndex?: number) => {
    const idx =
      typeof targetIndex === "number" ? targetIndex : activeIndexRef.current;
    const inlineTime = videoRefs.current[idx]?.currentTime ?? 0;
    setModalInitialTime(inlineTime > 0.2 ? inlineTime : 0);
    if (idx !== activeIndexRef.current) {
      activeIndexRef.current = idx;
      setActiveIndex(idx);
    }
    setModalOpen(true);
  }, []);

  const stepModalProject = useCallback(
    (delta: number) => {
      setModalInitialTime(0);
      setActiveIndex((prev) => {
        const next = ((prev + delta) % projectCount + projectCount) % projectCount;
        activeIndexRef.current = next;
        return next;
      });
    },
    [projectCount]
  );

  // Reveal flag as soon as user starts scrolling past Hero
  useEffect(() => {
    const checkReveal = () => {
      if (window.scrollY > 32 || prefersReducedMotion()) {
        setRevealed(true);
      }
    };
    checkReveal();
    window.addEventListener("scroll", checkReveal, { passive: true });
    return () => window.removeEventListener("scroll", checkReveal);
  }, []);

  // Smart Shutdown: pause loops & offscreen videos when section leaves viewport
  useEffect(() => {
    const node = sectionRef.current;
    if (!node || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setLatentActive(entry.isIntersecting);
        }
      },
      { threshold: 0.05 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const timers = waitTimersRef.current;
    return () => {
      timers.forEach((timerId) => {
        if (timerId !== null) window.clearTimeout(timerId);
      });
    };
  }, []);

  const markVideoReady = useCallback((idx: number) => {
    const pending = waitTimersRef.current[idx];
    if (pending !== null && pending !== undefined) {
      window.clearTimeout(pending);
      waitTimersRef.current[idx] = null;
    }
    setLoadingMap((prev) => {
      if (!prev[idx]) return prev;
      const next = [...prev];
      next[idx] = false;
      return next;
    });
  }, []);

  const scheduleVideoBuffering = useCallback(
    (idx: number, immediate = false) => {
      const pending = waitTimersRef.current[idx];
      if (pending !== null && pending !== undefined) {
        window.clearTimeout(pending);
        waitTimersRef.current[idx] = null;
      }

      if (immediate) {
        setLoadingMap((prev) => {
          if (prev[idx]) return prev;
          const next = [...prev];
          next[idx] = true;
          return next;
        });
        return;
      }

      waitTimersRef.current[idx] = window.setTimeout(() => {
        waitTimersRef.current[idx] = null;
        const el = videoRefs.current[idx];
        if (el && el.readyState >= 3) return;
        setLoadingMap((prev) => {
          if (prev[idx]) return prev;
          const next = [...prev];
          next[idx] = true;
          return next;
        });
      }, 180);
    },
    []
  );

  const updateVideoBuffer = useCallback(
    (idx: number, videoEl: HTMLVideoElement) => {
      const duration = videoEl.duration;
      if (!Number.isFinite(duration) || duration <= 0 || videoEl.buffered.length === 0) {
        return;
      }
      const bufferedEnd = videoEl.buffered.end(videoEl.buffered.length - 1);
      const pct = clamp01(bufferedEnd / duration);
      setBufferMap((prev) => {
        if (Math.abs((prev[idx] ?? 0) - pct) < 0.03 && pct < 0.99) {
          return prev;
        }
        const next = [...prev];
        next[idx] = pct;
        return next;
      });
    },
    []
  );

  // Play only active inline video when section is visible & revealed
  useEffect(() => {
    videoRefs.current.forEach((videoEl, idx) => {
      if (!videoEl) return;
      videoEl.muted = muted;
      if (idx === activeIndex && latentActive && revealed && !modalOpen) {
        if (videoEl.readyState >= 3) {
          markVideoReady(idx);
        } else {
          scheduleVideoBuffering(idx, true);
        }
        void videoEl.play().catch(() => {});
      } else {
        videoEl.pause();
        markVideoReady(idx);
      }
    });
  }, [
    activeIndex,
    isMobileLayout,
    latentActive,
    markVideoReady,
    modalOpen,
    muted,
    revealed,
    scheduleVideoBuffering,
  ]);

  // Low-res canvas mirror: desktop/tablet only (Hardware Symphony: disabled on mobile & during screening)
  useEffect(() => {
    if (!latentActive || isMobileLayout || modalOpen || prefersReducedMotion()) {
      return;
    }
    const canvas = ambientCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let lastTick = 0;

    const drawAmbient = (now: number) => {
      rafId = window.requestAnimationFrame(drawAmbient);
      if (now - lastTick < 80) return;
      lastTick = now;

      const activeVideo = videoRefs.current[activeIndexRef.current];
      if (activeVideo && activeVideo.readyState >= 2) {
        ctx.drawImage(activeVideo, 0, 0, canvas.width, canvas.height);
      }
    };

    rafId = window.requestAnimationFrame(drawAmbient);
    return () => window.cancelAnimationFrame(rafId);
  }, [isMobileLayout, latentActive, modalOpen]);

  // GSAP ScrollTrigger: 2-speed parallax ONLY on desktop/tablet (>= 768px)
  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl) return;

    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    const ctx = gsap.context(() => {
      if (prefersReducedMotion()) return;

      mm.add(
        "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
        () => {
          if (ambientLayerRef.current) {
            gsap.fromTo(
              ambientLayerRef.current,
              { scale: 1.14, yPercent: 3 },
              {
                scale: 1.05,
                yPercent: -5,
                ease: EASE.none,
                scrollTrigger: {
                  trigger: sectionEl,
                  start: "top top",
                  end: "bottom bottom",
                  scrub: SCRUB.heavy,
                  invalidateOnRefresh: true,
                },
              }
            );
          }

          if (frameWrapRef.current) {
            gsap.fromTo(
              frameWrapRef.current,
              { y: REVEAL.sm * 0.45 },
              {
                y: -REVEAL.sm * 0.45,
                ease: EASE.none,
                scrollTrigger: {
                  trigger: sectionEl,
                  start: "top top",
                  end: "bottom bottom",
                  scrub: SCRUB.crisp,
                  invalidateOnRefresh: true,
                },
              }
            );
          }
        }
      );
    }, sectionEl);

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, []);

  const handleSectionKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (modalOpen) return;
    if (event.key === "ArrowRight") {
      event.preventDefault();
      stepProject(1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      stepProject(-1);
    }
  };

  const handleVideoMetadata = (index: number, videoEl: HTMLVideoElement) => {
    if (videoEl.videoWidth > 0 && videoEl.videoHeight > 0) {
      const nextRatio = videoEl.videoWidth / videoEl.videoHeight;
      setRatios((prev) => {
        if (Math.abs((prev[index] ?? 0) - nextRatio) < 0.01) return prev;
        const copy = [...prev];
        copy[index] = nextRatio;
        return copy;
      });
    }
  };

  const renderFrameDock = (targetIndex?: number) => (
    <div className={styles.viewfinderControlsDock}>
      <button
        type="button"
        className={styles.frameIconBtn}
        onClick={() => setMuted((prev) => !prev)}
        aria-label={muted ? "Activar sonido" : "Silenciar sonido"}
        aria-pressed={!muted}
        title={muted ? "Activar sonido" : "Silenciar sonido"}
      >
        {muted ? (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={styles.frameIconSvg}
            aria-hidden="true"
          >
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
            <line x1="22" y1="9" x2="16" y2="15" />
            <line x1="16" y1="9" x2="22" y2="15" />
          </svg>
        ) : (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={styles.frameIconSvg}
            aria-hidden="true"
          >
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
            <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
            <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
          </svg>
        )}
      </button>

      <button
        type="button"
        className={styles.frameIconBtn}
        onClick={() => openScreening(targetIndex)}
        aria-label="Expandir video"
        title="Expandir video"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={styles.frameIconSvg}
          aria-hidden="true"
        >
          <polyline points="15 3 21 3 21 9" />
          <polyline points="9 21 3 21 3 15" />
          <line x1="21" y1="3" x2="14" y2="10" />
          <line x1="3" y1="21" x2="10" y2="14" />
        </svg>
      </button>
    </div>
  );

  return (
    <section
      ref={sectionRef}
      className={styles.workSection}
      data-theme="dark"
      data-revealed={revealed ? "true" : "false"}
      data-offscreen={!latentActive ? "true" : "false"}
      aria-label="Trabajo destacado"
      onKeyDown={handleSectionKeyDown}
    >
      <div id="work" className={styles.workAnchor} aria-hidden="true" />

      {/* ================================================================
          DESKTOP & TABLET (>= 768px): FROZEN ORIGINAL CIRCULAR WHEEL
         ================================================================ */}
      {!isMobileLayout && (
        <div className={styles.workStage}>
          <div
            ref={ambientLayerRef}
            className={styles.ambientBackdrop}
            data-latent-active={latentActive ? "true" : "false"}
            aria-hidden="true"
          >
            {projects.map((project, index) => {
              const isActive = index === activeIndex;
              return (
                <div
                  key={project.id}
                  className={styles.ambientSlide}
                  data-active={isActive ? "true" : "false"}
                  style={{ backgroundColor: project.backdropTint }}
                >
                  <Image
                    src={project.media.src}
                    alt=""
                    fill
                    sizes="100vw"
                    priority={index === 0}
                    className={styles.ambientImage}
                  />
                </div>
              );
            })}
            <canvas
              ref={ambientCanvasRef}
              width={64}
              height={36}
              className={styles.ambientLiveCanvas}
            />
            <div className={styles.ambientVignette} />
            <div className={styles.ambientNoiseOverlay} aria-hidden="true" />
          </div>

          <div className={styles.workContainer}>
            <header className={styles.topRuleBar}>
              <div className={styles.cameraMeterRow} aria-hidden="true">
                {CAMERA_METER_TICKS.map((tick) => {
                  const isCenter = tick === 16;
                  const isMajor = tick % 8 === 0;
                  const isMid = !isMajor && tick % 4 === 0;
                  const tier = isCenter
                    ? "center"
                    : isMajor
                      ? "major"
                      : isMid
                        ? "mid"
                        : "minor";

                  return (
                    <span
                      key={tick}
                      className={styles.cameraMeterTick}
                      data-tier={tier}
                    />
                  );
                })}
              </div>

              <div className={styles.topMetaRow}>
                <div className={styles.maskClip}>
                  <span className={styles.metaText} data-work-birth>
                    {content.sectionTag}
                  </span>
                </div>
                <div className={styles.maskClip}>
                  <span className={styles.metaYear} data-work-birth>
                    {activeProject.year}
                  </span>
                </div>
              </div>
            </header>

            <div ref={centerStageRef} className={styles.centerStage}>
              <div ref={frameWrapRef} className={styles.viewfinderParallaxWrap}>
                <div className={styles.viewfinderBox} style={frameBoxStyle}>
                  <div className={styles.viewfinderFrame}>
                    <button
                      type="button"
                      className={styles.viewfinderClickSurface}
                      onClick={() => openScreening()}
                      aria-label={`Expandir video: ${activeProject.discipline} (${activeProject.index})`}
                    >
                      <div className={styles.viewfinderMediaTrack}>
                        {projects.map((project, index) => {
                          const isActive = index === activeIndex;
                          const slidePhase =
                            index < activeIndex
                              ? "past"
                              : index === activeIndex
                                ? "active"
                                : "upcoming";

                          return (
                            <div
                              key={project.id}
                              className={styles.viewfinderSlide}
                              data-active={isActive ? "true" : "false"}
                              data-phase={slidePhase}
                              data-latent-active={
                                isActive && latentActive ? "true" : "false"
                              }
                            >
                              {project.media.type === "video" &&
                              project.media.videoSrc ? (
                                <>
                                  <video
                                    ref={(el) => {
                                      videoRefs.current[index] = el;
                                    }}
                                    src={project.media.videoSrc}
                                    poster={
                                      project.media.poster ?? project.media.src
                                    }
                                    crossOrigin="anonymous"
                                    muted={muted}
                                    loop
                                    playsInline
                                    preload={
                                      Math.abs(index - activeIndex) <= 1
                                        ? "auto"
                                        : "metadata"
                                    }
                                    onLoadStart={() => {
                                      if (index === activeIndex) {
                                        scheduleVideoBuffering(index, false);
                                      }
                                    }}
                                    onWaiting={() =>
                                      scheduleVideoBuffering(index, false)
                                    }
                                    onStalled={() =>
                                      scheduleVideoBuffering(index, false)
                                    }
                                    onCanPlay={() => markVideoReady(index)}
                                    onCanPlayThrough={() =>
                                      markVideoReady(index)
                                    }
                                    onPlaying={() => markVideoReady(index)}
                                    onError={() => markVideoReady(index)}
                                    onProgress={(e) =>
                                      updateVideoBuffer(index, e.currentTarget)
                                    }
                                    onLoadedMetadata={(e) => {
                                      handleVideoMetadata(
                                        index,
                                        e.currentTarget
                                      );
                                      updateVideoBuffer(index, e.currentTarget);
                                    }}
                                    className={styles.viewfinderVideo}
                                  />
                                  <WorkVideoSkeleton
                                    visible={
                                      isActive &&
                                      Boolean(loadingMap[index]) &&
                                      !modalOpen
                                    }
                                    posterSrc={
                                      project.media.poster ?? project.media.src
                                    }
                                    tint={project.backdropTint}
                                    progress={bufferMap[index] ?? 0}
                                  />
                                </>
                              ) : (
                                <Image
                                  src={project.media.src}
                                  alt={isActive ? project.media.alt : ""}
                                  fill
                                  sizes="(max-width: 1023px) 78vw, 880px"
                                  priority={index === 0}
                                  className={styles.viewfinderImage}
                                />
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </button>
                    {renderFrameDock()}
                  </div>
                </div>
              </div>
            </div>

            <div
              ref={wheelViewportRef}
              className={styles.wheelViewport}
              role="tablist"
              aria-label="Rueda circular de trabajos destacados"
            >
              <div className={styles.wheelPivotAnchor}>
                <div
                  className={styles.wheelArcRing}
                  style={{
                    width: `${wheelRadius * 2}px`,
                    height: `${wheelRadius * 2}px`,
                    marginLeft: `${-wheelRadius}px`,
                  }}
                  aria-hidden="true"
                />
                <span className={styles.wheelApexTick} aria-hidden="true" />

                <div
                  ref={wheelRotorRef}
                  className={styles.wheelRotor}
                  data-transition-mode={
                    isDesktopScrollWheel ? "scrub" : "smooth"
                  }
                  style={{ transformOrigin: `0px ${wheelRadius}px` }}
                >
                  {CYCLES.map((cycle) =>
                    projects.map((project, index) => {
                      const slotIndex = cycle * projectCount + index;
                      const baseAngle = (slotIndex - projectCount) * STEP_DEG;
                      const plusAngle = baseAngle + STEP_DEG / 2;
                      const isMiddleCycle = cycle === 1;
                      const isSelected = isMiddleCycle && index === activeIndex;
                      const isActiveLabel = index === activeIndex;

                      return (
                        <div key={`${cycle}-${project.id}`}>
                          <div
                            className={styles.wheelArm}
                            style={{
                              transformOrigin: `0px ${wheelRadius}px`,
                              transform: `rotate(${baseAngle}deg)`,
                            }}
                          >
                            <button
                              ref={(el) => {
                                slotButtonRefs.current[slotIndex] = el;
                              }}
                              type="button"
                              role={isMiddleCycle ? "tab" : undefined}
                              aria-selected={
                                isMiddleCycle ? isSelected : undefined
                              }
                              tabIndex={isMiddleCycle ? 0 : -1}
                              aria-hidden={isMiddleCycle ? undefined : true}
                              data-active={isActiveLabel ? "true" : "false"}
                              className={styles.wheelTitleButton}
                              onClick={() => selectProject(index)}
                            >
                              <span className={styles.maskClip}>
                                <span
                                  className={styles.wheelTitleText}
                                  data-work-birth
                                >
                                  {project.title}
                                </span>
                              </span>
                            </button>
                          </div>

                          <div
                            className={styles.wheelArm}
                            style={{
                              transformOrigin: `0px ${wheelRadius}px`,
                              transform: `rotate(${plusAngle}deg)`,
                            }}
                            aria-hidden="true"
                          >
                            <span className={styles.wheelPlus}>+</span>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>

            <footer className={styles.bottomMetaRow}>
              <div className={styles.bottomLeft}>
                <div className={styles.maskClip}>
                  <span className={styles.bottomLabel} data-work-birth>
                    {activeProject.discipline}
                  </span>
                </div>
              </div>

              <div className={styles.bottomCenter}>
                <div className={styles.bottomCenterGroup}>
                  <div className={styles.maskClip}>
                    <span className={styles.bottomSecondary} data-work-birth>
                      {activeProject.category}
                    </span>
                  </div>
                  <span className={styles.wheelProgressTrack} aria-hidden="true">
                    <span ref={progressBarRef} className={styles.playheadFill} />
                  </span>
                </div>
              </div>

              <div className={styles.bottomRight}>
                <div className={styles.pagerGroup}>
                  <button
                    type="button"
                    className={styles.pagerBtn}
                    onClick={() => stepProject(-1)}
                    aria-label="Proyecto anterior"
                  >
                    ←
                  </button>
                  <span className={styles.pagerCounter}>
                    <span className={styles.pagerActiveNum}>
                      {activeProject.index}
                    </span>
                    <span className={styles.pagerDivider}>/</span>
                    <span>{String(projectCount).padStart(2, "0")}</span>
                  </span>
                  <button
                    type="button"
                    className={styles.pagerBtn}
                    onClick={() => stepProject(1)}
                    aria-label="Siguiente proyecto"
                  >
                    →
                  </button>
                </div>
              </div>
            </footer>
          </div>
        </div>
      )}

      {/* ================================================================
          MOBILE (< 768px): FULL-WIDTH 3D STACKED VERTICAL CARDS
          Matches reference: blurred video bg + 4 L-bracket viewfinder +
          straight horizontal title sequence ("prev + ACTIVE + next")
         ================================================================ */}
      {isMobileLayout && (
        <div className={styles.mobileDeck}>
          {projects.map((project, index) => {
            const isActive = index === activeIndex;
            const ratio = ratios[index] ?? project.aspectRatio;
            const isPortrait = ratio < 1;

            return (
              <Fragment key={project.id}>
                <article
                  ref={(el) => {
                    mobileCardRefs.current[index] = el;
                  }}
                  className={styles.mobileDeckCard}
                  style={{ zIndex: index + 1 }}
                  data-active={isActive ? "true" : "false"}
                  aria-label={`${project.index} ${project.title}`}
                >
                  <div
                    ref={(el) => {
                      mobileCardInnerRefs.current[index] = el;
                    }}
                    className={styles.mobileCardInner}
                  >
                    {/* Layer 0: Full-bleed blurred video backdrop matching piece palette */}
                    <div
                      className={styles.mobileCardBackdrop}
                      style={{ backgroundColor: project.backdropTint }}
                      aria-hidden="true"
                    >
                      <Image
                        src={project.media.src}
                        alt=""
                        fill
                        sizes="35vw"
                        priority={index === 0}
                        className={styles.mobileCardBgBlur}
                      />
                      <div className={styles.mobileCardBgVignette} />
                      <div className={styles.ambientNoiseOverlay} aria-hidden="true" />
                    </div>

                    {/* Layer 1: Symmetric mobile composition (Left-aligned compact Meta + Video + Infinite Marquee) */}
                    <div className={styles.mobileCardGrid}>
                      <div className={styles.mobileCardMainStage}>
                        <div className={styles.mobileCardCenter}>
                          <div
                            className={styles.mobileCardFrameGroup}
                            data-portrait={isPortrait ? "true" : "false"}
                          >
                            {/* Summarized single-line metadata aligned flush-left with the video frame */}
                            <header className={styles.mobileCardHeaderMeta}>
                              <div className={styles.mobileCardHeaderRow}>
                                <span className={styles.mobileCardHeaderMid}>
                                  {project.index}/
                                  {String(projectCount).padStart(2, "0")}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span>{project.discipline}</span>
                              </div>
                            </header>

                            <div
                              className={styles.mobileCardFrame}
                              data-portrait={isPortrait ? "true" : "false"}
                            >
                              <button
                                type="button"
                                className={styles.viewfinderClickSurface}
                                onClick={() => openScreening(index)}
                                aria-label={`Expandir video: ${project.title}`}
                              >
                                {project.media.type === "video" &&
                                project.media.videoSrc ? (
                                  <video
                                    ref={(el) => {
                                      videoRefs.current[index] = el;
                                    }}
                                    src={project.media.videoSrc}
                                    poster={
                                      project.media.poster ?? project.media.src
                                    }
                                    crossOrigin="anonymous"
                                    muted={muted}
                                    loop
                                    playsInline
                                    preload={
                                      index <= activeIndex + 1 ? "auto" : "none"
                                    }
                                    onLoadStart={() => {
                                      if (index === activeIndex) {
                                        scheduleVideoBuffering(index, false);
                                      }
                                    }}
                                    onWaiting={() =>
                                      scheduleVideoBuffering(index, false)
                                    }
                                    onStalled={() =>
                                      scheduleVideoBuffering(index, false)
                                    }
                                    onCanPlay={() => markVideoReady(index)}
                                    onCanPlayThrough={() =>
                                      markVideoReady(index)
                                    }
                                    onPlaying={() => markVideoReady(index)}
                                    onError={() => markVideoReady(index)}
                                    onProgress={(e) =>
                                      updateVideoBuffer(index, e.currentTarget)
                                    }
                                    onLoadedMetadata={(e) => {
                                      handleVideoMetadata(
                                        index,
                                        e.currentTarget
                                      );
                                      updateVideoBuffer(index, e.currentTarget);
                                    }}
                                    className={styles.mobileCardVideo}
                                  />
                                ) : (
                                  <Image
                                    src={project.media.src}
                                    alt={project.media.alt}
                                    fill
                                    sizes="92vw"
                                    className={styles.viewfinderImage}
                                  />
                                )}
                              </button>

                              {project.media.type === "video" &&
                                project.media.videoSrc && (
                                  <WorkVideoSkeleton
                                    visible={
                                      isActive &&
                                      Boolean(loadingMap[index]) &&
                                      !modalOpen
                                    }
                                    posterSrc={
                                      project.media.poster ?? project.media.src
                                    }
                                    tint={project.backdropTint}
                                    progress={bufferMap[index] ?? 0}
                                  />
                                )}

                              {/* 4 white corner L-brackets */}
                              <span
                                className={styles.bracketTL}
                                aria-hidden="true"
                              />
                              <span
                                className={styles.bracketTR}
                                aria-hidden="true"
                              />
                              <span
                                className={styles.bracketBL}
                                aria-hidden="true"
                              />
                              <span
                                className={styles.bracketBR}
                                aria-hidden="true"
                              />

                              {isActive && renderFrameDock(index)}
                            </div>
                          </div>
                        </div>

                        {/* Infinite Single-Title Horizontal Carousel ("TITLE + TITLE + TITLE...") */}
                        <div className={styles.mobileCardMarqueeViewport}>
                          <h2 className={styles.srOnlyTitle}>{project.title}</h2>
                          <div
                            className={styles.mobileCardMarqueeTrack}
                            aria-hidden="true"
                          >
                            {[0, 1].map((half) => (
                              <div
                                key={half}
                                className={styles.mobileCardMarqueeHalf}
                              >
                                {[0, 1, 2, 3].map((rep) => (
                                  <Fragment key={rep}>
                                    <span
                                      className={styles.mobileCardMarqueeWord}
                                    >
                                      {project.title}
                                    </span>
                                    <span className={styles.mobileCardTitlePlus}>
                                      +
                                    </span>
                                  </Fragment>
                                ))}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Opaque dark veil darkening receding card behind incoming 3D card */}
                    <div
                      ref={(el) => {
                        mobileCardVeilRefs.current[index] = el;
                      }}
                      className={styles.mobileCardDepthVeil}
                      aria-hidden="true"
                    />
                  </div>
                </article>

                {/* Spacer below Card 0 so Hero's 1:1 lift reveals Card 0 cleanly before Card 1 rises */}
                {index === 0 && (
                  <div
                    className={styles.mobileHeroLiftSpacer}
                    aria-hidden="true"
                  />
                )}
              </Fragment>
            );
          })}
        </div>
      )}

      {/* Minimalist Full-Viewport Cinema Screening Overlay (Portaled above header) */}
      <WorkScreeningOverlay
        open={modalOpen}
        projects={projects}
        activeIndex={activeIndex}
        activeAspectRatio={activeAspectRatio}
        initialTime={modalInitialTime}
        onClose={() => setModalOpen(false)}
        onStep={stepModalProject}
      />
    </section>
  );
}
