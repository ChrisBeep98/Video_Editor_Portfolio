"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import {
  DUR,
  EASE,
  REVEAL,
  STAGGER,
  prefersReducedMotion,
} from "@/lib/motion";
import {
  PROCESS_CONTENT,
  type ProcessContent,
  type ProcessDeliveryPreset,
  type ProcessDeliveryPresetId,
  type ProcessSoundTrackId,
} from "./process-content";
import styles from "./ProcessSection.module.css";

interface ProcessSectionProps {
  content?: ProcessContent;
  theme?: "light" | "dark";
}

const SOUND_SCRUBBER_BARS = [
  6, 6, 8, 8, 10, 14, 18, 14, 20, 26, 22, 30, 38, 30, 44, 54, 42, 62, 74, 58,
  46, 68, 84, 92, 72, 54, 66, 82, 62, 48, 56, 70, 58, 44, 52, 68, 86, 94, 78,
  62, 76, 66, 50, 58, 46, 36, 42, 32, 24, 28, 20, 16, 18, 12, 10, 8, 8, 6, 6, 6,
] as const;

type ScrubberTone = ProcessSoundTrackId | "neutral";

const SOUND_STREAM_EVENTS: readonly {
  id: ProcessSoundTrackId;
  left: string;
}[] = [
  { id: "musica", left: "17%" },
  { id: "ambiente", left: "40%" },
  { id: "foley", left: "65%" },
  { id: "sfx", left: "87%" },
];

function getScrubberBarTone(index: number): ScrubberTone {
  if (index >= 6 && index <= 14) return "musica";
  if (index >= 20 && index <= 28) return "ambiente";
  if (index >= 35 && index <= 43) return "foley";
  if (index >= 49 && index <= 56) return "sfx";
  return "neutral";
}

function SoundStemGlyph({ trackId }: { trackId: ProcessSoundTrackId }) {
  if (trackId === "musica") {
    return (
      <svg viewBox="0 0 18 18" className={styles.soundGlyphSvg} aria-hidden="true">
        <path
          d="M7 13.2 V4.5 L14.5 3.1 V11.8"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="5.2" cy="13.5" r="1.9" fill="currentColor" />
        <circle cx="12.7" cy="12.1" r="1.9" fill="currentColor" />
      </svg>
    );
  }
  if (trackId === "ambiente") {
    return (
      <svg viewBox="0 0 18 18" className={styles.soundGlyphSvg} aria-hidden="true">
        <path
          d="M3 5.5 Q5.5 3.6 8 5.5 T13 5.5 T15.2 5.2 M3 9.2 Q5.5 7.3 8 9.2 T13 9.2 T15.2 8.9 M3 12.9 Q5.5 11 8 12.9 T13 12.9 T15.2 12.6"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.45"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (trackId === "foley") {
    return (
      <svg viewBox="0 0 18 18" className={styles.soundGlyphSvg} aria-hidden="true">
        <path
          d="M3.5 7.5 V10.5 M6.2 5.2 V12.8 M9 3.6 V14.4 M11.8 5.6 V12.4 M14.5 7.4 V10.6"
          stroke="currentColor"
          strokeWidth="1.55"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 18 18" className={styles.soundGlyphSvg} aria-hidden="true">
      <path
        d="M8.5 2.5 L9.8 6.8 L14 8.2 L9.8 9.6 L8.5 13.8 L7.2 9.6 L3 8.2 L7.2 6.8 Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      <circle cx="13.8" cy="13.3" r="1.1" fill="currentColor" />
    </svg>
  );
}

const DEFAULT_DENSITY_NODES = [
  { x: 3.5, y: 55 },
  { x: 19, y: 63.5 },
  { x: 37, y: 49.5 },
  { x: 60, y: 15.5 },
  { x: 80.5, y: 54 },
  { x: 96.5, y: 55 },
] as const;

function buildDensitySplinePath(
  points: readonly { x: number; y: number }[]
): string {
  const pts = points.map((p) => ({
    x: (p.x / 100) * 320,
    y: (p.y / 100) * 96,
  }));
  if (pts.length < 2) return "";
  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

function renderHighlightedCopy(text: string) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, idx) =>
    part.startsWith("**") && part.endsWith("**") ? (
      <strong key={idx} className={styles.stepDescStrong}>
        {part.slice(2, -2)}
      </strong>
    ) : (
      part
    )
  );
}

/**
 * Section 5 ("Mi Proceso"): 7-card editorial UI showcase ("Importar · Sound Design · Editar · Perfeccionar · Color · Motion · Delivery")
 * featuring pure interactive UI widgets backed by AWWWARDS-RUBRIC choreography.
 */
