"use client";

import type { CSSProperties } from "react";
import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "@/lib/motion";
import { HERO_CONTENT, type HeroContent } from "./hero-content";
import { HeroDescription } from "./HeroDescription";
import { HeroGridOverlay } from "./HeroGridOverlay";
import { HeroHeader } from "./HeroHeader";
import { HeroHeadline } from "./HeroHeadline";
import { HeroMedia } from "./HeroMedia";
import { HeroServices } from "./HeroServices";
import { HeroTimeline } from "./HeroTimeline";
import styles from "./HeroSection.module.css";

interface HeroSectionProps {
  content?: HeroContent;
}

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

/**
 * Full-bleed editorial cinema portfolio hero with a zero-dead-scroll 1:1 upward curtain reveal
 * and a continuous 3-to-1 scroll-scrubbed contraction ("Christian / Sandoval / Moná" -> "Christian").
 */
export function HeroSection({ content = HERO_CONTENT }: HeroSectionProps) {
  const siteHeaderRef = useRef<HTMLDivElement | null>(null);
  const curtainTrackRef = useRef<HTMLDivElement | null>(null);
  const heroCurtainRef = useRef<HTMLElement | null>(null);
  const heroContainerRef = useRef<HTMLDivElement | null>(null);
  const wordmarkRef = useRef<HTMLAnchorElement | null>(null);
  const secondLineRef = useRef<HTMLSpanElement | null>(null);
  const thirdLineRef = useRef<HTMLSpanElement | null>(null);
  const timelineSlotRef = useRef<HTMLDivElement | null>(null);
  const [latentActive, setLatentActive] = useState(true);

  useEffect(() => {
    const node = heroContainerRef.current;
    if (!node) return;

    const syncRailsTop = () => {
      const containerRect = node.getBoundingClientRect();
      const ticksEl = node.querySelector<HTMLElement>("[data-hero-ticks]");
      if (ticksEl) {
        const ticksRect = ticksEl.getBoundingClientRect();
        const topOffset = Math.max(
          0,
          Math.round(ticksRect.bottom - containerRect.top + 6)
        );
        node.style.setProperty("--hero-rails-top", `${topOffset}px`);
      }

      const eyebrowEl = node.querySelector<HTMLElement>("[data-mobile-eyebrow]");
      if (eyebrowEl) {
        const eyebrowRect = eyebrowEl.getBoundingClientRect();
        if (eyebrowRect.height > 0) {
          const endOffset = Math.max(
            120,
            Math.round(eyebrowRect.top - containerRect.top - 10)
          );
          node.style.setProperty("--hero-rails-end", `${endOffset}px`);
        }
      }
    };

    syncRailsTop();
    const ro = new ResizeObserver(syncRailsTop);
    ro.observe(node);
    const ticksEl = node.querySelector<HTMLElement>("[data-hero-ticks]");
    if (ticksEl) ro.observe(ticksEl);
    const eyebrowEl = node.querySelector<HTMLElement>("[data-mobile-eyebrow]");
    if (eyebrowEl) ro.observe(eyebrowEl);

    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const node = heroCurtainRef.current;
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

  useEffect(() => {
    const trackEl = curtainTrackRef.current;
    const curtainEl = heroCurtainRef.current;
    const wordmarkEl = wordmarkRef.current;
    const secondEl = secondLineRef.current;
    const thirdEl = thirdLineRef.current;
    const timelineEl = timelineSlotRef.current;
    if (!trackEl || !curtainEl || !wordmarkEl || !secondEl || !thirdEl) return;

    const reduced = prefersReducedMotion();
    let baseSecondH = 0;
    let baseThirdH = 0;
    let targetScale = 0.54;
    let rafId = 0;

    const measureMetrics = () => {
      const prevSecondMax = secondEl.style.maxHeight;
      const prevThirdMax = thirdEl.style.maxHeight;
      secondEl.style.maxHeight = "none";
      thirdEl.style.maxHeight = "none";
      baseSecondH = secondEl.scrollHeight || 30;
      baseThirdH = thirdEl.scrollHeight || 30;
      secondEl.style.maxHeight = prevSecondMax;
      thirdEl.style.maxHeight = prevThirdMax;

      const baseFontSize =
        parseFloat(window.getComputedStyle(wordmarkEl).fontSize) || 30;
      targetScale = Math.min(0.84, Math.max(0.54, 15.5 / baseFontSize));
    };

    const applyScroll = () => {
      rafId = 0;
      const scrollable = Math.max(1, window.innerHeight);
      const p = clamp01(window.scrollY / scrollable);

      if (reduced) {
        curtainEl.style.transform = "";
        curtainEl.style.pointerEvents = "auto";
        curtainEl.style.visibility = "visible";
        const collapsed = p > 0.08;
        secondEl.style.maxHeight = collapsed ? "0px" : `${baseSecondH}px`;
        secondEl.style.opacity = collapsed ? "0" : "1";
        secondEl.style.transform = "";
        thirdEl.style.maxHeight = collapsed ? "0px" : `${baseThirdH}px`;
        thirdEl.style.opacity = collapsed ? "0" : "1";
        thirdEl.style.transform = "";
        wordmarkEl.style.transform = collapsed
          ? `translate3d(0, 5px, 0) scale(${targetScale.toFixed(4)})`
          : "translate3d(0, 0, 0) scale(1)";
        return;
      }

      // 1:1 upward theater curtain lift — starts moving from pixel 1 of scroll
      curtainEl.style.transform = `translate3d(0, ${(-p * 102).toFixed(3)}%, 0)`;
      const liftedOut = p >= 0.99;
      curtainEl.style.pointerEvents = liftedOut ? "none" : "auto";
      curtainEl.style.visibility = liftedOut ? "hidden" : "visible";

      // Phase A (p: 0.00 -> 0.40): "Moná" tucks cleanly downward & collapses under "Sandoval"
      const tMona = easeOutCubic(clamp01(p / 0.4));
      thirdEl.style.maxHeight = `${(baseThirdH * (1 - tMona)).toFixed(2)}px`;
      thirdEl.style.opacity = (1 - tMona).toFixed(3);
      thirdEl.style.transform = `translate3d(0, ${(tMona * 6).toFixed(2)}px, 0)`;

      // Phase B (p: 0.14 -> 0.54): "Sandoval" collapses smoothly below "Christian"
      const tSandoval = easeOutCubic(clamp01((p - 0.14) / 0.4));
      secondEl.style.maxHeight = `${(baseSecondH * (1 - tSandoval)).toFixed(2)}px`;
      secondEl.style.opacity = (1 - tSandoval).toFixed(3);
      secondEl.style.transform = `translate3d(0, ${(tSandoval * 6).toFixed(2)}px, 0)`;

      // Phase C (p: 0.18 -> 0.66): "Christian" scales smoothly down to compact header size
      const tScale = easeOutCubic(clamp01((p - 0.18) / 0.48));
      const scale = 1 - tScale * (1 - targetScale);
      const yOffset = tScale * 5;
      wordmarkEl.style.transform = `translate3d(0, ${yOffset.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;

      if (timelineEl) {
        timelineEl.style.opacity = (1 - clamp01(p / 0.14)).toFixed(3);
      }

      if (siteHeaderRef.current) {
        siteHeaderRef.current.dataset.pastHero = p >= 0.85 ? "true" : "false";
      }
    };

    const scheduleSync = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(applyScroll);
      }
    };

    const handleResize = () => {
      measureMetrics();
      scheduleSync();
    };

    measureMetrics();
    applyScroll();
    window.addEventListener("scroll", scheduleSync, { passive: true });
    window.addEventListener("resize", handleResize, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleSync);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <>
      <div
        ref={siteHeaderRef}
        className={styles.siteHeaderFixed}
        data-theme="dark"
      >
        <HeroHeader
          wordmarkLines={content.wordmarkLines}
          nav={content.nav}
          ctaLabel={content.headerCta.label}
          ctaHref={content.headerCta.href}
          wordmarkRef={wordmarkRef}
          secondLineRef={secondLineRef}
          thirdLineRef={thirdLineRef}
        />
      </div>

      <div className={styles.stageRoot} data-theme="dark">
        <div ref={curtainTrackRef} className={styles.curtainTrack}>
          <div id="top" className={styles.topAnchor} aria-hidden="true" />

          <div className={styles.curtainSticky}>
            {/* Hero curtain lifting upward on scroll to reveal WorkSection underneath */}
            <section
              ref={heroCurtainRef}
              className={styles.heroSection}
              data-theme="dark"
            >
              <HeroMedia
                src={content.media.src}
                alt={content.media.alt}
                poster={content.media.poster}
                type={content.media.type}
                latentActive={latentActive}
              />

              <div ref={heroContainerRef} className={styles.heroContainer}>
                <HeroGridOverlay />

                <div className={styles.slotHeaderSpacer} aria-hidden="true" />

                <div ref={timelineSlotRef} className={styles.slotTimeline}>
                  <HeroTimeline
                    ticks={content.timelineTicks}
                    recLabel={content.timecodeRec}
                    latentActive={latentActive}
                  />
                </div>

                <div className={styles.slotServices}>
                  <HeroServices
                    label={content.servicesLabel}
                    services={content.services}
                    reelMeta={content.reelMeta}
                  />
                </div>

                <div className={styles.slotDescription}>
                  <HeroDescription
                    introTitle={content.introCard.title}
                    introSubtitle={content.introCard.subtitle}
                    introThumbSrc={content.introCard.thumbSrc}
                    mediaSrc={content.media.src}
                    mediaType={content.media.type}
                    segments={content.supportingSegments}
                    latentActive={latentActive}
                  />
                </div>

                <div className={styles.slotHeadline}>
                  <HeroHeadline text={content.headlineText} />
                </div>

                <div className={styles.mobilePosterSlot}>
                  <span
                    className={styles.mobilePosterEyebrowMask}
                    data-mobile-eyebrow
                  >
                    <span
                      className={styles.mobilePosterEyebrow}
                      style={{ "--enter-delay": "760ms" } as CSSProperties}
                    >
                      {content.mobileSlate.eyebrow}
                    </span>
                  </span>

                  <div className={styles.mobilePosterTitle} aria-hidden="true">
                    {content.mobileSlate.titleLines.map((line, idx) => (
                      <span key={line} className={styles.mobilePosterTitleMask}>
                        <span
                          className={styles.mobilePosterTitleLine}
                          style={
                            {
                              "--enter-delay": `${920 + idx * 110}ms`,
                            } as CSSProperties
                          }
                        >
                          {line}
                        </span>
                      </span>
                    ))}
                  </div>

                  <div
                    className={styles.mobilePosterCredits}
                    aria-label="Edición cinematográfica para marcas y creadores — films corporativos y formato corto, editados para retención y etalonados como cine."
                  >
                    {content.mobileSlate.credits.map(([left, right], idx) => (
                      <div
                        key={left}
                        className={styles.mobilePosterCreditRow}
                        data-stagger={idx === 1 ? "true" : "false"}
                        style={
                          {
                            "--enter-delay": `${1160 + idx * 75}ms`,
                          } as CSSProperties
                        }
                      >
                        <span className={styles.mobilePosterCreditLeft}>
                          {left}
                        </span>
                        <span className={styles.mobilePosterCreditRight}>
                          {right}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className={styles.heroNoiseOverlay} aria-hidden="true" />
            </section>
          </div>
        </div>
      </div>
    </>
  );
}
