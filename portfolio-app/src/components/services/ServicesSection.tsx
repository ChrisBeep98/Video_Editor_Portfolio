"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  DUR,
  EASE,
  REVEAL,
  STAGGER,
  prefersReducedMotion,
} from "@/lib/motion";
import { SERVICES_CONTENT, type ServicesContent } from "./services-content";
import styles from "./ServicesSection.module.css";

interface ServicesSectionProps {
  content?: ServicesContent;
  theme?: "dark" | "light";
}

/**
 * Section 3 ("Capacidades en Banda"): Full-bleed 5-band kinetic typography poster
 * showcasing Christian's 5 core post-production capabilities and what each communicates,
 * with alternating Curtain Reveal, Text-Birth, 2-speed scroll parallax, and inline splice drawers.
 */
export function ServicesSection({
  content = SERVICES_CONTENT,
  theme = "dark",
}: ServicesSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const liveDotRef = useRef<HTMLSpanElement | null>(null);
  const breathTweenRef = useRef<gsap.core.Tween | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [latentActive, setLatentActive] = useState(false);

  const toggleBand = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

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

  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl) return;

    gsap.registerPlugin(ScrollTrigger);

    if (prefersReducedMotion()) {
      return;
    }

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      const leadBirths = gsap.utils.toArray<HTMLElement>(
        "[data-services-lead-birth]"
      );
      const bandNodes = gsap.utils.toArray<HTMLElement>("[data-service-band]");

      // Unified Desktop & Mobile Hardware-Symphony choreography (Curtain + Water-Mask Birth + Direct Scrub Parallax)
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        if (leadBirths.length > 0) {
          gsap.from(leadBirths, {
            yPercent: REVEAL.birthPercent,
            opacity: 0,
            duration: DUR.birth,
            ease: EASE.dramatic,
            stagger: STAGGER.base,
            clearProps: "transform,opacity,willChange",
            scrollTrigger: {
              trigger: sectionEl,
              start: "top 88%",
              once: true,
            },
          });
        }

        bandNodes.forEach((band, index) => {
          const surface = band.querySelector<HTMLElement>("[data-band-curtain]");
          const words = band.querySelectorAll<HTMLElement>("[data-band-birth]");
          const meta = band.querySelectorAll<HTMLElement>("[data-band-meta]");
          const titleTrack =
            band.querySelector<HTMLElement>("[data-band-parallax]");
          const fromLeft = index % 2 === 0;

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: band,
              start: "top 88%",
              once: true,
            },
          });

          if (surface) {
            tl.fromTo(
              surface,
              {
                clipPath: fromLeft
                  ? "inset(0 100% 0 0)"
                  : "inset(0 0 0 100%)",
                willChange: "clip-path",
              },
              {
                clipPath: "inset(0 0% 0 0%)",
                duration: DUR.slow,
                ease: EASE.dramatic,
                clearProps: "clipPath,willChange",
              },
              0
            );
          }

          if (words.length > 0) {
            tl.fromTo(
              words,
              {
                yPercent: 135,
                y: 28,
                rotate: fromLeft ? 4 : -4,
                opacity: 0,
                willChange: "transform,opacity",
              },
              {
                yPercent: 0,
                y: 0,
                rotate: 0,
                opacity: 1,
                duration: DUR.birth,
                ease: EASE.dramatic,
                stagger: 0.12,
                clearProps: "transform,opacity,willChange",
              },
              0.12
            );
          }

          if (meta.length > 0) {
            tl.fromTo(
              meta,
              { yPercent: REVEAL.birthPercent, opacity: 0, willChange: "transform,opacity" },
              {
                yPercent: 0,
                opacity: 1,
                duration: DUR.base,
                ease: EASE.dramatic,
                stagger: STAGGER.tight,
                clearProps: "transform,opacity,willChange",
              },
              0.22
            );
          }

          if (titleTrack) {
            gsap.fromTo(
              titleTrack,
              { xPercent: fromLeft ? -0.85 : 0.85 },
              {
                xPercent: fromLeft ? 0.85 : -0.85,
                ease: EASE.none,
                scrollTrigger: {
                  trigger: band,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: 0.45,
                  invalidateOnRefresh: true,
                },
              }
            );
          }

          if (meta.length > 0) {
            gsap.fromTo(
              meta,
              { y: REVEAL.sm * 0.35 },
              {
                y: 0,
                ease: EASE.none,
                scrollTrigger: {
                  trigger: band,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: true,
                  invalidateOnRefresh: true,
                },
              }
            );
          }
        });
      });
    }, sectionEl);

    let active = true;
    const getSectionTop = () => sectionEl.getBoundingClientRect().top + window.scrollY;
    let lastSectionTop = getSectionTop();
    let resizeRaf = 0;

    const scheduleRefresh = () => {
      if (!active) return;
      cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(() => {
        if (active) ScrollTrigger.refresh();
      });
    };

    scheduleRefresh();
    const syncTimer = window.setTimeout(scheduleRefresh, 280);
    document.fonts?.ready?.then(scheduleRefresh);

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            const nextTop = getSectionTop();
            if (Math.abs(nextTop - lastSectionTop) > 4) {
              lastSectionTop = nextTop;
              scheduleRefresh();
            }
          })
        : null;

    if (resizeObserver) {
      resizeObserver.observe(document.documentElement);
    }

    return () => {
      active = false;
      cancelAnimationFrame(resizeRaf);
      window.clearTimeout(syncTimer);
      resizeObserver?.disconnect();
      mm.revert();
      ctx.revert();
    };
  }, []);

  // Latent breathing dot: allocated once, paused cleanly when offscreen
  useEffect(() => {
    const dotEl = liveDotRef.current;
    if (!dotEl || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      breathTweenRef.current = gsap.to(dotEl, {
        scale: 1.15,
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

  return (
    <section
      id="services"
      ref={sectionRef}
      className={styles.servicesSection}
      data-theme={theme}
      data-latent-active={latentActive ? "true" : "false"}
      aria-label="Servicios y capacidades de edición de video"
    >
      {/* Top Header-Clearance Lead-In */}
      <div className={styles.sectionLeadBar}>
        <div className={styles.leadGrid}>
          <div className={styles.leadLeft}>
            <span
              ref={liveDotRef}
              className={styles.leadLiveDot}
              data-latent-active={latentActive ? "true" : "false"}
              aria-hidden="true"
            />
            <span className={styles.birthMask}>
              <span className={styles.leadEyebrow} data-services-lead-birth>
                {content.eyebrow}
              </span>
            </span>
          </div>
          <div className={styles.leadRight}>
            <span className={styles.birthMask}>
              <span className={styles.leadSpecs} data-services-lead-birth>
                {content.specsMeta}
              </span>
            </span>
          </div>
        </div>
      </div>

      {/* Full-Bleed Color-Blocked Kinetic Typographic Bands */}
      <div className={styles.bandsStack}>
        {content.bands.map((band) => {
          const isExpanded = expandedId === band.id;
          const panelId = `service-panel-${band.id}`;

          return (
            <article
              key={band.id}
              data-service-band
              data-tone={band.tone}
              data-alignment={band.alignment}
              data-expanded={isExpanded ? "true" : "false"}
              className={styles.bandArticle}
            >
              <div data-band-curtain className={styles.bandSurface}>
                <div className={styles.bandNoiseOverlay} aria-hidden="true" />
                {/* Diegetic splice seam overlap indicator (A1 grid breakage) */}
                <span className={styles.bandSeamTab} aria-hidden="true">
                  <span className={styles.bandSeamIndex}>{band.index}</span>
                </span>

                <button
                  type="button"
                  className={styles.bandTrigger}
                  aria-expanded={isExpanded}
                  aria-controls={panelId}
                  onClick={() => toggleBand(band.id)}
                >
                  <span className={styles.bandCutEdge} aria-hidden="true" />

                  <div className={styles.bandInnerGrid}>
                    {/* Meta Strip */}
                    <div className={styles.bandMetaRow} data-band-meta>
                      <span className={styles.bandIndexGroup}>
                        <span className={styles.bandIndex}>{band.index}</span>
                      </span>

                      <span className={styles.bandActionMeta}>
                        <span className={styles.bandFormatBadge}>
                          {band.formatBadge}
                        </span>
                        <span
                          className={styles.bandToggleCross}
                          aria-hidden="true"
                        />
                      </span>
                    </div>

                    {/* Colossal Capability Display Phrase */}
                    <div className={styles.bandTitleRow} data-band-parallax>
                      <span className={styles.wordPhrase}>
                        <span className={styles.birthMask}>
                          <span className={styles.displayWord} data-band-birth>
                            {band.leftWord}
                          </span>
                        </span>

                        <span className={styles.birthMask}>
                          <span className={styles.displayWord} data-band-birth>
                            {band.rightWord}
                          </span>
                        </span>
                      </span>
                    </div>

                    {/* Clear "Qué comunica" explanation inside the band */}
                    <div className={styles.bandCommunicatesRow} data-band-meta>
                      <span className={styles.birthMask}>
                        <span className={styles.bandCommunicatesText}>
                          {band.communicates}
                        </span>
                      </span>
                    </div>
                  </div>
                </button>

                {/* Expandable Editorial Splice Drawer */}
                <div
                  id={panelId}
                  className={styles.bandDrawer}
                  data-open={isExpanded ? "true" : "false"}
                  aria-hidden={!isExpanded}
                >
                  <div className={styles.bandDrawerOverflow}>
                    <div className={styles.bandDrawerGrid}>
                      <p className={styles.drawerSummary}>
                        {band.summaryParts.map((part, partIndex) =>
                          part.bold ? (
                            <strong
                              key={partIndex}
                              className={styles.drawerSummaryStrong}
                            >
                              {part.text}
                            </strong>
                          ) : (
                            <span key={partIndex}>{part.text}</span>
                          )
                        )}
                      </p>

                      <ul className={styles.drawerDeliverables}>
                        {band.deliverables.map((item) => (
                          <li key={item} className={styles.drawerChip}>
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
