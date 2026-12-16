"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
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

/**
 * Section 5 ("Mi Proceso"): 7-card editorial UI showcase ("Importar · Sound Design · Editar · Perfeccionar · Color · Motion · Delivery")
 * featuring pure interactive UI widgets backed by AWWWARDS-RUBRIC choreography.
 */
export function ProcessSection({
  content = PROCESS_CONTENT,
  theme = "light",
}: ProcessSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const phaseDotRef = useRef<HTMLSpanElement | null>(null);
  const breathTweenRef = useRef<gsap.core.Tween | null>(null);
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
  const [colorPlaying, setColorPlaying] = useState(false);
  const [colorScopeMode, setColorScopeMode] = useState<"RGB" | "LUMA">("RGB");
  const [colorLookId, setColorLookId] = useState<
    "original" | "frio" | "calido" | "teal" | "nocturno"
  >("calido");
  const [colorExposure, setColorExposure] = useState(30);
  const [colorContrast, setColorContrast] = useState(18);
  const [colorTemp, setColorTemp] = useState(650);
  const [colorSaturation, setColorSaturation] = useState(12);
  const [activeWheel, setActiveWheel] = useState<"sombras" | "medios" | "luces">("medios");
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
      { threshold: 0.05, rootMargin: "200px 0px" }
    );

    observer.observe(sectionEl);
    return () => observer.disconnect();
  }, []);

  // GSAP Entrance Choreography (Text-Birth + Layered Curtain Cards + Parallax Depth, 0 pins)
  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl) return;

    gsap.registerPlugin(ScrollTrigger);

    if (prefersReducedMotion()) {
      return;
    }

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const birthTargets = gsap.utils.toArray<HTMLElement>(
          "[data-process-birth]"
        );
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
        const topFloat = gsap.utils.toArray<HTMLElement>(
          "[data-process-float-top]"
        );
        const bottomFloat = gsap.utils.toArray<HTMLElement>(
          "[data-process-float-bottom]"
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

        if (cardColumns.length > 0) {
          gsap.fromTo(
            cardColumns,
            {
              clipPath: "inset(10% 0 0 0 round 26px)",
              y: REVEAL.md,
              willChange: "clip-path,transform",
            },
            {
              clipPath: "inset(0% 0 0 0 round 26px)",
              y: 0,
              duration: DUR.slow,
              ease: EASE.dramatic,
              stagger: STAGGER.wave,
              clearProps: "clipPath,transform,willChange",
              scrollTrigger: {
                trigger: sectionEl.querySelector("[data-process-grid]") ?? sectionEl,
                start: "top 84%",
                once: true,
              },
            }
          );
        }

        for (const panel of drawerPanels) {
          gsap.from(panel, {
            x: 34,
            duration: DUR.slow,
            ease: EASE.dramatic,
            clearProps: "transform,willChange",
            scrollTrigger: {
              trigger: panel,
              start: "top 86%",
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
              start: "top 90%",
              once: true,
            },
          });
        }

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
              start: "top 88%",
              once: true,
            },
          });
        }

        // Subtle 2-Speed Scroll Parallax on overlapping Media Ingest dock vs bottom readouts (compositor-only)
        if (topFloat.length > 0 && bottomFloat.length > 0) {
          gsap.fromTo(
            topFloat,
            { y: 5 },
            {
              y: -5,
              ease: EASE.none,
              scrollTrigger: {
                trigger: sectionEl,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.45,
                invalidateOnRefresh: true,
              },
            }
          );

          gsap.fromTo(
            bottomFloat,
            { y: -4 },
            {
              y: 4,
              ease: EASE.none,
              scrollTrigger: {
                trigger: sectionEl,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.45,
                invalidateOnRefresh: true,
              },
            }
          );
        }
      });
    }, sectionEl);

    return () => {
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

  const activeColorLook =
    content.colorSuite.looks.find((l) => l.id === colorLookId) ??
    content.colorSuite.looks[2];
  const gradedFilter = `${activeColorLook.filter} brightness(${(1 + colorExposure / 260).toFixed(2)}) contrast(${(1 + colorContrast / 110).toFixed(2)}) saturate(${(1 + colorSaturation / 70).toFixed(2)})`;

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
      <div className={styles.processContainer}>
        {/* Minimal Editorial Section Header */}
        <header className={styles.sectionHeader}>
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

          <div className={styles.headerMainRow}>
            <h2 className={styles.sectionHeadline}>
              <span className={styles.birthMask}>
                <span className={styles.headlineInner} data-process-birth>
                  {content.headline}
                </span>
              </span>
            </h2>
            <p className={styles.sectionSubtitle}>
              <span className={styles.birthMask}>
                <span className={styles.subtitleInner} data-process-birth>
                  {content.subtitle}
                </span>
              </span>
            </p>
          </div>
        </header>

        {/* 3-Card Asymmetric UI Showcase Grid */}
        <div className={styles.cardsGrid} data-process-grid>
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
                <p className={styles.stepDesc}>{importStep.description}</p>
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
                <p className={styles.stepDesc}>{soundStep.description}</p>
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
                <p className={styles.stepDesc}>{editStep.description}</p>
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
                <p className={styles.stepDesc}>{enhanceStep.description}</p>
              </div>
            )}
          </article>

          {/* CARD 04 — COLOR (Exact match: 4K 24FPS Header + ANTES/DESPUÉS Player | 3 Wheels + RGB Scope + 4 Sliders | 5 Look Presets) */}
          <article className={styles.stepColumn}>
            <div className={`${styles.cardFrame} ${styles.cardDark} ${styles.cardColorSuite}`} data-process-card>
              {/* Top Spec Pill Row */}
              <div className={styles.colorTopMetaRow}>
                <span className={styles.colorSpecPill}>{content.colorSuite.specBadge}</span>
              </div>

              {/* Player Module: ANTES / DESPUÉS Split + Transport */}
              <div className={styles.colorPlayerShell}>
                <div className={styles.colorStage}>
                  <Image
                    src={content.colorSuite.previewSrc}
                    alt={content.colorSuite.previewAlt}
                    fill
                    sizes="580px"
                    className={styles.colorPreviewAfter}
                    style={{ filter: gradedFilter }}
                  />

                  <div
                    className={styles.colorPreviewBeforeWrap}
                    style={{ clipPath: `inset(0 ${100 - colorSplit}% 0 0)` }}
                  >
                    <Image
                      src={content.colorSuite.previewSrc}
                      alt=""
                      fill
                      sizes="580px"
                      className={styles.colorPreviewBefore}
                    />
                  </div>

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

                <div className={styles.colorTransportBar}>
                  <button
                    type="button"
                    className={styles.motionPlayBtn}
                    aria-label={colorPlaying ? "Pausar colorimetría" : "Reproducir colorimetría"}
                    onClick={() => setColorPlaying((prev) => !prev)}
                  >
                    {colorPlaying ? "▶" : "❚❚"}
                  </button>

                  <span className={styles.motionTimecode}>
                    {content.colorSuite.timecode.split(" / ")[0]}{" "}
                    <span className={styles.motionTimeTotal}>
                      / {content.colorSuite.timecode.split(" / ")[1]}
                    </span>
                  </span>

                  <div className={styles.motionScrubTrack} aria-hidden="true">
                    <span className={styles.colorScrubFill} />
                    <span className={styles.colorScrubThumb} />
                  </div>

                  <div className={styles.motionStepBtns} aria-hidden="true">
                    <span>|‹</span>
                    <span>›|</span>
                  </div>
                </div>
              </div>

              {/* Middle 2-Column Console (3 Color Wheels + RGB Scope | 4 Sliders) */}
              <div className={styles.colorConsoleGrid}>
                {/* Left: 3 Color Wheels + RGB Parade Bar */}
                <div className={styles.colorWheelsScopeBox}>
                  <div className={styles.colorWheelsRow}>
                    {content.colorSuite.wheels.map((wheel) => {
                      const isFocused = activeWheel === wheel.id;
                      return (
                        <button
                          key={wheel.id}
                          type="button"
                          className={styles.colorWheelItem}
                          data-active={isFocused ? "true" : "false"}
                          onClick={() => setActiveWheel(wheel.id)}
                        >
                          <span className={styles.colorWheelLabel}>{wheel.label}</span>
                          <span
                            className={styles.colorWheelRing}
                            style={{ transform: `rotate(${wheel.hueAngle}deg)` }}
                          >
                            <span className={styles.colorWheelInner}>
                              <span className={styles.colorWheelDot} />
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className={styles.colorRgbScopeBar}>
                    <div className={styles.colorParadeBox} aria-hidden="true">
                      <svg viewBox="0 0 180 42" className={styles.colorParadeSvg} preserveAspectRatio="none">
                        <defs>
                          <linearGradient id="cParadeR" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#ff4c4c" stopOpacity="0.96" />
                            <stop offset="100%" stopColor="#8a1616" stopOpacity="0.2" />
                          </linearGradient>
                          <linearGradient id="cParadeG" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#46f572" stopOpacity="0.94" />
                            <stop offset="100%" stopColor="#147a32" stopOpacity="0.2" />
                          </linearGradient>
                          <linearGradient id="cParadeB" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#4685ff" stopOpacity="0.96" />
                            <stop offset="100%" stopColor="#16308c" stopOpacity="0.2" />
                          </linearGradient>
                        </defs>
                        <g stroke="rgb(255 255 255 / 0.07)" strokeWidth="0.5">
                          <line x1="60" y1="0" x2="60" y2="42" />
                          <line x1="120" y1="0" x2="120" y2="42" />
                          <line x1="0" y1="21" x2="180" y2="21" />
                        </g>
                        <path
                          d="M2 39 L7 26 L12 31 L17 14 L22 26 L27 8 L32 22 L37 12 L42 28 L47 11 L52 24 L58 39 Z"
                          fill="url(#cParadeR)"
                        />
                        <path
                          d="M62 39 L67 24 L72 15 L77 28 L82 9 L87 22 L92 12 L97 26 L102 8 L107 24 L112 18 L118 39 Z"
                          fill="url(#cParadeG)"
                        />
                        <path
                          d="M122 39 L127 28 L132 16 L137 26 L142 10 L147 22 L152 13 L157 26 L162 11 L167 25 L172 19 L178 39 Z"
                          fill="url(#cParadeB)"
                        />
                      </svg>
                    </div>

                    <button
                      type="button"
                      className={styles.colorScopeModeBtn}
                      aria-label="Cambiar modo de scope"
                      onClick={() =>
                        setColorScopeMode((m) => (m === "RGB" ? "LUMA" : "RGB"))
                      }
                    >
                      {colorScopeMode} ⌄
                    </button>
                  </div>
                </div>

                {/* Right: 4 Clean Grading Sliders */}
                <div className={styles.colorSlidersPanel}>
                  {/* EXPOSICIÓN */}
                  <div className={styles.colorSliderItem}>
                    <div className={styles.colorSliderLabelRow}>
                      <span>EXPOSICIÓN</span>
                      <span className={styles.colorSliderVal}>
                        {colorExposure >= 0 ? "+" : ""}
                        {(colorExposure / 100).toFixed(2)}
                      </span>
                    </div>
                    <div className={styles.colorBarTrack}>
                      <span
                        className={styles.colorBarFillWhite}
                        style={{ width: `${((colorExposure + 80) / 160) * 100}%` }}
                      />
                      <span
                        className={styles.colorBarThumb}
                        style={{ left: `${((colorExposure + 80) / 160) * 100}%` }}
                      />
                      <input
                        type="range"
                        min={-80}
                        max={80}
                        value={colorExposure}
                        aria-label="Exposición"
                        className={styles.colorBarInput}
                        onChange={(e) => setColorExposure(Number(e.currentTarget.value))}
                      />
                    </div>
                  </div>

                  {/* CONTRASTE */}
                  <div className={styles.colorSliderItem}>
                    <div className={styles.colorSliderLabelRow}>
                      <span>CONTRASTE</span>
                      <span className={styles.colorSliderVal}>
                        {colorContrast >= 0 ? `+${colorContrast}` : colorContrast}
                      </span>
                    </div>
                    <div className={styles.colorBarTrack}>
                      <span
                        className={styles.colorBarFillWhite}
                        style={{ width: `${((colorContrast + 40) / 80) * 100}%` }}
                      />
                      <span
                        className={styles.colorBarThumb}
                        style={{ left: `${((colorContrast + 40) / 80) * 100}%` }}
                      />
                      <input
                        type="range"
                        min={-40}
                        max={40}
                        value={colorContrast}
                        aria-label="Contraste"
                        className={styles.colorBarInput}
                        onChange={(e) => setColorContrast(Number(e.currentTarget.value))}
                      />
                    </div>
                  </div>

                  {/* TEMPERATURA */}
                  <div className={styles.colorSliderItem}>
                    <div className={styles.colorSliderLabelRow}>
                      <span>TEMPERATURA</span>
                      <span className={styles.colorSliderVal}>
                        {colorTemp >= 0 ? `+${colorTemp} K` : `${colorTemp} K`}
                      </span>
                    </div>
                    <div className={`${styles.colorBarTrack} ${styles.colorTrackTemp}`}>
                      <span
                        className={styles.colorBarThumb}
                        style={{ left: `${((colorTemp + 1000) / 2000) * 100}%` }}
                      />
                      <input
                        type="range"
                        min={-1000}
                        max={1000}
                        step={50}
                        value={colorTemp}
                        aria-label="Temperatura"
                        className={styles.colorBarInput}
                        onChange={(e) => setColorTemp(Number(e.currentTarget.value))}
                      />
                    </div>
                  </div>

                  {/* SATURACIÓN */}
                  <div className={styles.colorSliderItem}>
                    <div className={styles.colorSliderLabelRow}>
                      <span>SATURACIÓN</span>
                      <span className={styles.colorSliderVal}>
                        {colorSaturation >= 0 ? `+${colorSaturation}` : colorSaturation}
                      </span>
                    </div>
                    <div className={`${styles.colorBarTrack} ${styles.colorTrackSat}`}>
                      <span
                        className={styles.colorBarThumb}
                        style={{ left: `${((colorSaturation + 40) / 80) * 100}%` }}
                      />
                      <input
                        type="range"
                        min={-40}
                        max={40}
                        value={colorSaturation}
                        aria-label="Saturación"
                        className={styles.colorBarInput}
                        onChange={(e) => setColorSaturation(Number(e.currentTarget.value))}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Strip: 5 Graded Look Presets (ORIGINAL | FRÍO | CÁLIDO | TEAL | NOCTURNO) */}
              <div className={styles.colorPresetsGrid}>
                {content.colorSuite.looks.map((look) => {
                  const isActiveLook = colorLookId === look.id;
                  return (
                    <button
                      key={look.id}
                      type="button"
                      className={styles.colorPresetTileBtn}
                      data-active={isActiveLook ? "true" : "false"}
                      aria-label={`Aplicar look ${look.label}`}
                      onClick={() => setColorLookId(look.id)}
                    >
                      <span className={styles.colorPresetFrame}>
                        <Image
                          src={content.colorSuite.previewSrc}
                          alt=""
                          fill
                          sizes="110px"
                          className={styles.colorPresetImg}
                          style={{ filter: look.filter }}
                        />
                        <span className={styles.colorPresetSheen} aria-hidden="true" />
                      </span>
                      <span className={styles.colorPresetLabel}>{look.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {colorStep && (
              <div className={styles.stepCopy}>
                <h3 className={styles.stepTitle}>{colorStep.title}</h3>
                <p className={styles.stepDesc}>{colorStep.description}</p>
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
                <p className={styles.stepDesc}>{motionStep.description}</p>
              </div>
            )}
          </article>

          {/* CARD 06 — DELIVERY (Unified with Motion UI: 3 Modular #101216 Panels, Indigo-Violet Accents & Tight Studio Rhythm) */}
          <article className={styles.stepColumn}>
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
                <p className={styles.stepDesc}>{deliveryStep.description}</p>
              </div>
            )}
          </article>
        </div>
      </div>
    </section>
  );
}
