"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import {
  DUR,
  EASE,
  REVEAL,
  SCRUB,
  STAGGER,
  prefersReducedMotion,
} from "@/lib/motion";
import { PROCESS_CONTENT, type ProcessContent } from "./process-content";
import styles from "./ProcessSection.module.css";

interface ProcessSectionProps {
  content?: ProcessContent;
}

interface LenisLike {
  scrollTo: (
    target: number,
    options?: { duration?: number; immediate?: boolean }
  ) => void;
}

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

/**
 * Section 5 ("Mi Proceso"): Centered vertical-scroll editorial stage connected cleanly to
 * #about through a dark gradient dissolve, featuring centered "MI PROCESO" header at top,
 * 5 vertical scroll-driven phases (01 DISCOVER -> 05 DELIVER), and centered workflow trigger.
 */
export function ProcessSection({ content = PROCESS_CONTENT }: ProcessSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const bgLayerRef = useRef<HTMLDivElement | null>(null);
  const bgImageRef = useRef<HTMLDivElement | null>(null);
  const bgBreathRef = useRef<HTMLDivElement | null>(null);
  const bgShutterRef = useRef<HTMLDivElement | null>(null);
  const topHeaderRef = useRef<HTMLDivElement | null>(null);
  const progressFillRef = useRef<HTMLSpanElement | null>(null);
  const phaseCardRefs = useRef<(HTMLLIElement | null)[]>([]);
  const activeIndexRef = useRef(0);

  const steps = content.steps;
  const stepCount = steps.length;

  const [activeIndex, setActiveIndex] = useState(0);
  const [isDesktopScrollStage, setIsDesktopScrollStage] = useState(true);
  const [latentActive, setLatentActive] = useState(false);

  const applyVerticalPhaseTransform = useCallback(
    (continuousStep: number, progress: number) => {
      const vh = window.innerHeight || 900;
      const slotPitch = Math.min(245, Math.max(185, vh * 0.25));

      for (let i = 0; i < stepCount; i++) {
        const card = phaseCardRefs.current[i];
        if (!card) continue;

        const offset = i - continuousStep;
        const absOffset = Math.abs(offset);
        const focus = clamp01(1 - absOffset * 1.15);
        const yOffset = offset * slotPitch;
        const scale = 0.84 + focus * 0.16;
        const opacity = absOffset > 1.35 ? 0 : Math.max(0.16, 1 - absOffset * 0.78);

        card.style.transform = `translate3d(0, calc(-50% + ${yOffset.toFixed(2)}px), 0) scale(${scale.toFixed(4)})`;
        card.style.opacity = opacity.toFixed(4);
        card.dataset.focused = focus > 0.58 ? "true" : "false";
      }

      if (progressFillRef.current) {
        progressFillRef.current.style.transform = `scaleX(${Math.max(0.08, progress).toFixed(4)})`;
      }
    },
    [stepCount]
  );

  // Track responsive mode (>= 768px sticky vertical scroll vs mobile stacked)
  useEffect(() => {
    const updateMode = () => {
      const desktopMode = window.innerWidth >= 768 && !prefersReducedMotion();
      setIsDesktopScrollStage(desktopMode);

      if (!desktopMode) {
        for (let i = 0; i < stepCount; i++) {
          const card = phaseCardRefs.current[i];
          if (!card) continue;
          card.style.transform = "";
          card.style.opacity = "";
          card.dataset.focused = "true";
        }
      }
    };

    updateMode();
    window.addEventListener("resize", updateMode, { passive: true });
    return () => window.removeEventListener("resize", updateMode);
  }, [stepCount]);

  // 1:1 Vertical Scroll Sync across the 5 centered phases on desktop/tablet
  useEffect(() => {
    if (!isDesktopScrollStage) return;

    let rafId = 0;

    const syncFromScroll = () => {
      rafId = 0;
      const sectionEl = sectionRef.current;
      if (!sectionEl) return;

      const rect = sectionEl.getBoundingClientRect();
      const vh = Math.max(1, window.innerHeight);
      const scrollSpan = Math.max(1, sectionEl.offsetHeight - vh);
      const scrolled = clamp01(-rect.top / scrollSpan);
      const continuousStep = scrolled * Math.max(0, stepCount - 1);

      applyVerticalPhaseTransform(continuousStep, scrolled);

      const nearest = Math.round(continuousStep);
      if (nearest !== activeIndexRef.current) {
        activeIndexRef.current = nearest;
        setActiveIndex(nearest);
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
  }, [applyVerticalPhaseTransform, isDesktopScrollStage, stepCount]);

  const jumpToPhase = useCallback(
    (targetIndex: number) => {
      const sectionEl = sectionRef.current;
      if (!sectionEl || !isDesktopScrollStage) return;

      const clamped = Math.max(0, Math.min(stepCount - 1, targetIndex));
      const vh = Math.max(1, window.innerHeight);
      const scrollSpan = Math.max(1, sectionEl.offsetHeight - vh);
      const sectionDocTop = window.scrollY + sectionEl.getBoundingClientRect().top;
      const targetProgress = stepCount > 1 ? clamped / (stepCount - 1) : 0;
      const targetScrollY = Math.round(sectionDocTop + targetProgress * scrollSpan);

      const lenis = (window as unknown as { lenis?: LenisLike }).lenis;
      if (lenis) {
        lenis.scrollTo(targetScrollY, { duration: 0.9 });
      } else {
        window.scrollTo({ top: targetScrollY, behavior: "smooth" });
      }
    },
    [isDesktopScrollStage, stepCount]
  );

  // Viewport observer for latent breathing canvas
  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setLatentActive(entry.isIntersecting);
        }
      },
      { threshold: 0.08 }
    );

    observer.observe(sectionEl);
    return () => observer.disconnect();
  }, []);

  // Entrance Choreography (Text-Birth & Curtain, 0 plain opacity fades) + Background Parallax
  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl) return;

    gsap.registerPlugin(ScrollTrigger);

    if (prefersReducedMotion()) {
      return;
    }

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      const bgWrap = bgLayerRef.current;
      const bgImg = bgImageRef.current;
      const bgShutter = bgShutterRef.current;

      const titleTargets = gsap.utils.toArray<HTMLElement>("[data-process-headline]");
      const navTarget = sectionEl.querySelector<HTMLElement>("[data-process-nav]");
      const ctaTarget = sectionEl.querySelector<HTMLElement>("[data-process-cta]");

      const entranceTl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionEl,
          start: "top 86%",
          once: true,
        },
      });

      if (bgWrap) {
        entranceTl.fromTo(
          bgWrap,
          { clipPath: "inset(0 0 100% 0)" },
          {
            clipPath: "inset(0 0 0% 0)",
            duration: DUR.base,
            ease: EASE.inOut,
            clearProps: "clipPath",
          },
          0
        );
      }

      if (bgImg) {
        entranceTl.from(
          bgImg,
          {
            scale: 1.1,
            duration: DUR.slow,
            ease: EASE.dramatic,
            clearProps: "transform",
          },
          0
        );
      }

      if (bgShutter) {
        entranceTl.fromTo(
          bgShutter,
          { opacity: 0.85 },
          {
            opacity: 0,
            duration: DUR.base,
            ease: EASE.out,
          },
          0.04
        );
      }

      if (titleTargets.length > 0) {
        entranceTl.from(
          titleTargets,
          {
            yPercent: REVEAL.birthPercent,
            duration: DUR.base,
            ease: EASE.dramatic,
            stagger: STAGGER.base,
            clearProps: "transform",
          },
          0.12
        );
      }

      if (navTarget) {
        entranceTl.fromTo(
          navTarget,
          { clipPath: "inset(0 50% 0 50%)" },
          {
            clipPath: "inset(0 0% 0 0%)",
            duration: DUR.fast,
            ease: EASE.dramatic,
            clearProps: "clipPath",
          },
          0.26
        );
      }

      if (ctaTarget) {
        entranceTl.fromTo(
          ctaTarget,
          { clipPath: "inset(0 100% 0 0)", x: -12 },
          {
            clipPath: "inset(0 0% 0 0)",
            x: 0,
            duration: DUR.fast,
            ease: EASE.dramatic,
            clearProps: "clipPath,transform",
          },
          0.32
        );
      }

      mm.add(
        "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
        () => {
          if (bgImg) {
            gsap.fromTo(
              bgImg,
              { yPercent: 7 },
              {
                yPercent: -7,
                ease: EASE.none,
                scrollTrigger: {
                  trigger: sectionEl,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: SCRUB.heavy,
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

  // Latent Ambient Drift (paused outside viewport)
  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl || prefersReducedMotion() || !bgBreathRef.current) return;

    const ctx = gsap.context(() => {
      const tween = gsap.to(bgBreathRef.current, {
        scale: 1.03,
        xPercent: -0.6,
        duration: DUR.ambient,
        ease: EASE.breath,
        yoyo: true,
        repeat: -1,
        paused: !latentActive,
      });

      if (latentActive) {
        tween.play();
      } else {
        tween.pause();
      }
    }, sectionEl);

    return () => ctx.revert();
  }, [latentActive]);

  return (
    <section
      id="process"
      ref={sectionRef}
      className={styles.processSection}
      data-theme="dark"
      aria-labelledby="process-heading"
    >
      {/* Smooth Dark Gradient Dissolve connecting #about -> #process (no overlap) */}
      <div className={styles.topSeamGradient} aria-hidden="true" />

      <div className={styles.stickyStage}>
        {/* Layer 0: Full-Bleed 35mm Cinema BTS Photography */}
        <div ref={bgLayerRef} className={styles.bgLayer} aria-hidden="true">
          <div ref={bgImageRef} className={styles.bgBleedFrame}>
            <div ref={bgBreathRef} className={styles.bgBreathFrame}>
              <Image
                src={content.backgroundImage.src}
                alt=""
                fill
                sizes="100vw"
                className={styles.bgImage}
              />
            </div>
          </div>
          <div ref={bgShutterRef} className={styles.bgShutterVeil} />
          <div className={styles.bgScrim} />
        </div>

        {/* Top Centered Title + Phase Index Navigation */}
        <header ref={topHeaderRef} className={styles.topHeader}>
          <span className={styles.birthMask}>
            <h2
              id="process-heading"
              className={styles.sectionTitle}
              data-process-headline
            >
              {content.headlineLines.join(" ")}
            </h2>
          </span>

          <nav
            className={styles.stepNav}
            aria-label="Fases del proceso"
            data-process-nav
          >
            {steps.map((step, index) => (
              <button
                key={step.index}
                type="button"
                className={styles.stepNavBtn}
                data-active={activeIndex === index ? "true" : "false"}
                aria-current={activeIndex === index ? "step" : undefined}
                aria-label={`Ir a ${step.index} ${step.title}`}
                onClick={() => jumpToPhase(index)}
              >
                {step.index}
              </button>
            ))}
          </nav>
        </header>

        {/* Center Stage: Vertical Scroll Drum across the 5 Phases */}
        <div className={styles.phaseViewport}>
          <ol className={styles.phaseList}>
            {steps.map((step, index) => (
              <li
                key={step.index}
                ref={(el) => {
                  phaseCardRefs.current[index] = el;
                }}
                className={styles.phaseCard}
                data-focused={index === activeIndex ? "true" : "false"}
              >
                <span className={styles.phaseIndex}>{step.index}</span>
                <h3 className={styles.phaseTitle}>{step.title}</h3>
                <div className={styles.phaseCopyGroup}>
                  <p className={styles.phaseDetails}>{step.details}</p>
                  <p className={styles.phaseClosing}>{step.closing}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        {/* Bottom Centered Progress + Workflow CTA */}
        <footer className={styles.bottomFooter}>
          <div className={styles.progressTrack} aria-hidden="true">
            <span ref={progressFillRef} className={styles.progressFill} />
          </div>

          <span className={styles.curtainMask}>
            <a
              href={content.ctaHref}
              className={styles.workflowTrigger}
              data-process-cta
            >
              <span className={styles.workflowLabel}>{content.ctaLabel}</span>
              <span className={styles.workflowSquare} aria-hidden="true">
                <span className={styles.workflowArrowPrimary}>↗</span>
                <span className={styles.workflowArrowHover}>↗</span>
              </span>
            </a>
          </span>
        </footer>
      </div>
    </section>
  );
}
