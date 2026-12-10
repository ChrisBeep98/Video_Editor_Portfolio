"use client";

import { useEffect, useRef, useState } from "react";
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

/**
 * Full-bleed editorial cinema portfolio hero built on a shared 12/6/4 CSS Grid and DS tokens.
 */
export function HeroSection({ content = HERO_CONTENT }: HeroSectionProps) {
  const heroRef = useRef<HTMLDivElement | null>(null);
  const [latentActive, setLatentActive] = useState(true);

  useEffect(() => {
    const node = heroRef.current;
    if (!node) return;

    const syncRailsTop = () => {
      const ticksEl = node.querySelector<HTMLElement>("[data-hero-ticks]");
      if (!ticksEl) return;
      const containerRect = node.getBoundingClientRect();
      const ticksRect = ticksEl.getBoundingClientRect();
      const topOffset = Math.max(
        0,
        Math.round(ticksRect.bottom - containerRect.top + 6)
      );
      node.style.setProperty("--hero-rails-top", `${topOffset}px`);
    };

    syncRailsTop();
    const ro = new ResizeObserver(syncRailsTop);
    ro.observe(node);
    const ticksEl = node.querySelector<HTMLElement>("[data-hero-ticks]");
    if (ticksEl) ro.observe(ticksEl);

    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const node = heroRef.current;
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

  return (
    <section className={styles.heroSection} data-theme="dark">
      <HeroMedia
        src={content.media.src}
        alt={content.media.alt}
        poster={content.media.poster}
        type={content.media.type}
        latentActive={latentActive}
      />

      <div id="top" ref={heroRef} className={styles.heroContainer}>
        <HeroGridOverlay />

        <div className={styles.slotHeader}>
          <HeroHeader
            wordmark={content.wordmark}
            nav={content.nav}
            ctaLabel={content.headerCta.label}
            ctaHref={content.headerCta.href}
          />
        </div>

        <div className={styles.slotTimeline}>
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
      </div>
    </section>
  );
}
