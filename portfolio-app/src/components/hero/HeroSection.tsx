"use client";

import { useEffect, useRef, useState } from "react";
import {
  GridLiveEditor,
  LiveEditorCopier,
  SectionLiveEditor,
} from "@/components/utils/LiveEditor";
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
      const topOffset = Math.max(0, Math.round(ticksRect.bottom - containerRect.top + 6));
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
    <SectionLiveEditor
      id="hero-section"
      as="section"
      className={styles.heroSection}
    >
      <HeroMedia
        src={content.media.src}
        alt={content.media.alt}
        poster={content.media.poster}
        type={content.media.type}
      />

      <div id="top" ref={heroRef} className={styles.heroContainer}>
        <HeroGridOverlay />

        <GridLiveEditor
          id="header"
          className={[styles.slot, styles.slotHeader].join(" ")}
        >
          <HeroHeader
            wordmark={content.wordmark}
            nav={content.nav}
            ctaLabel={content.headerCta.label}
            ctaHref={content.headerCta.href}
          />
        </GridLiveEditor>

        <GridLiveEditor
          id="timeline"
          className={[styles.slot, styles.slotTimeline].join(" ")}
        >
          <HeroTimeline
            ticks={content.timelineTicks}
            recLabel={content.timecodeRec}
            latentActive={latentActive}
          />
        </GridLiveEditor>

        <GridLiveEditor
          id="services"
          className={[styles.slot, styles.slotServices].join(" ")}
        >
          <HeroServices
            label={content.servicesLabel}
            services={content.services}
            reelMeta={content.reelMeta}
          />
        </GridLiveEditor>

        <GridLiveEditor
          id="description"
          className={[styles.slot, styles.slotDescription].join(" ")}
        >
          <HeroDescription
            introTitle={content.introCard.title}
            introSubtitle={content.introCard.subtitle}
            introThumbSrc={content.introCard.thumbSrc}
            mediaSrc={content.media.src}
            mediaType={content.media.type}
            segments={content.supportingSegments}
          />
        </GridLiveEditor>

        <GridLiveEditor
          id="headline"
          className={[styles.slot, styles.slotHeadline].join(" ")}
        >
          <HeroHeadline text={content.headlineText} />
        </GridLiveEditor>
      </div>

      <LiveEditorCopier />
    </SectionLiveEditor>
  );
}