export function ProcessSection({
  content = PROCESS_CONTENT,
  theme = "light",
}: ProcessSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const phaseDotRef = useRef<HTMLSpanElement | null>(null);
  const breathTweenRef = useRef<gsap.core.Tween | null>(null);
  const colorVideoRef = useRef<HTMLVideoElement | null>(null);
  const deliveryVideoRef = useRef<HTMLVideoElement | null>(null);

  const [latentActive, setLatentActive] = useState(false);
  const [soundPlaying, setSoundPlaying] = useState(true);
  const [activeSoundTrackId, setActiveSoundTrackId] =
    useState<ProcessSoundTrackId>("foley");
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedClipId, setSelectedClipId] = useState<string>("clip-3d");
  const [activeAction, setActiveAction] = useState<"left" | "right" | null>(null);
  const [sliderValues, setSliderValues] = useState<Record<string, number>>(() =>
    Object.fromEntries(
      content.inspector.sliders.map((slider) => [slider.id, slider.defaultValue])
    )
  );
  const [colorSplit, setColorSplit] = useState(46);
  const [colorPlaying, setColorPlaying] = useState(true);
  const [colorScrubPct, setColorScrubPct] = useState(36);
  const [colorExported, setColorExported] = useState(false);
  const [colorPrimariesOn, setColorPrimariesOn] = useState(true);
  const [colorPrimariesVal, setColorPrimariesVal] = useState(91);
  const [colorSpectrumOn, setColorSpectrumOn] = useState(true);
  const [colorSpectrumTab, setColorSpectrumTab] = useState<0 | 1 | 2>(0);
  const [colorSpatialPos, setColorSpatialPos] = useState({ x: 84, y: 34 });
  const [colorSpectralPos, setColorSpectralPos] = useState({ x: 46.5, y: 49.5 });
  const [colorDensityOn, setColorDensityOn] = useState(true);
  const [colorDensityTab, setColorDensityTab] = useState<0 | 1 | 2>(0);
  const [colorDensityNodes, setColorDensityNodes] = useState<
    { x: number; y: number }[]
  >(() => DEFAULT_DENSITY_NODES.map((p) => ({ ...p })));
  const [motionPlaying, setMotionPlaying] = useState(false);
  const [motionEasing, setMotionEasing] = useState<"Ease" | "Cubic" | "Expo">("Ease");
  const [visibleMotionLayers, setVisibleMotionLayers] = useState<Record<string, boolean>>({
    "layer-title": true,
    "layer-anim": true,
    "layer-trans": true,
    "layer-fx": true,
  });
  const [deliveryPresetId, setDeliveryPresetId] = useState<ProcessDeliveryPresetId>("master");
  const [deliveryFormatIdx, setDeliveryFormatIdx] = useState(1);
  const [deliveryResIdx, setDeliveryResIdx] = useState(0);
  const [deliveryFpsIdx, setDeliveryFpsIdx] = useState(0);
  const [deliveryQualityIdx, setDeliveryQualityIdx] = useState(1);
  const [deliveryComplete, setDeliveryComplete] = useState(false);
  const [deliveryPreviewActive, setDeliveryPreviewActive] = useState(true);

  // Smart Shutdown: pause latent breathing life when #process is offscreen
  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setLatentActive(entry.isIntersecting);
        }
      },
      { threshold: 0.01, rootMargin: "200px 0px" }
    );

    observer.observe(sectionEl);
    return () => observer.disconnect();
  }, []);

  // GSAP Entrance + Pinned Horizontal Reel Choreography (>= 768px)
  useEffect(() => {
    const sectionEl = sectionRef.current;
    const stageEl = stageRef.current;
    const viewportEl = viewportRef.current;
    const trackEl = trackRef.current;
    if (!sectionEl || !stageEl || !viewportEl || !trackEl) return;

    gsap.registerPlugin(ScrollTrigger);

    if (prefersReducedMotion()) {
      return;
    }

    const mm = gsap.matchMedia();
    let refreshRaf = 0;
    let resizeObserver: ResizeObserver | null = null;

    const ctx = gsap.context(() => {
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const birthTargets = gsap.utils.toArray<HTMLElement>(
          "[data-process-birth]"
        );

        if (birthTargets.length > 0) {
          gsap.from(birthTargets, {
            yPercent: REVEAL.birthPercent,
            opacity: 0,
            duration: DUR.birth,
            ease: EASE.dramatic,
            stagger: STAGGER.base,
            clearProps: "transform,opacity,willChange",
            scrollTrigger: {
              trigger: sectionEl,
              start: "top 86%",
              once: true,
            },
          });
        }
      });

      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        const cardColumns = gsap.utils.toArray<HTMLElement>(
          "[data-process-card]"
        );
        const drawerPanels = gsap.utils.toArray<HTMLElement>(
          "[data-process-nle-panel]"
        );
        const sliderFills = gsap.utils.toArray<HTMLElement>(
          "[data-process-slider-fill]"
        );
        const soundPills = gsap.utils.toArray<HTMLElement>(
          "[data-sound-pill]"
        );

        const initialCards = cardColumns.slice(0, 1);
        if (initialCards.length > 0) {
          gsap.fromTo(
            initialCards,
            {
              y: 24,
              opacity: 0,
              willChange: "transform,opacity",
            },
            {
              y: 0,
              opacity: 1,
              duration: DUR.slow,
              ease: EASE.dramatic,
              clearProps: "transform,opacity,willChange",
              scrollTrigger: {
                trigger: stageEl,
                start: "top 84%",
                once: true,
              },
            }
          );
        }

        const getScrollDistance = () => {
          const lastCard = trackEl.querySelector<HTMLElement>(
            "[data-process-last-card]"
          );
          if (lastCard) {
            const lastCardCenter =
              lastCard.offsetLeft + lastCard.offsetWidth / 2;
            const viewportCenter = viewportEl.clientWidth / 2;
            return Math.max(0, lastCardCenter - viewportCenter);
          }
          return Math.max(0, trackEl.scrollWidth - viewportEl.clientWidth);
        };

        const horizontalTween = gsap.to(trackEl, {
          x: () => -getScrollDistance(),
          ease: EASE.none,
          scrollTrigger: {
            trigger: stageEl,
            pin: true,
            anticipatePin: 1,
            scrub: 0.85,
            start: "top top",
            end: () => `+=${Math.max(1, getScrollDistance())}`,
            invalidateOnRefresh: true,
          },
        });

        if (soundPills.length > 0) {
          gsap.from(soundPills, {
            y: 16,
            opacity: 0,
            duration: DUR.base,
            ease: EASE.dramatic,
            stagger: STAGGER.tight,
            clearProps: "transform,opacity,willChange",
            scrollTrigger: {
              trigger: soundPills[0],
              containerAnimation: horizontalTween,
              start: "left 92%",
              once: true,
            },
          });
        }

        for (const panel of drawerPanels) {
          gsap.from(panel, {
            x: 34,
            duration: DUR.slow,
            ease: EASE.dramatic,
            clearProps: "transform,willChange",
            scrollTrigger: {
              trigger: panel,
              containerAnimation: horizontalTween,
              start: "left 92%",
              once: true,
            },
          });
        }

        if (sliderFills.length > 0) {
          gsap.from(sliderFills, {
            scaleX: 0,
            duration: DUR.base,
            ease: EASE.dramatic,
            stagger: STAGGER.tight,
            clearProps: "willChange",
            scrollTrigger: {
              trigger: sliderFills[0],
              containerAnimation: horizontalTween,
              start: "left 90%",
              once: true,
            },
          });
        }

        if ("ResizeObserver" in window) {
          resizeObserver = new ResizeObserver(() => {
            if (refreshRaf) cancelAnimationFrame(refreshRaf);
            refreshRaf = requestAnimationFrame(() => {
              ScrollTrigger.refresh();
            });
          });
          resizeObserver.observe(trackEl);
          resizeObserver.observe(viewportEl);
        }

        return () => {
          if (refreshRaf) cancelAnimationFrame(refreshRaf);
          resizeObserver?.disconnect();
          resizeObserver = null;
        };
      });
    }, sectionEl);

    return () => {
      if (refreshRaf) cancelAnimationFrame(refreshRaf);
      resizeObserver?.disconnect();
      mm.revert();
      ctx.revert();
    };
  }, []);

  // Latent Breathing Phase LED (paused offscreen)
  useEffect(() => {
    const dotEl = phaseDotRef.current;
    if (!dotEl || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      breathTweenRef.current = gsap.to(dotEl, {
        scale: 1.25,
        opacity: 0.45,
        duration: DUR.breath,
        ease: EASE.breath,
        yoyo: true,
        repeat: -1,
        paused: true,
      });
    }, dotEl);

    return () => {
      breathTweenRef.current = null;
      ctx.revert();
    };
  }, []);

  useEffect(() => {
    const breath = breathTweenRef.current;
    if (!breath) return;
    if (latentActive) {
      breath.play();
    } else {
      breath.pause();
    }
  }, [latentActive]);

  // Smart Shutdown for Card 05 Color video preview
  useEffect(() => {
    const videoEl = colorVideoRef.current;
    if (!videoEl) return;

    if (latentActive && colorPlaying && !prefersReducedMotion()) {
      void videoEl.play().catch(() => {});
    } else {
      videoEl.pause();
    }
  }, [latentActive, colorPlaying]);

  // Smart Shutdown for Card 06 background video preview
  useEffect(() => {
    const videoEl = deliveryVideoRef.current;
    if (!videoEl) return;

    if (latentActive && deliveryPreviewActive && !prefersReducedMotion()) {
      void videoEl.play().catch(() => {});
    } else {
      videoEl.pause();
    }
  }, [latentActive, deliveryPreviewActive]);

  const importStep = content.steps.find((step) => step.id === "import");
  const soundStep = content.steps.find((step) => step.id === "sound");
  const editStep = content.steps.find((step) => step.id === "edit");
  const enhanceStep = content.steps.find((step) => step.id === "enhance");
  const colorStep = content.steps.find((step) => step.id === "color");
  const motionStep = content.steps.find((step) => step.id === "motion");
  const deliveryStep = content.steps.find((step) => step.id === "delivery");

  const activeSoundTrack =
    content.soundSuite.tracks.find((t) => t.id === activeSoundTrackId) ??
    content.soundSuite.tracks[2];
  const soundPinPositions: Record<ProcessSoundTrackId, string> = {
    musica: "12%",
    ambiente: "37.3%",
    foley: "62.7%",
    sfx: "88%",
  };
  const soundPinX = soundPinPositions[activeSoundTrack.id];
  const soundBarPhaseClasses = [
    styles.soundBarP0,
    styles.soundBarP1,
    styles.soundBarP2,
    styles.soundBarP3,
  ] as const;

  const primariesDelta = colorPrimariesOn ? (colorPrimariesVal - 91) / 140 : 0;
  const satDelta = colorSpectrumOn
    ? (colorSpatialPos.x - 84) / 220 + (colorSpectralPos.x - 46.5) / 220
    : -0.06;
  const hueShift = colorSpectrumOn
    ? ((colorSpectralPos.y - 49.5) * 0.35).toFixed(1)
    : "0";
  const densityContrast = colorDensityOn
    ? 1.12 + (15.5 - colorDensityNodes[3].y) / 180
    : 0.96;
  const colorPreviewFilter = `brightness(${(1 + primariesDelta).toFixed(2)}) contrast(${densityContrast.toFixed(2)}) saturate(${Math.max(0.5, 1.26 + satDelta).toFixed(2)}) hue-rotate(${hueShift}deg)`;
  const densitySplinePath = buildDensitySplinePath(colorDensityNodes);

  const handlePadPointer = (
    e: ReactPointerEvent<HTMLDivElement>,
    setter: (next: { x: number; y: number }) => void
  ) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const x = Math.min(92, Math.max(8, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.min(88, Math.max(12, ((e.clientY - rect.top) / rect.height) * 100));
    setter({ x, y });
  };

  const handleDensityNodePointer = (
    index: number,
    e: ReactPointerEvent<HTMLButtonElement>
  ) => {
    const graphEl = e.currentTarget.parentElement;
    if (!graphEl) return;
    const rect = graphEl.getBoundingClientRect();
    if (rect.height <= 0) return;
    const nextY = Math.min(86, Math.max(10, ((e.clientY - rect.top) / rect.height) * 100));
    setColorDensityNodes((prev) =>
      prev.map((node, idx) => (idx === index ? { ...node, y: nextY } : node))
    );
  };

  const handleSelectDeliveryPreset = (preset: ProcessDeliveryPreset) => {
    setDeliveryPresetId(preset.id);
    setDeliveryFormatIdx(preset.formatIdx);
    setDeliveryResIdx(preset.resolutionIdx);
    setDeliveryFpsIdx(preset.fpsIdx);
    setDeliveryQualityIdx(preset.qualityIdx);
  };

  const activePreset =
    content.deliverySuite.presets.find((p) => p.id === deliveryPresetId) ??
    content.deliverySuite.presets[0];
  const activeFormat =
    content.deliverySuite.settings.format.options[deliveryFormatIdx] ??
    content.deliverySuite.settings.format.options[0];
  const activeResolution =
    content.deliverySuite.settings.resolution.options[deliveryResIdx] ??
    content.deliverySuite.settings.resolution.options[0];
  const activeFps =
    content.deliverySuite.settings.fps.options[deliveryFpsIdx] ??
    content.deliverySuite.settings.fps.options[0];
  const activeQuality =
    content.deliverySuite.settings.quality.options[deliveryQualityIdx] ??
    content.deliverySuite.settings.quality.options[0];
  const isVerticalCrop = activeResolution === "1080 × 1920";
  const deliveryBadge = activeResolution.startsWith("3840")
    ? "4K"
    : activeResolution.startsWith("1920")
      ? "HD"
      : "9:16";
  const deliveryPct = deliveryComplete ? 100 : content.deliverySuite.defaultProgress;
  const deliverySettingsRows = [
    {
      key: "format",
      label: content.deliverySuite.settings.format.label,
      value: activeFormat,
      onCycle: () =>
        setDeliveryFormatIdx(
          (i) => (i + 1) % content.deliverySuite.settings.format.options.length
        ),
    },
    {
      key: "resolution",
      label: content.deliverySuite.settings.resolution.label,
      value: activeResolution,
      onCycle: () =>
        setDeliveryResIdx(
          (i) => (i + 1) % content.deliverySuite.settings.resolution.options.length
        ),
    },
    {
      key: "fps",
      label: content.deliverySuite.settings.fps.label,
      value: activeFps,
      onCycle: () =>
        setDeliveryFpsIdx(
          (i) => (i + 1) % content.deliverySuite.settings.fps.options.length
        ),
    },
    {
      key: "quality",
      label: content.deliverySuite.settings.quality.label,
      value: activeQuality,
      onCycle: () =>
        setDeliveryQualityIdx(
          (i) => (i + 1) % content.deliverySuite.settings.quality.options.length
        ),
    },
  ];

  return (
    <section
      id="process"
      ref={sectionRef}
      className={styles.processSection}
      data-theme={theme}
      data-latent-active={latentActive ? "true" : "false"}
      aria-label="Mi proceso de edición de video"
    >
      {/* Pinned Full-Viewport Horizontal Showcase Stage (>= 768px) / Native Scroll-Snap Carousel (Mobile) */}
      <div
        ref={stageRef}
        className={styles.horizontalStage}
        data-process-stage
      >
        <div ref={viewportRef} className={styles.horizontalViewport}>
          <div ref={trackRef} className={styles.cardsTrack} data-process-grid>
            {/* Opening Left Editorial Lockup — scrolls smoothly alongside the 7 process cards */}
            <header className={styles.introSlide}>
              <div className={styles.eyebrowRow}>
                <span
                  ref={phaseDotRef}
                  className={styles.phaseLed}
                  aria-hidden="true"
                />
                <span className={styles.birthMask}>
                  <span className={styles.eyebrowText} data-process-birth>
                    {content.eyebrow}
                  </span>
                </span>
              </div>

              <div className={styles.introLockup}>
                <h2 className={styles.sectionHeadline}>
                  {content.headline.split("\n").map((line, lineIdx) => (
                    <span key={`${line}-${lineIdx}`} className={styles.headlineLine}>
                      <span className={styles.birthMask}>
                        <span className={styles.headlineInner} data-process-birth>
                          {line}
                        </span>
                      </span>
                    </span>
                  ))}
                </h2>

                <div className={styles.introInlineNote}>
                  <span className={styles.introNoteRule} aria-hidden="true" />
                  <p className={styles.sectionSubtitle}>
                    {content.subtitle.split("\n").map((line, lineIdx) => (
                      <span key={`${line}-${lineIdx}`} className={styles.subtitleLine}>
                        <span className={styles.birthMask}>
                          <span className={styles.subtitleInner} data-process-birth>
                            {line}
                          </span>
                        </span>
                      </span>
                    ))}
                  </p>
                </div>
              </div>
            </header>

            {/* CARD 01 — IMPORTAR (Pitch-Black Minimal Stage + Static Center Pill + 3D Pillowy Perimeter Media Tiles) */}
            <article className={styles.stepColumn}>
            <div
              className={`${styles.cardFrame} ${styles.cardDark} ${styles.cardImportStage}`}
              data-process-card
            >
              {/* Perimeter Pop-In Media Tiles with 3D Pillowy Fresnel Cushion Lighting */}
              <div className={styles.importTilesField} aria-hidden="true">
                {content.importSuite.tiles.map((tile) => (
                  <div
                    key={tile.id}
                    className={`${styles.importTileWrap} ${styles[tile.slotClass]}`}
                  >
                    <div className={styles.importTileCard}>
                      <Image
                        src={tile.src}
                        alt={tile.alt}
                        fill
                        sizes="180px"
                        className={styles.importTileImg}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Dead-Center Static Segmented Pill */}
              <div className={styles.importSegmentedPill} aria-hidden="true">
                <span className={styles.importPillThumb} />
                {content.importSuite.tabs.map((tab, index) => (
                  <span
                    key={tab}
                    className={styles.importTabItem}
                    data-active={index === 0 ? "true" : "false"}
                  >
                    {tab}
                  </span>
                ))}
              </div>
            </div>

            {importStep && (
              <div className={styles.stepCopy}>
                <h3 className={styles.stepTitle}>{importStep.title}</h3>
                <p className={styles.stepDesc}>{renderHighlightedCopy(importStep.description)}</p>
              </div>
            )}
          </article>

          {/* CARD 02 — SOUND DESIGN (Minimalist Iridescent Wave + Single Glass Scrubber + 4 Bottom Stem Pills) */}
          <article className={styles.stepColumn}>
            <div
              className={`${styles.cardFrame} ${styles.cardDark} ${styles.cardSoundStage}`}
              data-process-card
              data-playing={soundPlaying ? "true" : "false"}
              style={{ "--sound-pin-x": soundPinX } as CSSProperties}
            >
              {/* Zone A: Expansive Iridescent 3D Wave + Top-Left Ripple Chip */}
              <div className={styles.soundHeroZone}>
                <div className={styles.soundWaveBackdrop} aria-hidden="true">
                  <Image
                    src={content.soundSuite.heroWaveSrc}
                    alt={content.soundSuite.heroWaveAlt}
                    fill
                    unoptimized
                    sizes="(max-width: 767px) 92vw, 46vw"
                    className={styles.soundWaveImg}
                  />
                </div>

                {/* Minimal Top-Left Monochrome Ripple Pill */}
                <div className={styles.soundSourceChip} aria-hidden="true">
                  <div className={styles.soundSourceThumb}>
                    <Image
                      src={content.soundSuite.rippleThumbSrc}
                      alt={content.soundSuite.rippleThumbAlt}
                      fill
                      sizes="56px"
                      className={styles.soundSourceImg}
                    />
                  </div>
                  <span className={styles.soundSourceSpacer} />
                  <span className={styles.soundSourceDots}>
                    <i />
                    <i />
                    <i />
                  </span>
                </div>
              </div>

              {/* Zone B: Minimalist Floating Timecode Pin + Glass Scrubber + 4 Stem Pills */}
              <div className={styles.soundBottomDock}>
                <div className={styles.soundFloatingPin} aria-hidden="true">
                  <span className={styles.soundFloatingTime}>
                    {activeSoundTrack.timecode}
                  </span>
                  <span className={styles.soundFloatingNeedle} />
                </div>

                <div className={styles.soundScrubberBar}>
                  <span className={styles.soundScrubberGlint} aria-hidden="true" />
                  <button
                    type="button"
                    className={styles.soundPlayBtn}
                    onClick={() => setSoundPlaying((prev) => !prev)}
                    aria-label={
                      soundPlaying
                        ? "Pausar diseño sonoro"
                        : "Reproducir diseño sonoro"
                    }
                  >
                    {soundPlaying ? (
                      <svg viewBox="0 0 16 16" className={styles.soundPlaySvg} aria-hidden="true">
                        <rect x="4" y="3.5" width="2.4" height="9" rx="0.8" fill="currentColor" />
                        <rect x="9.6" y="3.5" width="2.4" height="9" rx="0.8" fill="currentColor" />
                      </svg>
                    ) : (
                      <svg viewBox="0 0 16 16" className={styles.soundPlaySvg} aria-hidden="true">
                        <path d="M5 3.5 L12.5 8 L5 12.5 Z" fill="currentColor" />
                      </svg>
                    )}
                  </button>

                  <span className={styles.soundScrubberTime}>
                    {content.soundSuite.timecode.split(" / ")[0]}{" "}
                    <span className={styles.soundScrubberTimeTotal}>
                      / {content.soundSuite.timecode.split(" / ")[1]}
                    </span>
                  </span>

                  <div className={styles.soundScrubberWaveWrap} aria-hidden="true">
                    <div className={styles.soundWaveTrackLeftSlow}>
                      {[0, 1].map((copy) => (
                        <div key={copy} className={styles.soundWaveTileHalf}>
                          {SOUND_STREAM_EVENTS.map((ev) => (
                            <span
                              key={ev.id}
                              className={styles.soundEventChip}
                              data-tone={ev.id}
                              style={{ left: ev.left }}
                            >
                              <SoundStemGlyph trackId={ev.id} />
                            </span>
                          ))}
                          <svg
                            viewBox="0 0 300 32"
                            preserveAspectRatio="none"
                            className={styles.soundWaveTileSvg}
                          >
                            {SOUND_SCRUBBER_BARS.map((h, i) => {
                              const bh = (h / 100) * 19;
                              return (
                                <rect
                                  key={i}
                                  x={i * 5 + 1.5}
                                  y={12 + (20 - bh) / 2}
                                  width="1.2"
                                  height={bh}
                                  rx="0.6"
                                  fill="currentColor"
                                  data-tone={getScrubberBarTone(i)}
                                  className={`${styles.soundScrubberRect} ${soundBarPhaseClasses[i % 4]}`}
                                />
                              );
                            })}
                          </svg>
                        </div>
                      ))}
                    </div>
                  </div>

                  <span
                    className={styles.soundScrubberBadge}
                    data-track={activeSoundTrack.id}
                  >
                    {activeSoundTrack.badge}
                  </span>
                </div>

                <div className={styles.soundPillsDock}>
                  {content.soundSuite.tracks.map((track) => {
                    const isActive = track.id === activeSoundTrack.id;
                    return (
                      <button
                        key={track.id}
                        type="button"
                        onClick={() => setActiveSoundTrackId(track.id)}
                        className={styles.soundStemPill}
                        data-active={isActive ? "true" : "false"}
                        data-track={track.id}
                        data-sound-pill
                      >
                        <SoundStemGlyph trackId={track.id} />
                        <span>{track.pillLabel}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {soundStep && (
              <div className={styles.stepCopy}>
                <h3 className={styles.stepTitle}>{soundStep.title}</h3>
                <p className={styles.stepDesc}>{renderHighlightedCopy(soundStep.description)}</p>
              </div>
            )}
          </article>

          {/* CARD 02 — EDITAR (Obsidian frame + Dark NLE timeline bleeding off right edge) */}
          <article className={styles.stepColumn}>
            <div className={`${styles.cardFrame} ${styles.cardDark} ${styles.cardEditPad}`} data-process-card>
              <div className={styles.nleWindow} data-process-nle-panel>
                {/* Transport & Duration Bar */}
                <div className={styles.nleTopBar}>
                  <button
                    type="button"
                    className={styles.nlePauseBtn}
                    onClick={() => setIsPlaying((prev) => !prev)}
                    aria-label={isPlaying ? "Pausar timeline" : "Reproducir timeline"}
                  >
                    {isPlaying ? (
                      <svg viewBox="0 0 16 16" className={styles.nleCtrlIcon} aria-hidden="true">
                        <path d="M5 3.5 L12.5 8 L5 12.5 Z" fill="currentColor" />
                      </svg>
                    ) : (
                      <svg viewBox="0 0 16 16" className={styles.nleCtrlIcon} aria-hidden="true">
                        <rect x="4" y="3.5" width="2.5" height="9" rx="0.8" fill="currentColor" />
                        <rect x="9.5" y="3.5" width="2.5" height="9" rx="0.8" fill="currentColor" />
                      </svg>
                    )}
                  </button>

                  <span className={styles.nleTimecode}>
                    {content.timeline.timecode.split(" / ")[0]}{" "}
                    <span className={styles.nleTimeTotal}>
                      / {content.timeline.timecode.split(" / ")[1]}
                    </span>
                  </span>

                  <span className={styles.nleDivider} aria-hidden="true" />

                  <div className={styles.nleDurGroup}>
                    <span className={styles.nleDurMuted}>{content.timeline.durationLabel}</span>
                    <span className={styles.nleDurPill}>{content.timeline.durationValue}</span>
                    <span className={styles.nleDurMuted}>{content.timeline.durationUnit}</span>
                  </div>
                </div>

                {/* Ruler */}
                <div className={styles.nleRuler} aria-hidden="true">
                  <span className={styles.nleRulerSec}>{content.timeline.rulerMarks[0]}</span>
                  <span className={styles.nleTick} />
                  <span className={styles.nleTick} />
                  <span className={styles.nleTick} />
                  <span className={styles.nleTick} />
                  <span className={styles.nleRulerSec}>{content.timeline.rulerMarks[1]}</span>
                  <span className={styles.nleTick} />
                  <span className={styles.nleTick} />
                  <span className={styles.nleTick} />
                  <span className={styles.nleTick} />
                </div>

                {/* 3 Staggered Timeline Clip Tracks */}
                <div className={styles.nleTracks}>
                  {content.timeline.clips.map((clip) => {
                    const activeClip = selectedClipId === clip.id;
                    return (
                      <button
                        key={clip.id}
                        type="button"
                        onClick={() => setSelectedClipId(clip.id)}
                        className={`${styles.nleClipPill} ${styles[clip.offsetClass]}`}
                        data-selected={activeClip ? "true" : "false"}
                      >
                        <span className={styles.nleClipIconBox} aria-hidden="true">
                          {clip.icon === "text" && (
                            <svg viewBox="0 0 16 16" className={styles.nleClipSvg}>
                              <path
                                d="M3.5 4.2 H12.5 M8 4.2 V12.5"
                                stroke="currentColor"
                                strokeWidth="1.4"
                                strokeLinecap="round"
                              />
                            </svg>
                          )}
                          {clip.icon === "carousel" && (
                            <svg viewBox="0 0 16 16" className={styles.nleClipSvg}>
                              <rect
                                x="3.5"
                                y="3.5"
                                width="9"
                                height="9"
                                rx="1.6"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.25"
                              />
                              <path
                                d="M6 10 L10 6"
                                stroke="currentColor"
                                strokeWidth="1.25"
                                strokeLinecap="round"
                              />
                            </svg>
                          )}
                          {clip.icon === "audio" && (
                            <svg viewBox="0 0 16 16" className={styles.nleClipSvg}>
                              <path
                                d="M6 11.2 V4.8 L12 3.6 V10"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.3"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                              <circle cx="4.8" cy="11.4" r="1.4" fill="currentColor" />
                              <circle cx="10.8" cy="10.2" r="1.4" fill="currentColor" />
                            </svg>
                          )}
                        </span>
                        <span className={styles.nleClipLabel}>{clip.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Bottom Filmstrip Bleeding Right */}
                <div className={styles.nleFilmstrip} aria-hidden="true">
                  {content.timeline.filmstripSrcs.map((src, idx) => (
                    <div key={`${src}-${idx}`} className={styles.nleFilmCell}>
                      <Image
                        src={src}
                        alt=""
                        fill
                        sizes="64px"
                        className={styles.nleFilmImg}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {editStep && (
              <div className={styles.stepCopy}>
                <h3 className={styles.stepTitle}>{editStep.title}</h3>
                <p className={styles.stepDesc}>{renderHighlightedCopy(editStep.description)}</p>
              </div>
            )}
          </article>

          {/* CARD 03 — PERFECCIONAR (Obsidian inspector + 3x2 grid + interactive keyframe sliders) */}
          <article className={styles.stepColumn}>
            <div className={`${styles.cardFrame} ${styles.cardDark} ${styles.cardEnhancePad}`} data-process-card>
              <div className={styles.inspectorPanel}>
                <div className={styles.inspectorHeader}>
                  <div>
                    <div className={styles.inspectorTitle}>{content.inspector.title}</div>
                    <div className={styles.inspectorSubtitle}>
                      {content.inspector.subtitle}
                    </div>
                  </div>
                  <div className={styles.inspectorHeaderIcons} aria-hidden="true">
                    <svg viewBox="0 0 16 16" className={styles.inspectorIconSvg}>
                      <rect
                        x="3"
                        y="4.5"
                        width="7.5"
                        height="8.5"
                        rx="1.5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.25"
                      />
                      <path
                        d="M6 2.5 H11.5 A1.5 1.5 0 0 1 13 4 V10"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.25"
                        strokeLinecap="round"
                      />
                    </svg>
                    <svg viewBox="0 0 16 16" className={styles.inspectorIconSvg}>
                      <path
                        d="M3.5 2.5 H10.8 L13 4.7 V13.5 H3.5 Z"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.25"
                        strokeLinejoin="round"
                      />
                      <rect
                        x="5.5"
                        y="8.5"
                        width="5"
                        height="5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.15"
                      />
                    </svg>
                  </div>
                </div>

                {/* 3x2 Asset Grid (+ Slot + 5 Cinema Assets) */}
                <div className={styles.inspectorGrid}>
                  <button
                    type="button"
                    className={styles.inspectorAddSlot}
                    aria-label="Añadir toma al carrusel"
                  >
                    +
                  </button>
                  {content.inspector.assets.map((asset, index) => (
                    <div key={`${asset.src}-${index}`} className={styles.inspectorThumb}>
                      <Image
                        src={asset.src}
                        alt={asset.alt}
                        fill
                        sizes="96px"
                        className={styles.inspectorThumbImg}
                      />
                    </div>
                  ))}
                </div>

                {/* Action Pill Pair */}
                <div className={styles.inspectorActions}>
                  <button
                    type="button"
                    className={styles.inspectorActionBtn}
                    data-active={activeAction === "left" ? "true" : "false"}
                    onClick={() =>
                      setActiveAction((prev) => (prev === "left" ? null : "left"))
                    }
                  >
                    {content.inspector.leftAction}
                  </button>
                  <button
                    type="button"
                    className={styles.inspectorActionBtn}
                    data-active={activeAction === "right" ? "true" : "false"}
                    onClick={() =>
                      setActiveAction((prev) => (prev === "right" ? null : "right"))
                    }
                  >
                    {content.inspector.rightAction}
                  </button>
                </div>
              </div>

              {/* 3 Interactive Keyframe Parameter Sliders */}
              <div className={styles.slidersStack}>
                {content.inspector.sliders.map((slider) => {
                  const val = sliderValues[slider.id] ?? slider.defaultValue;
                  return (
                    <div key={slider.id} className={styles.sliderRow}>
                      <span
                        className={styles.sliderFill}
                        data-process-slider-fill
                        style={{ transform: `scaleX(${val / 100})` }}
                        aria-hidden="true"
                      />

                      <div className={styles.sliderMeta}>
                        <span className={styles.sliderLabel}>{slider.label}</span>
                        <span className={styles.sliderValue}>{val}/100</span>
                      </div>

                      {slider.showArrows && (
                        <span
                          className={styles.sliderArrows}
                          style={{ left: `calc(${val}% - 12px)` }}
                          aria-hidden="true"
                        >
                          ↔
                        </span>
                      )}

                      <span
                        className={styles.sliderDiamond}
                        data-filled={slider.activeDiamond ? "true" : "false"}
                        aria-hidden="true"
                      />

                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={val}
                        aria-label={`${slider.label} ${val} de 100`}
                        className={styles.sliderRangeInput}
                        onChange={(e) => {
                          const nextVal = Number(e.currentTarget.value);
                          setSliderValues((prev) => ({
                            ...prev,
                            [slider.id]: nextVal,
                          }));
                        }}
                      />
                    </div>
                  );
                })}
              </div>
            </div>

            {enhanceStep && (
              <div className={styles.stepCopy}>
                <h3 className={styles.stepTitle}>{enhanceStep.title}</h3>
                <p className={styles.stepDesc}>{renderHighlightedCopy(enhanceStep.description)}</p>
              </div>
            )}
          </article>

          {/* CARD 05 — COLOR (Exact Grading Suite Match: Toolbar + Cinema Preview + Primaries + Spectrum XY Pads + Density Curve) */}
          <article className={styles.stepColumn}>
            <div
              className={`${styles.cardFrame} ${styles.cardDark} ${styles.cardColorSuite}`}
              data-process-card
            >
              {/* 1. Top Suite Toolbar */}
              <div className={styles.colorTopBar}>
                <button
                  type="button"
                  className={styles.colorToolIconBtn}
                  aria-label="Añadir nodo de color"
                >
                  <svg viewBox="0 0 16 16" className={styles.colorSvgIcon} aria-hidden="true">
                    <path
                      d="M8 3.2 V12.8 M3.2 8 H12.8"
                      stroke="currentColor"
                      strokeWidth="1.35"
                      strokeLinecap="round"
                    />
                  </svg>
                </button>

                <div className={styles.colorTopIcons}>
                  {/* Node wheel */}
                  <button
                    type="button"
                    className={styles.colorToolIconBtn}
                    aria-label="Rueda de color"
                  >
                    <svg viewBox="0 0 16 16" className={styles.colorSvgIcon} aria-hidden="true">
                      <circle cx="8" cy="8" r="5" fill="none" stroke="currentColor" strokeWidth="1.2" />
                      <path d="M8 8 L8 3 M8 8 L12.3 10.5 M8 8 L3.7 10.5" stroke="currentColor" strokeWidth="1.1" />
                    </svg>
                  </button>

                  {/* Active purple scopes pill */}
                  <button
                    type="button"
                    className={styles.colorScopePillActive}
                    aria-label="Monitor de forma de onda activo"
                  >
                    <svg viewBox="0 0 16 16" className={styles.colorSvgIcon} aria-hidden="true">
                      <path
                        d="M4.2 4.5 V11.5 M6.7 3.8 V12.2 M9.3 4.8 V11.2 M11.8 4 V12"
                        stroke="currentColor"
                        strokeWidth="1.45"
                        strokeLinecap="round"
                      />
                    </svg>
                  </button>

                  {/* Camera + chevron */}
                  <button
                    type="button"
                    className={styles.colorToolComboBtn}
                    aria-label="Perfil de cámara"
                  >
                    <svg viewBox="0 0 18 14" className={styles.colorSvgIconWide} aria-hidden="true">
                      <rect x="2" y="3.5" width="10.5" height="8" rx="1.6" fill="none" stroke="currentColor" strokeWidth="1.15" />
                      <circle cx="7.2" cy="7.5" r="1.8" fill="none" stroke="currentColor" strokeWidth="1.1" />
                      <path d="M14 5.8 L15.8 7.5 L17.6 5.8" fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
                    </svg>
                  </button>

                  {/* Monitor + chevron */}
                  <button
                    type="button"
                    className={styles.colorToolComboBtn}
                    aria-label="Salida de monitor"
                  >
                    <svg viewBox="0 0 18 14" className={styles.colorSvgIconWide} aria-hidden="true">
                      <rect x="2" y="2.5" width="10.5" height="7" rx="1.3" fill="none" stroke="currentColor" strokeWidth="1.15" />
                      <path d="M5.5 11.5 H9 M7.25 9.5 V11.5 M14 5.8 L15.8 7.5 L17.6 5.8" fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
                    </svg>
                  </button>

                  {/* Crop / Reticle */}
                  <button
                    type="button"
                    className={styles.colorToolIconBtn}
                    aria-label="Encuadre de visor"
                  >
                    <svg viewBox="0 0 16 16" className={styles.colorSvgIcon} aria-hidden="true">
                      <path
                        d="M3.5 6 V3.8 C3.5 3.6 3.6 3.5 3.8 3.5 H6 M10 3.5 H12.2 C12.4 3.5 12.5 3.6 12.5 3.8 V6 M12.5 10 V12.2 C12.5 12.4 12.4 12.5 12.2 12.5 H10 M6 12.5 H3.8 C3.6 12.5 3.5 12.4 3.5 12.2 V10"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.2"
                        strokeLinecap="round"
                      />
                      <circle cx="8" cy="8" r="1.5" fill="currentColor" />
                    </svg>
                  </button>

                  {/* Menu */}
                  <button
                    type="button"
                    className={styles.colorToolIconBtn}
                    aria-label="Menú de ajustes"
                  >
                    <svg viewBox="0 0 16 16" className={styles.colorSvgIcon} aria-hidden="true">
                      <path
                        d="M3 4.8 H13 M3 8 H13 M3 11.2 H13"
                        stroke="currentColor"
                        strokeWidth="1.25"
                        strokeLinecap="round"
                      />
                    </svg>
                  </button>

                  {/* Info */}
                  <button
                    type="button"
                    className={styles.colorToolIconBtn}
                    aria-label="Información del nodo"
                  >
                    <svg viewBox="0 0 16 16" className={styles.colorSvgIcon} aria-hidden="true">
                      <circle cx="8" cy="8" r="5.5" fill="currentColor" fillOpacity="0.88" />
                      <path d="M8 7.3 V11" stroke="#111017" strokeWidth="1.35" strokeLinecap="round" />
                      <circle cx="8" cy="5.2" r="0.85" fill="#111017" />
                    </svg>
                  </button>
                </div>

                <button
                  type="button"
                  className={styles.colorExportBtn}
                  data-exported={colorExported ? "true" : "false"}
                  onClick={() => setColorExported((prev) => !prev)}
                >
                  <span>{colorExported ? "Exported" : content.colorSuite.exportLabel}</span>
                  <svg viewBox="0 0 14 14" className={styles.colorExportIcon} aria-hidden="true">
                    <path
                      d="M7 2.5 V8.8 M4.4 6.4 L7 9 L9.6 6.4 M3 11.2 H11"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              </div>

              {/* 2. Cinema Preview + Scrubber Bar */}
              <div className={styles.colorPlayerModule}>
                <div className={styles.colorPreviewViewport}>
                  <video
                    ref={colorVideoRef}
                    src={content.colorSuite.previewVideoSrc}
                    poster={content.colorSuite.previewSrc}
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    aria-label={content.colorSuite.previewAlt}
                    className={styles.colorPreviewVideo}
                    style={{ filter: colorPreviewFilter }}
                    onTimeUpdate={(e) => {
                      const vid = e.currentTarget;
                      if (vid.duration && Number.isFinite(vid.duration)) {
                        setColorScrubPct((vid.currentTime / vid.duration) * 100);
                      }
                    }}
                  />

                  {/* Flat LOG "ANTES" split overlay — zero frame drift on a single video */}
                  <div
                    className={styles.colorBeforeOverlay}
                    style={{ width: `${colorSplit}%` }}
                    aria-hidden="true"
                  />

                  <span className={styles.colorTagAntes}>ANTES</span>
                  <span className={styles.colorTagDespues}>DESPUÉS</span>

                  <div
                    className={styles.colorSplitLine}
                    style={{ left: `${colorSplit}%` }}
                    aria-hidden="true"
                  >
                    <span className={styles.colorSplitHandle}>‹ ›</span>
                  </div>

                  <input
                    type="range"
                    min={12}
                    max={88}
                    value={colorSplit}
                    aria-label="Comparador interactivo Antes y Después"
                    className={styles.colorSplitInput}
                    onChange={(e) => setColorSplit(Number(e.currentTarget.value))}
                  />
                </div>

                <div className={styles.colorScrubberRow}>
                  <button
                    type="button"
                    className={styles.colorPlayBtn}
                    onClick={() => setColorPlaying((prev) => !prev)}
                    aria-label={colorPlaying ? "Pausar vista previa" : "Reproducir vista previa"}
                  >
                    {colorPlaying ? (
                      <svg viewBox="0 0 12 12" className={styles.colorPlaySvg} aria-hidden="true">
                        <rect x="3.2" y="2.6" width="1.9" height="6.8" rx="0.6" fill="currentColor" />
                        <rect x="6.9" y="2.6" width="1.9" height="6.8" rx="0.6" fill="currentColor" />
                      </svg>
                    ) : (
                      <svg viewBox="0 0 12 12" className={styles.colorPlaySvg} aria-hidden="true">
                        <path d="M3.6 2.5 L9.4 6 L3.6 9.5 Z" fill="currentColor" />
                      </svg>
                    )}
                  </button>

                  <div className={styles.colorScrubTrack}>
                    <span
                      className={styles.colorScrubFill}
                      style={{ width: `${colorScrubPct}%` }}
                    />
                    <span
                      className={styles.colorScrubThumb}
                      style={{ left: `${colorScrubPct}%` }}
                    />
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={colorScrubPct}
                      aria-label="Línea de tiempo de vista previa de color"
                      className={styles.colorRangeOverlay}
                      onChange={(e) => {
                        const pct = Number(e.currentTarget.value);
                        setColorScrubPct(pct);
                        const videoEl = colorVideoRef.current;
                        if (videoEl && videoEl.duration && Number.isFinite(videoEl.duration)) {
                          videoEl.currentTime = (pct / 100) * videoEl.duration;
                        }
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* 3. Primaries Module */}
              <div
                className={`${styles.colorModuleCard} ${styles.colorPrimariesModule}`}
                data-enabled={colorPrimariesOn ? "true" : "false"}
              >
                <div className={styles.colorModHeader}>
                  <div className={styles.colorModLeft}>
                    <button
                      type="button"
                      className={styles.colorPowerBtn}
                      aria-pressed={colorPrimariesOn}
                      aria-label="Activar o desactivar Primaries"
                      onClick={() => setColorPrimariesOn((prev) => !prev)}
                    >
                      <svg viewBox="0 0 14 14" className={styles.colorModSvg} aria-hidden="true">
                        <path
                          d="M4.3 3.4 A4.6 4.6 0 1 0 9.7 3.4 M7 2.1 V6.5"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.25"
                          strokeLinecap="round"
                        />
                      </svg>
                    </button>
                    <span className={styles.colorModTitle}>{content.colorSuite.modules.primaries}</span>
                    <span className={styles.colorModChevron} aria-hidden="true">⌄</span>
                  </div>

                  <div className={styles.colorModRight}>
                    <span className={styles.colorModPct}>
                      {colorPrimariesOn ? content.colorSuite.defaultPercent : "0%"}
                    </span>
                    <button
                      type="button"
                      className={styles.colorResetBtn}
                      aria-label="Restablecer Primaries"
                      onClick={() => {
                        setColorPrimariesOn(true);
                        setColorPrimariesVal(91);
                      }}
                    >
                      <svg viewBox="0 0 14 14" className={styles.colorModSvg} aria-hidden="true">
                        <path
                          d="M3.2 7 A3.8 3.8 0 1 0 4.6 4 M3.1 2.2 V4.6 H5.5"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </button>
                  </div>
                </div>

                <div className={styles.colorPrimariesTrackWrap}>
                  <div className={styles.colorPrimariesCapsule}>
                    {[13, 28.5, 44, 59.5, 75].map((tickLeft) => (
                      <span
                        key={tickLeft}
                        className={styles.colorPrimaryTick}
                        style={{ left: `${tickLeft}%` }}
                        aria-hidden="true"
                      />
                    ))}
                    <span
                      className={styles.colorPrimaryDot}
                      style={{ left: `${colorPrimariesVal}%` }}
                      aria-hidden="true"
                    />
                    <input
                      type="range"
                      min={10}
                      max={92}
                      value={colorPrimariesVal}
                      aria-label="Ajuste de Primaries"
                      className={styles.colorRangeOverlay}
                      onChange={(e) => setColorPrimariesVal(Number(e.currentTarget.value))}
                    />
                  </div>
                </div>
              </div>

              {/* 4. Spectrum Module (Dual XY Pads) */}
              <div
                className={`${styles.colorModuleCard} ${styles.colorSpectrumModule}`}
                data-enabled={colorSpectrumOn ? "true" : "false"}
              >
                <div className={styles.colorModHeader}>
                  <div className={styles.colorModLeft}>
                    <button
                      type="button"
                      className={styles.colorPowerBtn}
                      aria-pressed={colorSpectrumOn}
                      aria-label="Activar o desactivar Spectrum"
                      onClick={() => setColorSpectrumOn((prev) => !prev)}
                    >
                      <svg viewBox="0 0 14 14" className={styles.colorModSvg} aria-hidden="true">
                        <path
                          d="M4.3 3.4 A4.6 4.6 0 1 0 9.7 3.4 M7 2.1 V6.5"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.25"
                          strokeLinecap="round"
                        />
                      </svg>
                    </button>
                    <span className={styles.colorModTitle}>{content.colorSuite.modules.spectrum}</span>
                    <span className={styles.colorModChevron} aria-hidden="true">⌄</span>
                    <span className={styles.colorToneBadge} aria-hidden="true">T</span>
                  </div>

                  <div className={styles.colorModRight}>
                    <span className={styles.colorModPct}>
                      {colorSpectrumOn ? content.colorSuite.defaultPercent : "0%"}
                    </span>
                    <button
                      type="button"
                      className={styles.colorResetBtn}
                      aria-label="Restablecer Spectrum"
                      onClick={() => {
                        setColorSpectrumOn(true);
                        setColorSpatialPos({ x: 84, y: 34 });
                        setColorSpectralPos({ x: 46.5, y: 49.5 });
                      }}
                    >
                      <svg viewBox="0 0 14 14" className={styles.colorModSvg} aria-hidden="true">
                        <path
                          d="M3.2 7 A3.8 3.8 0 1 0 4.6 4 M3.1 2.2 V4.6 H5.5"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </button>
                  </div>
                </div>

                <div className={styles.colorSpectrumBody}>
                  <div className={styles.colorSideRail}>
                    <button
                      type="button"
                      className={styles.colorSideBtn}
                      data-active={colorSpectrumTab === 0 ? "true" : "false"}
                      aria-label="Modo espacial"
                      onClick={() => setColorSpectrumTab(0)}
                    >
                      <svg viewBox="0 0 16 16" className={styles.colorSideSvg} aria-hidden="true">
                        <circle cx="5" cy="8" r="0.9" fill="currentColor" />
                        <circle cx="8" cy="8" r="0.9" fill="currentColor" />
                        <circle cx="11" cy="8" r="0.9" fill="currentColor" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      className={styles.colorSideBtn}
                      data-active={colorSpectrumTab === 1 ? "true" : "false"}
                      aria-label="Modo mezcla cromática"
                      onClick={() => setColorSpectrumTab(1)}
                    >
                      <svg viewBox="0 0 16 16" className={styles.colorSideSvg} aria-hidden="true">
                        <circle cx="8" cy="5.6" r="2.5" fill="none" stroke="currentColor" strokeWidth="1.1" />
                        <circle cx="6.2" cy="9.4" r="2.5" fill="none" stroke="currentColor" strokeWidth="1.1" />
                        <circle cx="9.8" cy="9.4" r="2.5" fill="none" stroke="currentColor" strokeWidth="1.1" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      className={styles.colorSideBtn}
                      data-active={colorSpectrumTab === 2 ? "true" : "false"}
                      aria-label="Modo selector puntual"
                      onClick={() => setColorSpectrumTab(2)}
                    >
                      <svg viewBox="0 0 16 16" className={styles.colorSideSvg} aria-hidden="true">
                        <circle cx="8" cy="8" r="4.5" fill="none" stroke="currentColor" strokeWidth="1.1" strokeDasharray="3.2 2" />
                        <circle cx="8" cy="8" r="1.1" fill="currentColor" />
                      </svg>
                    </button>
                  </div>

                  <div className={styles.colorPadsGrid}>
                    {/* Spatial Volume XY Pad */}
                    <div className={styles.colorPadColumn}>
                      <div className={styles.colorPadBorderSpatial}>
                        <div
                          className={`${styles.colorPadSurface} ${styles.colorPadSurfaceSpatial}`}
                          onPointerDown={(e) => {
                            e.currentTarget.setPointerCapture(e.pointerId);
                            handlePadPointer(e, setColorSpatialPos);
                          }}
                          onPointerMove={(e) => {
                            if (e.buttons === 1) handlePadPointer(e, setColorSpatialPos);
                          }}
                        >
                          <span className={styles.colorPadCrosshairH} aria-hidden="true" />
                          <span className={styles.colorPadCrosshairV} aria-hidden="true" />
                          <span
                            className={styles.colorPadPuck}
                            style={{
                              left: `${colorSpatialPos.x}%`,
                              top: `${colorSpatialPos.y}%`,
                            }}
                            aria-hidden="true"
                          />
                        </div>
                      </div>
                      <span className={styles.colorPadCaption}>{content.colorSuite.pads.spatial}</span>
                    </div>

                    {/* Spectral Balance XY Pad */}
                    <div className={styles.colorPadColumn}>
                      <div className={styles.colorPadBorderSpectral}>
                        <div
                          className={`${styles.colorPadSurface} ${styles.colorPadSurfaceSpectral}`}
                          onPointerDown={(e) => {
                            e.currentTarget.setPointerCapture(e.pointerId);
                            handlePadPointer(e, setColorSpectralPos);
                          }}
                          onPointerMove={(e) => {
                            if (e.buttons === 1) handlePadPointer(e, setColorSpectralPos);
                          }}
                        >
                          <span className={styles.colorPadCrosshairH} aria-hidden="true" />
                          <span className={styles.colorPadCrosshairV} aria-hidden="true" />
                          <span
                            className={styles.colorPadPuck}
                            style={{
                              left: `${colorSpectralPos.x}%`,
                              top: `${colorSpectralPos.y}%`,
                            }}
                            aria-hidden="true"
                          />
                        </div>
                      </div>
                      <span className={styles.colorPadCaption}>{content.colorSuite.pads.spectral}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* 5. Density Module (Rainbow Spline Curve) */}
              <div
                className={`${styles.colorModuleCard} ${styles.colorDensityModule}`}
                data-enabled={colorDensityOn ? "true" : "false"}
              >
                <div className={styles.colorModHeader}>
                  <div className={styles.colorModLeft}>
                    <button
                      type="button"
                      className={styles.colorPowerBtn}
                      aria-pressed={colorDensityOn}
                      aria-label="Activar o desactivar Density"
                      onClick={() => setColorDensityOn((prev) => !prev)}
                    >
                      <svg viewBox="0 0 14 14" className={styles.colorModSvg} aria-hidden="true">
                        <path
                          d="M4.3 3.4 A4.6 4.6 0 1 0 9.7 3.4 M7 2.1 V6.5"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.25"
                          strokeLinecap="round"
                        />
                      </svg>
                    </button>
                    <span className={styles.colorModTitle}>{content.colorSuite.modules.density}</span>
                    <span className={styles.colorModChevron} aria-hidden="true">⌄</span>
                  </div>

                  <div className={styles.colorModRight}>
                    <span className={styles.colorModPct}>
                      {colorDensityOn ? content.colorSuite.defaultPercent : "0%"}
                    </span>
                    <button
                      type="button"
                      className={styles.colorResetBtn}
                      aria-label="Restablecer Density"
                      onClick={() => {
                        setColorDensityOn(true);
                        setColorDensityNodes(DEFAULT_DENSITY_NODES.map((p) => ({ ...p })));
                      }}
                    >
                      <svg viewBox="0 0 14 14" className={styles.colorModSvg} aria-hidden="true">
                        <path
                          d="M3.2 7 A3.8 3.8 0 1 0 4.6 4 M3.1 2.2 V4.6 H5.5"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </button>
                  </div>
                </div>

                <div className={styles.colorDensityBody}>
                  <div className={styles.colorSideRail}>
                    <button
                      type="button"
                      className={styles.colorSideBtn}
                      data-active={colorDensityTab === 0 ? "true" : "false"}
                      aria-label="Curva espectral de densidad"
                      onClick={() => setColorDensityTab(0)}
                    >
                      <svg viewBox="0 0 16 16" className={styles.colorSideSvg} aria-hidden="true">
                        <path d="M3.5 11 A4.5 4.5 0 0 1 12.5 11" fill="none" stroke="currentColor" strokeWidth="1.15" strokeLinecap="round" />
                        <path d="M5.2 11 A2.8 2.8 0 0 1 10.8 11" fill="none" stroke="currentColor" strokeWidth="1.15" strokeLinecap="round" />
                        <path d="M6.9 11 A1.1 1.1 0 0 1 9.1 11" fill="none" stroke="currentColor" strokeWidth="1.15" strokeLinecap="round" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      className={styles.colorSideBtn}
                      data-active={colorDensityTab === 1 ? "true" : "false"}
                      aria-label="Contraste tonal"
                      onClick={() => setColorDensityTab(1)}
                    >
                      <svg viewBox="0 0 16 16" className={styles.colorSideSvg} aria-hidden="true">
                        <circle cx="8" cy="8" r="4.8" fill="none" stroke="currentColor" strokeWidth="1.1" />
                        <path d="M8 3.2 A4.8 4.8 0 0 1 8 12.8 Z" fill="currentColor" fillOpacity="0.82" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      className={styles.colorSideBtn}
                      data-active={colorDensityTab === 2 ? "true" : "false"}
                      aria-label="Brillo general"
                      onClick={() => setColorDensityTab(2)}
                    >
                      <svg viewBox="0 0 16 16" className={styles.colorSideSvg} aria-hidden="true">
                        <circle cx="8" cy="8" r="2.2" fill="none" stroke="currentColor" strokeWidth="1.15" />
                        <path
                          d="M8 2.6 V4 M8 12 V13.4 M2.6 8 H4 M12 8 H13.4 M4.2 4.2 L5.2 5.2 M10.8 10.8 L11.8 11.8 M11.8 4.2 L10.8 5.2 M5.2 10.8 L4.2 11.8"
                          stroke="currentColor"
                          strokeWidth="1.1"
                          strokeLinecap="round"
                        />
                      </svg>
                    </button>
                  </div>

                  <div className={styles.colorDensityGraph}>
                    <svg
                      viewBox="0 0 320 96"
                      preserveAspectRatio="none"
                      className={styles.colorDensitySvg}
                      aria-hidden="true"
                    >
                      <defs>
                        <linearGradient id="colorDensitySpectrum" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="#ff4d2e" />
                          <stop offset="22%" stopColor="#ff9a2e" />
                          <stop offset="38%" stopColor="#94eb42" />
                          <stop offset="56%" stopColor="#1fe8ae" />
                          <stop offset="68%" stopColor="#3298ff" />
                          <stop offset="82%" stopColor="#8147ff" />
                          <stop offset="100%" stopColor="#ff2e97" />
                        </linearGradient>
                      </defs>
                      <path
                        d={densitySplinePath}
                        fill="none"
                        stroke="url(#colorDensitySpectrum)"
                        strokeWidth="4.5"
                        strokeOpacity="0.28"
                        vectorEffect="non-scaling-stroke"
                      />
                      <path
                        d={densitySplinePath}
                        fill="none"
                        stroke="url(#colorDensitySpectrum)"
                        strokeWidth="2.1"
                        strokeLinecap="round"
                        vectorEffect="non-scaling-stroke"
                      />
                    </svg>

                    {colorDensityNodes.map((node, idx) => (
                      <button
                        key={idx}
                        type="button"
                        className={styles.colorDensityNode}
                        style={{ left: `${node.x}%`, top: `${node.y}%` }}
                        aria-label={`Punto de densidad ${idx + 1}`}
                        onPointerDown={(e) => {
                          e.currentTarget.setPointerCapture(e.pointerId);
                          handleDensityNodePointer(idx, e);
                        }}
                        onPointerMove={(e) => {
                          if (e.buttons === 1) handleDensityNodePointer(idx, e);
                        }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {colorStep && (
              <div className={styles.stepCopy}>
                <h3 className={styles.stepTitle}>{colorStep.title}</h3>
                <p className={styles.stepDesc}>{renderHighlightedCopy(colorStep.description)}</p>
              </div>
            )}
          </article>

          {/* CARD 05 — MOTION (Kinetic MO Player + Easing/Transform Inspector + Multi-Layer Keyframe Timeline) */}
          <article className={styles.stepColumn}>
            <div className={`${styles.cardFrame} ${styles.cardDark} ${styles.cardMotionSuite}`} data-process-card>
              {/* Top Zone: Kinetic Player Viewport (left) + Easing & Transform Inspector (right) */}
              <div className={styles.motionTopGrid}>
                {/* Left Player */}
                <div className={styles.motionPlayerBox}>
                  <div className={styles.motionStage}>
                    {/* Animated Sphere-to-Tunnel Motion Typography GIF */}
                    <Image
                      src={content.motionSuite.previewGifSrc}
                      alt={content.motionSuite.previewGifAlt}
                      fill
                      unoptimized
                      sizes="(max-width: 767px) 85vw, 32vw"
                      className={styles.motionStageGif}
                    />

                    {/* Player HUD Overlay */}
                    <div className={styles.motionPlayerHud}>
                      <span className={styles.motionTimecode}>
                        {content.motionSuite.timecode.split(" / ")[0]}{" "}
                        <span className={styles.motionTimeTotal}>
                          / {content.motionSuite.timecode.split(" / ")[1]}
                        </span>
                      </span>

                      <div className={styles.motionHudRight}>
                        <span className={styles.motionResPill}>
                          {content.motionSuite.resolution} ⌄
                        </span>
                        <span className={styles.motionExpandIcon} aria-hidden="true">
                          ⛶
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Player Transport Controls */}
                  <div className={styles.motionTransportBar}>
                    <button
                      type="button"
                      className={styles.motionPlayBtn}
                      aria-label={motionPlaying ? "Pausar animación" : "Reproducir animación"}
                      onClick={() => setMotionPlaying((prev) => !prev)}
                    >
                      {motionPlaying ? "▶" : "❚❚"}
                    </button>

                    <div className={styles.motionScrubTrack} aria-hidden="true">
                      <span className={styles.motionScrubFill} />
                      <span className={styles.motionScrubThumb} />
                    </div>

                    <div className={styles.motionStepBtns} aria-hidden="true">
                      <span>|‹</span>
                      <span>›|</span>
                    </div>
                  </div>
                </div>

                {/* Right Inspector: Easing Curve + X / Y / S Readouts */}
                <div className={styles.motionInspectorBox}>
                  <button
                    type="button"
                    className={styles.motionEasingSelect}
                    onClick={() =>
                      setMotionEasing((prev) =>
                        prev === "Ease" ? "Cubic" : prev === "Cubic" ? "Expo" : "Ease"
                      )
                    }
                    aria-label="Cambiar curva de easing"
                  >
                    <span>{motionEasing === "Ease" ? "Easing" : `Easing · ${motionEasing}`}</span>
                    <span aria-hidden="true">⌄</span>
                  </button>

                  <div className={styles.motionCurveBox} aria-hidden="true">
                    <svg viewBox="0 0 110 86" className={styles.motionCurveSvg}>
                      <defs>
                        <linearGradient id="motionCurveGrad" x1="0%" y1="100%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="#6e63ff" />
                          <stop offset="100%" stopColor="#998eff" />
                        </linearGradient>
                      </defs>
                      <g stroke="rgb(255 255 255 / 0.06)" strokeWidth="0.7">
                        <line x1="22" y1="6" x2="22" y2="80" />
                        <line x1="44" y1="6" x2="44" y2="80" />
                        <line x1="66" y1="6" x2="66" y2="80" />
                        <line x1="88" y1="6" x2="88" y2="80" />
                        <line x1="6" y1="24" x2="104" y2="24" />
                        <line x1="6" y1="43" x2="104" y2="43" />
                        <line x1="6" y1="62" x2="104" y2="62" />
                      </g>
                      <path
                        d={
                          motionEasing === "Ease"
                            ? "M10 74 C46 74 52 14 98 12"
                            : motionEasing === "Cubic"
                              ? "M10 74 C28 74 62 12 98 12"
                              : "M10 74 C60 72 68 12 98 12"
                        }
                        fill="none"
                        stroke="url(#motionCurveGrad)"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                      />
                      <circle cx="10" cy="74" r="4" fill="#ffffff" />
                      <circle cx="98" cy="12" r="4" fill="#ffffff" />
                    </svg>
                  </div>

                  <div className={styles.motionParamsList}>
                    {content.motionSuite.params.map((p) => (
                      <div key={p.label} className={styles.motionParamPill}>
                        <span className={styles.motionParamKey}>{p.label}</span>
                        <span className={styles.motionParamValue}>{p.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Bottom Zone: 4-Layer Keyframe Timeline */}
              <div className={styles.motionTimelineBox}>
                {/* Ruler Row */}
                <div className={styles.motionTimelineHeader}>
                  <span aria-hidden="true" />
                  <div className={styles.motionRulerTrack} aria-hidden="true">
                    {content.motionSuite.rulerMarks.map((mark) => (
                      <span key={mark} className={styles.motionRulerLabel}>
                        {mark}
                      </span>
                    ))}
                    <span className={styles.motionPlayheadPill}>
                      {content.motionSuite.playheadBadge}
                    </span>
                  </div>
                </div>

                {/* Layers & Track Bars */}
                <div className={styles.motionLayersBody}>
                  <span className={styles.motionPlayheadLine} aria-hidden="true" />

                  {content.motionSuite.layers.map((layer) => {
                    const visible = visibleMotionLayers[layer.id] ?? true;
                    return (
                      <div
                        key={layer.id}
                        className={styles.motionLayerRow}
                        data-visible={visible ? "true" : "false"}
                      >
                        <button
                          type="button"
                          className={styles.motionLayerCtrl}
                          onClick={() =>
                            setVisibleMotionLayers((prev) => ({
                              ...prev,
                              [layer.id]: !visible,
                            }))
                          }
                          aria-pressed={visible}
                        >
                          <span className={styles.motionLayerLeft}>
                            <span className={styles.motionLayerGlyph} aria-hidden="true">
                              {layer.glyph === "text" && "T"}
                              {layer.glyph === "anim" && "▢"}
                              {layer.glyph === "transition" && "▷◁"}
                              {layer.glyph === "fx" && "✦"}
                            </span>
                            <span className={styles.motionLayerName}>{layer.label}</span>
                          </span>
                          <span className={styles.motionEyeIcon} aria-hidden="true">
                            ◉
                          </span>
                        </button>

                        <div className={styles.motionTrackLane}>
                          {layer.glyph === "text" && (
                            <div className={`${styles.motionTrackClip} ${styles.motionClipTitle}`}>
                              <span className={styles.motionDiamondSm} />
                              <span className={styles.motionDiamond} />
                              <span className={styles.motionDiamond} style={{ marginLeft: "auto" }} />
                              <span className={styles.motionDiamond} />
                              <span className={styles.motionDiamond} />
                            </div>
                          )}

                          {layer.glyph === "anim" && (
                            <div className={`${styles.motionTrackClip} ${styles.motionClipAnim}`}>
                              <span className={styles.motionDiamond} />
                              <span className={styles.motionDiamond} />
                              <span className={styles.motionDiamond} />
                            </div>
                          )}

                          {layer.glyph === "transition" && (
                            <div className={styles.motionTransRow}>
                              <span className={styles.motionTransChip}>▶◀</span>
                              <span className={styles.motionTransChip}>▶◀</span>
                            </div>
                          )}

                          {layer.glyph === "fx" && (
                            <div className={styles.motionFxLane}>
                              <svg
                                viewBox="0 0 360 28"
                                className={styles.motionFxSvg}
                                preserveAspectRatio="none"
                                aria-hidden="true"
                              >
                                <defs>
                                  <linearGradient id="fxSpecGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                                    <stop offset="0%" stopColor="#5d4ee8" stopOpacity="0.45" />
                                    <stop offset="68%" stopColor="#8565ff" stopOpacity="0.95" />
                                    <stop offset="100%" stopColor="#6348e8" stopOpacity="0.35" />
                                  </linearGradient>
                                </defs>
                                <path
                                  d="M0 28 L8 22 L14 27 L22 18 L28 26 L36 16 L44 26 L52 14 L58 26 L68 18 L76 26 L84 14 L92 26 L100 16 L108 26 L116 14 L124 25 L132 16 L140 26 L148 16 L156 26 L164 16 L172 26 L180 14 L188 26 L196 16 L204 26 L212 12 L220 26 L228 8 L236 26 L244 4 L252 26 L260 6 L268 26 L276 12 L284 26 L292 14 L300 26 L308 16 L316 26 L324 14 L332 26 L340 16 L348 26 L356 20 L360 28 Z"
                                  fill="url(#fxSpecGrad)"
                                />
                              </svg>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {motionStep && (
              <div className={styles.stepCopy}>
                <h3 className={styles.stepTitle}>{motionStep.title}</h3>
                <p className={styles.stepDesc}>{renderHighlightedCopy(motionStep.description)}</p>
              </div>
            )}
          </article>

          {/* CARD 06 — DELIVERY (Unified with Motion UI: 3 Modular #101216 Panels, Indigo-Violet Accents & Tight Studio Rhythm) */}
          <article className={styles.stepColumn} data-process-last-card>
            <div
              className={`${styles.cardFrame} ${styles.cardDark} ${styles.cardDeliveryPad}`}
              data-process-card
            >
              {/* Top Zone: Output Player Box (left) + Export Spec Inspector Box (right) */}
              <div className={styles.deliveryTopSplit}>
                <div className={styles.deliveryPlayerBox}>
                  <button
                    type="button"
                    className={styles.deliveryPreviewBox}
                    data-playing={deliveryPreviewActive ? "true" : "false"}
                    data-vertical={isVerticalCrop ? "true" : "false"}
                    aria-label={
                      deliveryPreviewActive
                        ? "Pausar previsualización de entrega"
                        : "Reproducir previsualización de entrega"
                    }
                    onClick={() => setDeliveryPreviewActive((prev) => !prev)}
                  >
                    <video
                      ref={deliveryVideoRef}
                      src={content.deliverySuite.previewVideoSrc}
                      poster={content.deliverySuite.previewSrc}
                      muted
                      loop
                      playsInline
                      preload="metadata"
                      aria-label={content.deliverySuite.previewAlt}
                      className={styles.deliveryHeroVideo}
                    />
                    <span className={styles.deliveryHeroShade} aria-hidden="true" />

                    {/* Safe-Frame 9:16 Crop Guides */}
                    <span className={styles.deliveryVerticalGuides} aria-hidden="true">
                      <span className={styles.deliveryCropCurtainLeft} />
                      <span className={styles.deliveryCropBox} />
                      <span className={styles.deliveryCropCurtainRight} />
                    </span>

                    {/* Studio Viewfinder Corner Ticks */}
                    <span className={styles.deliveryMonitorTicks} aria-hidden="true">
                      <span className={styles.deliveryTickTL} />
                      <span className={styles.deliveryTickTR} />
                      <span className={styles.deliveryTickBL} />
                      <span className={styles.deliveryTickBR} />
                    </span>

                    <span className={styles.deliveryHeroBadge}>
                      {deliveryBadge} · {isVerticalCrop ? "9:16" : "16:9"}
                    </span>

                    <span className={styles.deliveryHeroStamp}>
                      00:12 · {activeFps}
                    </span>
                  </button>

                  {/* Player Transport Controls (mirrors motionTransportBar) */}
                  <div className={styles.deliveryTransportBar}>
                    <button
                      type="button"
                      className={styles.deliveryPlayBtn}
                      aria-label={
                        deliveryPreviewActive
                          ? "Pausar previsualización de entrega"
                          : "Reproducir previsualización de entrega"
                      }
                      onClick={() => setDeliveryPreviewActive((prev) => !prev)}
                    >
                      {deliveryPreviewActive ? "❚❚" : "▶"}
                    </button>

                    <div className={styles.deliveryScrubTrack} aria-hidden="true">
                      <span className={styles.deliveryScrubFill} />
                      <span className={styles.deliveryScrubThumb} />
                    </div>

                    <span className={styles.deliveryTimecode}>00:12</span>
                  </div>
                </div>

                <div className={styles.deliveryInspectorBox}>
                  {/* Subtle Safe-Frame & Signal Visual Box (mirrors motionCurveBox) */}
                  <div className={styles.deliveryVisualBox} aria-hidden="true">
                    <svg viewBox="0 0 140 90" className={styles.deliveryVisualSvg}>
                      <defs>
                        <linearGradient id="deliveryVisualGrad" x1="0%" y1="100%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="#6e63ff" />
                          <stop offset="100%" stopColor="#998eff" />
                        </linearGradient>
                      </defs>

                      {/* Subtle 4x3 Reference Grid */}
                      <g stroke="rgb(255 255 255 / 0.05)" strokeWidth="0.7">
                        <line x1="28" y1="6" x2="28" y2="84" />
                        <line x1="56" y1="6" x2="56" y2="84" />
                        <line x1="84" y1="6" x2="84" y2="84" />
                        <line x1="112" y1="6" x2="112" y2="84" />
                        <line x1="8" y1="24" x2="132" y2="24" />
                        <line x1="8" y1="45" x2="132" y2="45" />
                        <line x1="8" y1="66" x2="132" y2="66" />
                      </g>

                      {isVerticalCrop ? (
                        <g>
                          <rect
                            x="50"
                            y="10"
                            width="40"
                            height="60"
                            rx="5.5"
                            fill="rgb(110 99 255 / 0.09)"
                            stroke="url(#deliveryVisualGrad)"
                            strokeWidth="1.35"
                          />
                          <rect
                            x="55"
                            y="15"
                            width="30"
                            height="50"
                            rx="3"
                            fill="none"
                            stroke="rgb(255 255 255 / 0.16)"
                            strokeWidth="0.7"
                            strokeDasharray="2.5 2.5"
                          />
                          <text
                            x="70"
                            y="43"
                            textAnchor="middle"
                            fill="#e5e8f2"
                            fontSize="8.5"
                            fontWeight="600"
                            fontFamily="monospace"
                          >
                            9:16
                          </text>
                        </g>
                      ) : (
                        <g>
                          <rect
                            x="24"
                            y="16"
                            width="92"
                            height="48"
                            rx="6"
                            fill="rgb(110 99 255 / 0.09)"
                            stroke="url(#deliveryVisualGrad)"
                            strokeWidth="1.35"
                          />
                          <rect
                            x="31"
                            y="22"
                            width="78"
                            height="36"
                            rx="3"
                            fill="none"
                            stroke="rgb(255 255 255 / 0.16)"
                            strokeWidth="0.7"
                            strokeDasharray="2.5 2.5"
                          />
                          <circle cx="29" cy="21" r="1.3" fill="#ffffff" />
                          <circle cx="111" cy="21" r="1.3" fill="#ffffff" />
                          <text
                            x="70"
                            y="43"
                            textAnchor="middle"
                            fill="#e5e8f2"
                            fontSize="8.5"
                            fontWeight="600"
                            fontFamily="monospace"
                          >
                            {deliveryBadge} · 16:9
                          </text>
                        </g>
                      )}

                      {/* Subtle Bitrate Signal Curve */}
                      <path
                        d="M12 79 Q42 75 70 78 T128 74"
                        fill="none"
                        stroke="url(#deliveryVisualGrad)"
                        strokeOpacity="0.65"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>

                  <div className={styles.deliverySpecsMatrix}>
                    {deliverySettingsRows.map((row) => (
                      <button
                        key={row.key}
                        type="button"
                        className={styles.deliverySpecBtn}
                        aria-label={`Cambiar ${row.label}: ${row.value}`}
                        onClick={row.onCycle}
                      >
                        <span className={styles.deliverySpecLabel}>{row.label}</span>
                        <span className={styles.deliverySpecValueWrap}>
                          <span className={styles.deliverySpecValue}>{row.value}</span>
                          <svg
                            viewBox="0 0 12 12"
                            className={styles.deliverySpecChevron}
                            aria-hidden="true"
                          >
                            <path
                              d="M3 4.5 L6 7.5 L9 4.5"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.35"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Middle Zone: 3 Output Formats + Right Exportar Tile */}
              <div className={styles.deliveryFormatsModule}>
                <div className={styles.deliveryBottomBar}>
                  <div
                    className={styles.deliveryFormatsRow}
                    role="radiogroup"
                    aria-label="Formatos de entrega"
                  >
                    {content.deliverySuite.presets.map((preset) => {
                      const isSelected = deliveryPresetId === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          role="radio"
                          aria-checked={isSelected}
                          className={styles.deliveryFormatCard}
                          data-active={isSelected ? "true" : "false"}
                          onClick={() => handleSelectDeliveryPreset(preset)}
                        >
                          <span className={styles.deliveryFormatTop}>
                            <span className={styles.deliveryFormatWire} aria-hidden="true">
                              {preset.id === "master" && (
                                <svg viewBox="0 0 24 16" className={styles.deliveryWireSvgWide}>
                                  <rect
                                    x="1.5"
                                    y="2"
                                    width="21"
                                    height="12"
                                    rx="2.5"
                                    fill={isSelected ? "rgb(153 142 255 / 0.16)" : "none"}
                                    stroke="currentColor"
                                    strokeWidth="1.35"
                                  />
                                  <path
                                    d="M4.5 5 H6.5 M4.5 5 V7 M19.5 11 H17.5 M19.5 11 V9"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.1"
                                    strokeLinecap="round"
                                  />
                                </svg>
                              )}
                              {preset.id === "web" && (
                                <svg viewBox="0 0 24 16" className={styles.deliveryWireSvgWide}>
                                  <rect
                                    x="1.5"
                                    y="2"
                                    width="21"
                                    height="12"
                                    rx="2.5"
                                    fill={isSelected ? "rgb(153 142 255 / 0.16)" : "none"}
                                    stroke="currentColor"
                                    strokeWidth="1.35"
                                  />
                                  <path d="M10.4 5.8 L14.8 8 L10.4 10.2 Z" fill="currentColor" />
                                </svg>
                              )}
                              {preset.id === "social" && (
                                <svg viewBox="0 0 16 20" className={styles.deliveryWireSvgTall}>
                                  <rect
                                    x="3"
                                    y="1.5"
                                    width="10"
                                    height="17"
                                    rx="2.2"
                                    fill={isSelected ? "rgb(153 142 255 / 0.16)" : "none"}
                                    stroke="currentColor"
                                    strokeWidth="1.35"
                                  />
                                  <line
                                    x1="6"
                                    y1="15.8"
                                    x2="10"
                                    y2="15.8"
                                    stroke="currentColor"
                                    strokeWidth="1.2"
                                    strokeLinecap="round"
                                  />
                                </svg>
                              )}
                            </span>
                            <span className={styles.deliveryFormatRatio}>{preset.ratio}</span>
                            {isSelected && (
                              <span className={styles.deliveryFormatDot} aria-hidden="true" />
                            )}
                          </span>

                          <span className={styles.deliveryFormatBottom}>
                            <span className={styles.deliveryFormatTitle}>{preset.title}</span>
                            <span className={styles.deliveryFormatMeta}>
                              <span className={styles.deliveryFormatCodec}>{preset.codec}</span>
                              <span aria-hidden="true">·</span>
                              <span className={styles.deliveryFormatSize}>{preset.sizeLabel}</span>
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    className={styles.deliveryExportTile}
                    data-complete={deliveryComplete ? "true" : "false"}
                    aria-label={
                      deliveryComplete
                        ? "Reiniciar exportación final"
                        : "Completar exportación final"
                    }
                    onClick={() => setDeliveryComplete((prev) => !prev)}
                  >
                    {deliveryComplete ? (
                      <svg
                        viewBox="0 0 16 16"
                        className={styles.deliveryExportTileIcon}
                        aria-hidden="true"
                      >
                        <path
                          d="M3.2 8.4 L6.4 11.6 L12.8 4.4"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.65"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    ) : (
                      <svg
                        viewBox="0 0 16 16"
                        className={styles.deliveryExportTileIcon}
                        aria-hidden="true"
                      >
                        <path
                          d="M8 10.6 V2.8 M5 5.6 L8 2.6 L11 5.6 M3 10.6 V12.4 A1.2 1.2 0 0 0 4.2 13.6 H11.8 A1.2 1.2 0 0 0 13 12.4 V10.6"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.45"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    )}
                    <span className={styles.deliveryExportTileLabel}>
                      {deliveryComplete ? "Listo" : content.deliverySuite.panelTitle}
                    </span>
                  </button>
                </div>
              </div>

              {/* Bottom Zone: Render Queue Capsule (mirrors motionTimelineBox) */}
              <div className={styles.deliveryRenderBar}>
                <div className={styles.deliveryRenderTop}>
                  <span className={styles.deliveryRenderStatus}>
                    <span
                      className={styles.deliveryRenderLed}
                      data-complete={deliveryComplete ? "true" : "false"}
                      aria-hidden="true"
                    />
                    <span className={styles.deliveryRenderTitle}>
                      {deliveryComplete
                        ? content.deliverySuite.renderDoneTitle
                        : content.deliverySuite.renderTitle}
                    </span>
                    <span className={styles.deliveryRenderChip}>{activePreset.fileName}</span>
                    <span className={styles.deliveryRenderSize}>{activePreset.sizeLabel}</span>
                  </span>

                  <span className={styles.deliveryRenderRight}>
                    <span className={styles.deliveryRenderEta}>
                      {deliveryComplete ? "LISTO" : "~00:14"}
                    </span>
                    <span className={styles.deliveryRenderPct}>{deliveryPct}%</span>
                  </span>
                </div>

                <div
                  className={styles.deliveryRenderTrack}
                  data-complete={deliveryComplete ? "true" : "false"}
                  aria-hidden="true"
                >
                  <span
                    className={styles.deliveryRenderFill}
                    style={{ transform: `scaleX(${deliveryPct / 100})` }}
                  >
                    <span className={styles.deliveryRenderSheen} />
                  </span>
                </div>
              </div>
            </div>

            {deliveryStep && (
              <div className={styles.stepCopy}>
                <h3 className={styles.stepTitle}>{deliveryStep.title}</h3>
                <p className={styles.stepDesc}>{renderHighlightedCopy(deliveryStep.description)}</p>
              </div>
            )}
          </article>
          </div>
        </div>
      </div>
    </section>
  );
}
