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
  STAGGER,
  TRIGGER,
  prefersReducedMotion,
} from "@/lib/motion";
import { ABOUT_CONTENT, type AboutContent } from "./about-content";
import styles from "./AboutSection.module.css";

interface AboutSectionProps {
  content?: AboutContent;
}

/**
 * Section 4 ("Detrás de los Cortes" — Sobre mí): Dark-only Z-layered editorial portrait stage
 * choreographed in 4 strict hierarchical acts (1: horizontal anamorphic shutter background ->
 * 2: weighted portrait rise -> 3: staggered monumental words behind portrait -> 4: header metadata
 * & two-column story) plus a viewport-paused breathing canvas.
 */
export function AboutSection({ content = ABOUT_CONTENT }: AboutSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageScaleRef = useRef<HTMLDivElement | null>(null);
  const bgLayerRef = useRef<HTMLDivElement | null>(null);
  const bgShutterRef = useRef<HTMLDivElement | null>(null);
  const bgImageRef = useRef<HTMLDivElement | null>(null);
  const bgBreathRef = useRef<HTMLDivElement | null>(null);
  const portraitWrapRef = useRef<HTMLDivElement | null>(null);
  const portraitBreathRef = useRef<HTMLDivElement | null>(null);
  const plusRef = useRef<HTMLSpanElement | null>(null);

  const [latentActive, setLatentActive] = useState(false);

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

  // 4-Wave Entrance Choreography + 3-Plane Scroll & Cursor Z-Depth
  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl) return;

    gsap.registerPlugin(ScrollTrigger);

    if (prefersReducedMotion()) {
      return;
    }

    let mobileEntranceObserver: IntersectionObserver | undefined;
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      const stageEl = stageScaleRef.current;
      const bgWrap = bgLayerRef.current;
      const bgShutter = bgShutterRef.current;
      const bgImg = bgImageRef.current;
      const portraitWrap = portraitWrapRef.current;
      const isMobile = window.matchMedia("(max-width: 767px)").matches;

      const metaTargets = gsap.utils.toArray<HTMLElement>("[data-about-meta-birth]");
      const wordTargets = gsap.utils.toArray<HTMLElement>("[data-about-word]");
      const storyTargets = gsap.utils.toArray<HTMLElement>("[data-about-story-birth]");

      // Master Hierarchical Entrance Timeline (triggers when section cleanly enters view)
      const entranceTl = gsap.timeline(
        isMobile
          ? { paused: true }
          : {
              scrollTrigger: {
                trigger: sectionEl,
                start: TRIGGER.standard,
                once: true,
              },
            }
      );

      // Act 1 (0.00s): Background opens horizontally from center like an anamorphic shutter
      if (bgWrap) {
        if (isMobile) {
          entranceTl.fromTo(
            bgWrap,
            { scaleX: 0.04, transformOrigin: "center center" },
            {
              scaleX: 1,
              duration: DUR.slow,
              ease: EASE.inOut,
              clearProps: "transform",
            },
            0
          );
        } else {
          entranceTl.fromTo(
            bgWrap,
            { clipPath: "inset(0 50% 0 50%)" },
            {
              clipPath: "inset(0 0% 0 0%)",
              duration: DUR.slow,
              ease: EASE.inOut,
              clearProps: "clipPath",
            },
            0
          );
        }
      }

      if (bgImg) {
        entranceTl.from(
          bgImg,
          {
            scale: isMobile ? 1.1 : 1.16,
            duration: DUR.cinematic,
            ease: EASE.dramatic,
            clearProps: "transform",
          },
          0
        );
      }

      if (bgShutter) {
        entranceTl.fromTo(
          bgShutter,
          { opacity: 0.92 },
          {
            opacity: 0,
            duration: DUR.slow,
            ease: EASE.out,
          },
          0.08
        );
      }

      // Act 2 (0.48s): Portrait rises with cinematic weight & deceleration
      if (portraitWrap) {
        if (isMobile) {
          entranceTl.fromTo(
            portraitWrap,
            { yPercent: 22, scale: 1.08, opacity: 0 },
            {
              yPercent: 0,
              scale: 1,
              opacity: 1,
              duration: DUR.slow,
              ease: EASE.dramatic,
              clearProps: "transform,opacity",
            },
            0.48
          );
        } else {
          entranceTl.fromTo(
            portraitWrap,
            {
              clipPath: "inset(100% 0 0 0)",
              yPercent: 22,
              scale: 1.08,
            },
            {
              clipPath: "inset(0% 0 0 0)",
              yPercent: 0,
              scale: 1,
              duration: DUR.slow,
              ease: EASE.dramatic,
              clearProps: "clipPath,transform",
            },
            0.48
          );
        }
      }

      // Act 3 (0.92s): Monumental words emerge sequentially behind portrait ("DETRÁS -> DE -> LOS -> CORTES")
      if (wordTargets.length > 0) {
        entranceTl.from(
          wordTargets,
          {
            yPercent: REVEAL.birthPercent,
            rotate: (index: number) => (index % 2 === 0 ? 2.5 : -2.5),
            duration: DUR.birth,
            ease: EASE.dramatic,
            stagger: STAGGER.wave,
            clearProps: "transform",
          },
          0.92
        );
      }

      // Act 4 (1.38s -> 1.54s): Metadata first, then 2-column story paragraphs
      if (metaTargets.length > 0) {
        entranceTl.from(
          metaTargets,
          {
            yPercent: REVEAL.birthPercent,
            duration: DUR.base,
            ease: EASE.dramatic,
            stagger: STAGGER.base,
            clearProps: "transform",
          },
          1.38
        );
      }

      if (storyTargets.length > 0) {
        entranceTl.from(
          storyTargets,
          {
            yPercent: REVEAL.birthPercent,
            duration: DUR.birth,
            ease: EASE.dramatic,
            stagger: STAGGER.wave,
            clearProps: "transform",
          },
          1.54
        );
      }

      if (isMobile) {
        mobileEntranceObserver = new IntersectionObserver(
          (entries) => {
            if (entries.some((entry) => entry.isIntersecting)) {
              entranceTl.play(0);
              mobileEntranceObserver?.disconnect();
            }
          },
          { threshold: 0.01 }
        );
        mobileEntranceObserver.observe(sectionEl);
      }

      // Desktop & Tablet: Scrubbed Theater Stage Entry + 3-Plane Z-Depth Parallax (0 pins)
      mm.add(
        "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
        () => {
          if (stageEl) {
            gsap.fromTo(
              stageEl,
              { scale: 0.965 },
              {
                scale: 1,
                ease: EASE.none,
                scrollTrigger: {
                  trigger: sectionEl,
                  start: "top bottom",
                  end: "top 18%",
                  scrub: SCRUB.crisp,
                  invalidateOnRefresh: true,
                },
              }
            );
          }

          if (bgImg) {
            gsap.fromTo(
              bgImg,
              { yPercent: 4 },
              {
                yPercent: -4,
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

          const backMotion = { y: 16 };
          gsap.fromTo(
            backMotion,
            { y: 16 },
            {
              y: -16,
              ease: EASE.none,
              onUpdate: () => {
                sectionEl.style.setProperty(
                  "--about-back-scroll-y",
                  `${backMotion.y.toFixed(2)}px`
                );
              },
              scrollTrigger: {
                trigger: sectionEl,
                start: "top bottom",
                end: "bottom top",
                scrub: SCRUB.smooth,
                invalidateOnRefresh: true,
              },
            }
          );

          if (portraitWrap) {
            gsap.fromTo(
              portraitWrap,
              { y: 14 },
              {
                y: -16,
                ease: EASE.none,
                scrollTrigger: {
                  trigger: sectionEl,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: SCRUB.crisp,
                  invalidateOnRefresh: true,
                },
              }
            );
          }
        }
      );
    }, sectionEl);

    const refreshRaf = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    // Subtle cursor Z-separation on desktop fine pointers via gsap.quickTo
    let cleanupPointer: (() => void) | undefined;
    if (
      window.matchMedia("(min-width: 1024px) and (pointer: fine)").matches &&
      portraitWrapRef.current
    ) {
      const backCursorState = { x: 0 };
      const moveBackTween = gsap.quickTo(backCursorState, "x", {
        duration: DUR.base,
        ease: EASE.out,
        onUpdate: () => {
          sectionEl.style.setProperty(
            "--about-back-cursor-x",
            `${backCursorState.x.toFixed(2)}px`
          );
        },
      });
      const moveFrontX = gsap.quickTo(portraitWrapRef.current, "x", {
        duration: DUR.base,
        ease: EASE.out,
      });

      const handlePointerMove = (e: PointerEvent) => {
        const rect = sectionEl.getBoundingClientRect();
        const normX = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
        moveBackTween(normX * -12);
        moveFrontX(normX * 14);
      };

      const handlePointerLeave = () => {
        moveBackTween(0);
        moveFrontX(0);
      };

      sectionEl.addEventListener("pointermove", handlePointerMove, {
        passive: true,
      });
      sectionEl.addEventListener("pointerleave", handlePointerLeave);
      cleanupPointer = () => {
        sectionEl.removeEventListener("pointermove", handlePointerMove);
        sectionEl.removeEventListener("pointerleave", handlePointerLeave);
      };
    }

    return () => {
      window.cancelAnimationFrame(refreshRaf);
      mobileEntranceObserver?.disconnect();
      cleanupPointer?.();
      mm.revert();
      ctx.revert();
    };
  }, []);

  // Latent Breathing Canvas (background ambient drift, portrait micro-breath, "+" mark) — paused offscreen
  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const tls: gsap.core.Tween[] = [];

      if (bgBreathRef.current) {
        tls.push(
          gsap.to(bgBreathRef.current, {
            scale: 1.03,
            xPercent: 0.8,
            duration: DUR.ambient,
            ease: EASE.breath,
            yoyo: true,
            repeat: -1,
            paused: !latentActive,
          })
        );
      }

      if (portraitBreathRef.current) {
        tls.push(
          gsap.to(portraitBreathRef.current, {
            y: -5,
            duration: DUR.breath,
            ease: EASE.breath,
            yoyo: true,
            repeat: -1,
            paused: !latentActive,
          })
        );
      }

      if (plusRef.current) {
        tls.push(
          gsap.to(plusRef.current, {
            opacity: 0.42,
            scale: 0.92,
            duration: DUR.breath,
            ease: EASE.breath,
            yoyo: true,
            repeat: -1,
            paused: !latentActive,
          })
        );
      }

      tls.forEach((t) => {
        if (latentActive) {
          t.play();
        } else {
          t.pause();
        }
      });
    }, sectionEl);

    return () => ctx.revert();
  }, [latentActive]);

  return (
    <section
      id="about"
      ref={sectionRef}
      className={styles.aboutSection}
      data-theme="dark"
      data-latent-active={latentActive ? "true" : "false"}
      aria-label="Sobre mí — Christian Sandoval Moná"
    >
      <div ref={stageScaleRef} className={styles.stageScaleFrame}>
        {/* Layer 0: Full-bleed 35mm dark cobalt + amber beam Background */}
        <div ref={bgLayerRef} className={styles.bgLayer} aria-hidden="true">
          <div ref={bgImageRef} className={styles.bgBleedFrame}>
            <div ref={bgBreathRef} className={styles.bgBreathFrame}>
              <Image
                src={content.backgroundImage.src}
                alt=""
                fill
                sizes="100vw"
                unoptimized
                className={styles.bgImage}
              />
            </div>
          </div>
          <div ref={bgShutterRef} className={styles.bgShutterVeil} />
          <div className={styles.bgVignette} />
        </div>

        {/* Unified 12-Column × 6-Row Editorial Stage */}
        <div className={styles.stageGrid}>
          <header className={styles.topMetaRow}>
            <div className={styles.metaColRole}>
              <span className={styles.birthMask}>
                <span className={styles.metaPrimary} data-about-meta-birth>
                  {content.roleTitle}
                </span>
              </span>
              <span className={styles.birthMask}>
                <span className={styles.metaSecondary} data-about-meta-birth>
                  {content.roleSubtitle}
                </span>
              </span>
            </div>

            <div className={styles.metaColAge}>
              <span className={styles.birthMask}>
                <span className={styles.metaPrimary} data-about-meta-birth>
                  {content.ageLabel}
                </span>
              </span>
              <span className={styles.birthMask}>
                <span className={styles.metaSecondary} data-about-meta-birth>
                  {content.ageValue}
                </span>
              </span>
            </div>

            <div className={styles.metaColPlus} aria-hidden="true">
              <span ref={plusRef} className={styles.calibrationPlus}>
                +
              </span>
            </div>
          </header>

          <h2
            className={styles.srOnlyHeadline}
          >{`${content.headlineWord1} ${content.headlineWord2} ${content.headlineWord3} ${content.headlineWord4}`}</h2>

          {/* 4 Monumental Word Slots (z-index: 2 — BEHIND Christian's portrait) */}
          <div className={styles.word1Slot} aria-hidden="true">
            <span className={styles.birthMask}>
              <span className={styles.displayGiant} data-about-word>
                {content.headlineWord1}
              </span>
            </span>
          </div>

          <div className={styles.word2Slot} aria-hidden="true">
            <span className={styles.birthMask}>
              <span className={styles.displayGiant} data-about-word>
                {content.headlineWord2}
              </span>
            </span>
          </div>

          <div className={styles.word3Slot} aria-hidden="true">
            <span className={styles.birthMask}>
              <span className={styles.displayGiant} data-about-word>
                {content.headlineWord3}
              </span>
            </span>
          </div>

          <div className={styles.word4Slot} aria-hidden="true">
            <span className={styles.birthMask}>
              <span className={styles.displayGiant} data-about-word>
                {content.headlineWord4}
              </span>
            </span>
          </div>

          {/* Two-Column Editorial Story */}
          <div className={styles.centerEditorialBlock}>
            <div className={styles.storyTwoCols}>
              <p className={styles.storyParagraph}>
                <span className={styles.birthMask}>
                  <span className={styles.introInner} data-about-story-birth>
                    {content.storyCol1}
                  </span>
                </span>
              </p>
              <p className={styles.storyParagraph}>
                <span className={styles.birthMask}>
                  <span className={styles.introInner} data-about-story-birth>
                    {content.storyCol2}
                  </span>
                </span>
              </p>
            </div>
          </div>

          {/* Portrait Cutout Layer (z-index: 4 — IN FRONT OF LOS / CORTES) */}
          <div ref={portraitWrapRef} className={styles.portraitLayer}>
            <div ref={portraitBreathRef} className={styles.portraitBreathFrame}>
              <Image
                src={content.portraitImage.src}
                alt={content.portraitImage.alt}
                fill
                sizes="(max-width: 639px) 100vw, (max-width: 1023px) 92vw, 1280px"
                unoptimized
                className={styles.portraitImage}
              />
            </div>
          </div>
        </div>
      </div>

      <div className={styles.aboutNoiseOverlay} aria-hidden="true" />
    </section>
  );
}
