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
 * over 35mm amber-lit Background.png, placing 4 monumental Harmera display words ("DETRÁS / DE / LOS / CORTES")
 * behind Christian's cutout portrait inside the finalized 12-column × 6-row layout.
 */
export function AboutSection({ content = ABOUT_CONTENT }: AboutSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const bgLayerRef = useRef<HTMLDivElement | null>(null);
  const bgImageRef = useRef<HTMLDivElement | null>(null);
  const portraitWrapRef = useRef<HTMLDivElement | null>(null);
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
      { threshold: 0.08 }
    );

    observer.observe(sectionEl);
    return () => observer.disconnect();
  }, []);

  // Entrance choreography + 3-plane Z-depth scroll & cursor parallax
  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl) return;

    gsap.registerPlugin(ScrollTrigger);

    if (prefersReducedMotion()) {
      return;
    }

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      const birthTargets = gsap.utils.toArray<HTMLElement>("[data-about-birth]");
      const bgWrap = bgLayerRef.current;
      const bgImg = bgImageRef.current;
      const portraitWrap = portraitWrapRef.current;

      if (bgWrap) {
        const bgTl = gsap.timeline({
          scrollTrigger: {
            trigger: sectionEl,
            start: TRIGGER.early,
            once: true,
          },
        });

        bgTl.fromTo(
          bgWrap,
          { clipPath: "inset(100% 0 0 0)" },
          {
            clipPath: "inset(0% 0 0 0)",
            duration: DUR.slow,
            ease: EASE.inOut,
            clearProps: "clipPath",
          },
          0
        );

        if (bgImg) {
          bgTl.from(
            bgImg,
            {
              scale: 1.1,
              duration: DUR.slow,
              ease: EASE.out,
              clearProps: "transform",
            },
            0
          );
        }
      }

      if (birthTargets.length > 0) {
        gsap.from(birthTargets, {
          yPercent: REVEAL.birthPercent,
          duration: DUR.birth,
          ease: EASE.dramatic,
          stagger: STAGGER.tight,
          clearProps: "transform",
          scrollTrigger: {
            trigger: sectionEl,
            start: TRIGGER.early,
            once: true,
          },
        });
      }

      if (portraitWrap) {
        gsap.fromTo(
          portraitWrap,
          {
            clipPath: "inset(100% 0 0 0)",
            yPercent: 8,
          },
          {
            clipPath: "inset(0% 0 0 0)",
            yPercent: 0,
            duration: DUR.slow,
            ease: EASE.out,
            clearProps: "clipPath,transform",
            scrollTrigger: {
              trigger: sectionEl,
              start: TRIGGER.early,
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

          const backMotion = { y: 14 };
          gsap.fromTo(
            backMotion,
            { y: 14 },
            {
              y: -14,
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
              { y: 12 },
              {
                y: -14,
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
      cleanupPointer?.();
      mm.revert();
      ctx.revert();
    };
  }, []);

  useEffect(() => {
    const plusEl = plusRef.current;
    if (!plusEl || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const breath = gsap.to(plusEl, {
        opacity: 0.42,
        scale: 0.92,
        duration: DUR.breath,
        ease: EASE.breath,
        yoyo: true,
        repeat: -1,
        paused: !latentActive,
      });

      if (latentActive) {
        breath.play();
      } else {
        breath.pause();
      }
    }, plusEl);

    return () => ctx.revert();
  }, [latentActive]);

  return (
    <section
      id="about"
      ref={sectionRef}
      className={styles.aboutSection}
      data-theme="dark"
      aria-label="Sobre mí — Christian Sandoval Moná"
    >
      {/* Layer 0: Full-bleed 35mm dark cobalt + amber beam Background */}
      <div ref={bgLayerRef} className={styles.bgLayer} aria-hidden="true">
        <div ref={bgImageRef} className={styles.bgBleedFrame}>
          <Image
            src={content.backgroundImage.src}
            alt=""
            fill
            sizes="100vw"
            className={styles.bgImage}
          />
        </div>
        <div className={styles.bgVignette} />
      </div>

      {/* Unified 12-Column × 6-Row Editorial Stage */}
      <div className={styles.stageGrid}>
        <header className={styles.topMetaRow}>
          <div className={styles.metaColRole}>
            <span className={styles.birthMask}>
              <span className={styles.metaPrimary} data-about-birth>
                {content.roleTitle}
              </span>
            </span>
            <span className={styles.birthMask}>
              <span className={styles.metaSecondary} data-about-birth>
                {content.roleSubtitle}
              </span>
            </span>
          </div>

          <div className={styles.metaColAge}>
            <span className={styles.birthMask}>
              <span className={styles.metaPrimary} data-about-birth>
                {content.ageLabel}
              </span>
            </span>
            <span className={styles.birthMask}>
              <span className={styles.metaSecondary} data-about-birth>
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
            <span className={styles.displayGiant} data-about-birth>
              {content.headlineWord1}
            </span>
          </span>
        </div>

        <div className={styles.word2Slot} aria-hidden="true">
          <span className={styles.birthMask}>
            <span className={styles.displayGiant} data-about-birth>
              {content.headlineWord2}
            </span>
          </span>
        </div>

        <div className={styles.word3Slot} aria-hidden="true">
          <span className={styles.birthMask}>
            <span className={styles.displayGiant} data-about-birth>
              {content.headlineWord3}
            </span>
          </span>
        </div>

        <div className={styles.word4Slot} aria-hidden="true">
          <span className={styles.birthMask}>
            <span className={styles.displayGiant} data-about-birth>
              {content.headlineWord4}
            </span>
          </span>
        </div>

        {/* Two-Column Editorial Story */}
        <div className={styles.centerEditorialBlock}>
          <div className={styles.storyTwoCols}>
            <p className={styles.storyParagraph}>
              <span className={styles.birthMask}>
                <span className={styles.introInner} data-about-birth>
                  {content.storyCol1}
                </span>
              </span>
            </p>
            <p className={styles.storyParagraph}>
              <span className={styles.birthMask}>
                <span className={styles.introInner} data-about-birth>
                  {content.storyCol2}
                </span>
              </span>
            </p>
          </div>
        </div>

        {/* Portrait Cutout Layer (z-index: 4 — IN FRONT OF LOS / CORTES) */}
        <div ref={portraitWrapRef} className={styles.portraitLayer}>
          <Image
            src={content.portraitImage.src}
            alt={content.portraitImage.alt}
            fill
            sizes="(max-width: 639px) 100vw, (max-width: 1023px) 92vw, 1280px"
            className={styles.portraitImage}
          />
        </div>
      </div>
    </section>
  );
}
