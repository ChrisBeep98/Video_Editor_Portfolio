"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import {
  DUR,
  EASE,
  REVEAL,
  SCRUB,
  prefersReducedMotion,
} from "@/lib/motion";
import { PROCESS_CONTENT, type ProcessContent } from "./process-content";
import styles from "./ProcessSection.module.css";

interface ProcessSectionProps {
  content?: ProcessContent;
}

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

/**
 * Section 5 ("Mi Proceso"): Centered vertical-scroll editorial section connected to #about
 * via a dark gradient seam (no overlap). The "MI PROCESO" heading travels naturally with the
 * vertical scroll alongside all 5 centered phases (01 DISCOVER -> 05 DELIVER) over a sticky
 * 35mm cinema backdrop with viewport-center spotlight focus.
 */
export function ProcessSection({ content = PROCESS_CONTENT }: ProcessSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const bgLayerRef = useRef<HTMLDivElement | null>(null);
  const bgImageRef = useRef<HTMLDivElement | null>(null);
  const bgBreathRef = useRef<HTMLDivElement | null>(null);
  const bgShutterRef = useRef<HTMLDivElement | null>(null);
  const phaseCardRefs = useRef<(HTMLLIElement | null)[]>([]);

  const steps = content.steps;
  const [latentActive, setLatentActive] = useState(false);

  // Viewport observer for latent ambient drift
  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setLatentActive(entry.isIntersecting);
        }
      },
      { threshold: 0.05 }
    );

    observer.observe(sectionEl);
    return () => observer.disconnect();
  }, []);

  // Viewport-center scroll spotlight across the 5 vertical phases (0 pins on items)
  useEffect(() => {
    if (prefersReducedMotion()) return;

    let rafId = 0;

    const updateSpotlight = () => {
      rafId = 0;
      const vh = window.innerHeight || 900;
      const focusY = vh * 0.52;
      const falloff = Math.max(240, vh * 0.48);

      for (let i = 0; i < steps.length; i++) {
        const card = phaseCardRefs.current[i];
        if (!card) continue;

        const rect = card.getBoundingClientRect();
        const centerY = rect.top + rect.height * 0.5;
        const dist = Math.abs(centerY - focusY);
        const focus = clamp01(1 - dist / falloff);
        const scale = 0.88 + focus * 0.12;
        const opacity = 0.24 + focus * 0.76;

        card.style.transform = `scale(${scale.toFixed(4)})`;
        card.style.opacity = opacity.toFixed(4);
      }
    };

    const scheduleSpotlight = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateSpotlight);
      }
    };

    updateSpotlight();
    window.addEventListener("scroll", scheduleSpotlight, { passive: true });
    window.addEventListener("resize", scheduleSpotlight, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleSpotlight);
      window.removeEventListener("resize", scheduleSpotlight);
    };
  }, [steps.length]);

  // Entrance Choreography (Text-Birth & Curtain) + Slow Background Parallax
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
      const titleEl = sectionEl.querySelector<HTMLElement>("[data-process-headline]");
      const ruleEl = sectionEl.querySelector<HTMLElement>("[data-process-rule]");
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

      if (titleEl) {
        entranceTl.from(
          titleEl,
          {
            yPercent: REVEAL.birthPercent,
            duration: DUR.base,
            ease: EASE.dramatic,
            clearProps: "transform",
          },
          0.12
        );
      }

      if (ruleEl) {
        entranceTl.from(
          ruleEl,
          {
            scaleY: 0,
            duration: DUR.fast,
            ease: EASE.dramatic,
            clearProps: "transform",
          },
          0.26
        );
      }

      if (ctaTarget) {
        gsap.fromTo(
          ctaTarget,
          { clipPath: "inset(0 100% 0 0)", x: -12 },
          {
            clipPath: "inset(0 0% 0 0)",
            x: 0,
            duration: DUR.fast,
            ease: EASE.dramatic,
            clearProps: "clipPath,transform",
            scrollTrigger: {
              trigger: ctaTarget,
              start: "top 92%",
              once: true,
            },
          }
        );
      }

      mm.add(
        "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
        () => {
          if (bgImg) {
            gsap.fromTo(
              bgImg,
              { yPercent: 8 },
              {
                yPercent: -8,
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

      {/* Sticky 100svh Cinema Backdrop */}
      <div className={styles.stickyBackdrop} aria-hidden="true">
        <div ref={bgLayerRef} className={styles.bgLayer}>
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
      </div>

      {/* Centered Vertical Scroll Content (MI PROCESO -> 01..05 -> CTA) */}
      <div className={styles.scrollTrack}>
        <header className={styles.titleBlock}>
          <span className={styles.birthMask}>
            <h2
              id="process-heading"
              className={styles.sectionTitle}
              data-process-headline
            >
              {content.headlineLines.join(" ")}
            </h2>
          </span>
          <span
            className={styles.titleRule}
            data-process-rule
            aria-hidden="true"
          />
        </header>

        <ol className={styles.phasesTrack}>
          {steps.map((step, index) => (
            <li
              key={step.index}
              ref={(el) => {
                phaseCardRefs.current[index] = el;
              }}
              className={styles.phaseCard}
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

        <footer className={styles.footerBlock}>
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
