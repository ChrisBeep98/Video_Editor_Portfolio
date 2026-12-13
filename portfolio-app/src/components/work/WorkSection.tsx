"use client";

import {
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
import styles from "./WorkSection.module.css";

interface WorkSectionProps {
  content?: WorkSectionContent;
}

interface LenisLike {
  scrollTo: (
    target: number,
    options?: { duration?: number; immediate?: boolean }
  ) => void;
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
 * Section 2 ("La Rueda de Proyección"): Full-bleed blurred atmospheric showcase
 * revealed directly underneath the lifting Hero curtain, with a centered cinema
 * viewfinder that morphs dynamically to each video's aspect ratio (16:9 / 9:16),
 * live-mirrors active video luminance into the blurred backdrop, and syncs 1:1
 * with a symmetric downward-curving circular title wheel on scroll.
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
  const activeIndexRef = useRef(0);

  const projects = content.projects;
  const projectCount = projects.length;

  const [activeIndex, setActiveIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [muted, setMuted] = useState(true);
  const [latentActive, setLatentActive] = useState(false);
  const [wheelRadius, setWheelRadius] = useState(780);
  const [isDesktopScrollWheel, setIsDesktopScrollWheel] = useState(true);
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

  // Measure Row 2 available box so any aspect ratio (16:9 desktop or 9:16 mobile) fits cleanly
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
          isMobile: window.innerWidth < 640,
        });
      }
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(stageEl);
    return () => ro.disconnect();
  }, []);

  const maxBoxW = stageBounds.isMobile
    ? stageBounds.width * 0.92
    : Math.min(stageBounds.width * 0.7, 880);
  const maxBoxH = Math.max(160, stageBounds.height - 34);
  const fitWidth = Math.min(maxBoxW, maxBoxH * activeAspectRatio);
  const fitHeight = fitWidth / Math.max(0.25, activeAspectRatio);
  const frameBoxStyle =
    stageBounds.width > 0 && stageBounds.height > 0
      ? {
          width: `${Math.round(fitWidth)}px`,
          height: `${Math.round(fitHeight)}px`,
        }
      : undefined;

  // Apply wheel rotation & centered slot luminance directly to DOM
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

  // Measure responsive wheel radius & desktop/mobile mode
  useEffect(() => {
    const updateMetrics = () => {
      const w = window.innerWidth;
      const reduced = prefersReducedMotion();
      const desktopMode = w >= 768 && !reduced;
      setIsDesktopScrollWheel(desktopMode);

      if (w >= 1200) {
        setWheelRadius(Math.round(Math.min(860, Math.max(680, w * 0.56))));
      } else if (w >= 768) {
        setWheelRadius(Math.round(Math.max(540, w * 0.68)));
      } else {
        setWheelRadius(Math.round(Math.max(360, w * 0.95)));
      }
    };

    updateMetrics();
    window.addEventListener("resize", updateMetrics, { passive: true });
    return () => window.removeEventListener("resize", updateMetrics);
  }, []);

  // Sync wheel rotation when discrete activeIndex changes in mobile / reduced-motion mode
  useEffect(() => {
    if (!isDesktopScrollWheel) {
      const progress = projectCount > 1 ? activeIndex / (projectCount - 1) : 0;
      applyWheelTransform(activeIndex, progress);
    }
  }, [activeIndex, applyWheelTransform, isDesktopScrollWheel, projectCount]);

  // Continuous scroll-scrubbed wheel rotation + subtle project/video switching on desktop/tablet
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

  const selectProject = useCallback(
    (targetIndex: number) => {
      const clamped = ((targetIndex % projectCount) + projectCount) % projectCount;

      if (!isDesktopScrollWheel || !sectionRef.current) {
        setActiveIndex(clamped);
        return;
      }

      const sectionEl = sectionRef.current;
      const vh = Math.max(1, window.innerHeight);
      const activeSpan = Math.max(1, sectionEl.offsetHeight - vh * 2.2);
      const targetProgress =
        projectCount > 1 ? clamped / (projectCount - 1) : 0;
      const targetScrollY = Math.round(vh + targetProgress * activeSpan);

      const lenis = (window as unknown as { lenis?: LenisLike }).lenis;
      if (lenis) {
        lenis.scrollTo(targetScrollY, { duration: 1.05 });
      } else {
        window.scrollTo({ top: targetScrollY, behavior: "smooth" });
      }
    },
    [isDesktopScrollWheel, projectCount]
  );

  const stepProject = useCallback(
    (delta: number) => {
      selectProject(activeIndexRef.current + delta);
    },
    [selectProject]
  );

  // Ensure reveal fires reliably as soon as user starts scrolling past Hero top (immune to ScrollTrigger timing)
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
  useEffect(() => {
    const node = sectionRef.current;
    if (!node || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setLatentActive(entry.isIntersecting);
        }
      },
      { threshold: 0.08 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Pause latent loops & offscreen video playback when section leaves viewport
  useEffect(() => {
    const node = sectionRef.current;
    if (!node || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setLatentActive(entry.isIntersecting);
        }
      },
      { threshold: 0.08 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Play only active inline video once Hero begins lifting & section is visible
  useEffect(() => {
    videoRefs.current.forEach((videoEl, idx) => {
      if (!videoEl) return;
      videoEl.muted = muted;
      if (idx === activeIndex && latentActive && revealed && !modalOpen) {
        void videoEl.play().catch(() => {});
      } else {
        videoEl.pause();
      }
    });
  }, [activeIndex, latentActive, modalOpen, muted, revealed]);

  // Low-res canvas mirror: projects real playing video colors softly into blurred container backdrop
  useEffect(() => {
    if (!latentActive || prefersReducedMotion()) return;
    const canvas = ambientCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let lastTick = 0;

    const drawAmbient = (now: number) => {
      rafId = window.requestAnimationFrame(drawAmbient);
      if (now - lastTick < 80) return; // ~12fps subtle atmospheric glow
      lastTick = now;

      const activeVideo = videoRefs.current[activeIndexRef.current];
      if (activeVideo && activeVideo.readyState >= 2) {
        ctx.drawImage(activeVideo, 0, 0, canvas.width, canvas.height);
      }
    };

    rafId = window.requestAnimationFrame(drawAmbient);
    return () => window.cancelAnimationFrame(rafId);
  }, [latentActive]);

  // GSAP ScrollTrigger: 2-speed parallax across desktop/tablet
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

  useEffect(() => {
    if (!modalOpen) return;

    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        setModalOpen(false);
      } else if (event.key === "ArrowRight") {
        stepProject(1);
      } else if (event.key === "ArrowLeft") {
        stepProject(-1);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [modalOpen, stepProject]);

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

  const activeFormatLabel =
    activeAspectRatio >= 1 ? "DESKTOP · 16:9" : "MOBILE · 9:16";

  return (
    <section
      ref={sectionRef}
      className={styles.workSection}
      data-theme="dark"
      data-revealed={revealed ? "true" : "false"}
      aria-label="Trabajo destacado"
      onKeyDown={handleSectionKeyDown}
    >
      <div id="work" className={styles.workAnchor} aria-hidden="true" />

      <div className={styles.workStage}>
        {/* Layer 1: Full-bleed deeply blurred atmospheric projection of active video/frame */}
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

          {/* Low-res live atmospheric video canvas mirror */}
          <canvas
            ref={ambientCanvasRef}
            width={64}
            height={36}
            className={styles.ambientLiveCanvas}
          />
          <div className={styles.ambientVignette} />
        </div>

        {/* Layer 2: Editorial Screening Room Grid */}
        <div className={styles.workContainer}>
          {/* Row 1: Top Camera Viewfinder Meter Scale */}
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
                    data-mobile-hide={tick % 2 === 1 ? "true" : undefined}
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

          {/* Row 2: Centered Dynamic Aspect-Ratio Cinema Viewfinder Frame (16:9 / 9:16) */}
          <div ref={centerStageRef} className={styles.centerStage}>
            <div ref={frameWrapRef} className={styles.viewfinderParallaxWrap}>
              <div className={styles.viewfinderBox} style={frameBoxStyle}>
                <div className={styles.viewfinderFrame}>
                  <button
                    type="button"
                    className={styles.viewfinderClickSurface}
                    onClick={() => setModalOpen(true)}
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
                              <video
                                ref={(el) => {
                                  videoRefs.current[index] = el;
                                }}
                                src={project.media.videoSrc}
                                poster={project.media.poster ?? project.media.src}
                                muted={muted}
                                loop
                                playsInline
                                preload={isActive ? "auto" : "metadata"}
                                onLoadedMetadata={(e) =>
                                  handleVideoMetadata(index, e.currentTarget)
                                }
                                className={styles.viewfinderVideo}
                              />
                            ) : (
                              <Image
                                src={project.media.src}
                                alt={isActive ? project.media.alt : ""}
                                fill
                                sizes="(max-width: 639px) 92vw, (max-width: 1023px) 78vw, 880px"
                                priority={index === 0}
                                className={styles.viewfinderImage}
                              />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </button>

                  {/* Icon Controls Dock: Sound toggle + Expand video */}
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
                      onClick={() => setModalOpen(true)}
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
                </div>
              </div>
            </div>
          </div>

          {/* Row 3: Downward-Curving Circular Project Wheel with inner scroll progress bar */}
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

          {/* Row 4: Bottom Diegetic Metadata & Controls */}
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
                    {activeFormatLabel}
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

      {/* Cinema Screening Modal (adapts automatically to 16:9 or 9:16 video aspect ratio) */}
      {modalOpen && (
        <div
          className={styles.modalBackdrop}
          role="dialog"
          aria-modal="true"
          aria-label={`Vista previa: ${activeProject.discipline}`}
          onClick={() => setModalOpen(false)}
        >
          <div
            className={styles.modalDialog}
            onClick={(event) => event.stopPropagation()}
          >
            <div className={styles.modalHeader}>
              <div className={styles.modalMeta}>
                <span className={styles.modalIndex}>{activeProject.index}</span>
                <span className={styles.modalTitle}>
                  {activeProject.discipline}
                </span>
                <span className={styles.modalBadge}>{activeFormatLabel}</span>
              </div>

              <div className={styles.modalActions}>
                <button
                  type="button"
                  className={styles.modalNavBtn}
                  onClick={() => stepProject(-1)}
                  aria-label="Cuadro anterior"
                >
                  ←
                </button>
                <button
                  type="button"
                  className={styles.modalNavBtn}
                  onClick={() => stepProject(1)}
                  aria-label="Siguiente cuadro"
                >
                  →
                </button>
                <button
                  type="button"
                  className={styles.modalCloseBtn}
                  onClick={() => setModalOpen(false)}
                >
                  {content.modalCloseLabel}
                </button>
              </div>
            </div>

            <div
              className={styles.modalFrame}
              style={{
                aspectRatio: `${activeAspectRatio}`,
                maxHeight: "76svh",
                width:
                  activeAspectRatio >= 1
                    ? "min(960px, 100%)"
                    : `min(90vw, calc(76svh * ${activeAspectRatio.toFixed(4)}))`,
              }}
            >
              {activeProject.media.type === "video" &&
              activeProject.media.videoSrc ? (
                <video
                  src={activeProject.media.videoSrc}
                  poster={activeProject.media.poster ?? activeProject.media.src}
                  controls
                  autoPlay
                  loop
                  playsInline
                  className={styles.modalVideo}
                />
              ) : (
                <Image
                  src={activeProject.media.src}
                  alt={activeProject.media.alt}
                  fill
                  sizes="(max-width: 960px) 94vw, 960px"
                  className={styles.modalImage}
                />
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
