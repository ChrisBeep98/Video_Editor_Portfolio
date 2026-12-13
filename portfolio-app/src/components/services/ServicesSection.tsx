"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  DUR,
  EASE,
  PARALLAX,
  REVEAL,
  SCRUB,
  STAGGER,
  TRIGGER,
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
      { threshold: 0.08 }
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

      if (leadBirths.length > 0) {
        gsap.from(leadBirths, {
          yPercent: REVEAL.birthPercent,
          duration: DUR.birth,
          ease: EASE.dramatic,
          stagger: STAGGER.base,
          scrollTrigger: {
            trigger: sectionEl,
            start: TRIGGER.early,
            once: true,
          },
        });
      }

      // Desktop & Tablet: Alternating Curtain Wipe + Text-Birth + 2-Speed Scroll Parallax (0 pins)
      mm.add(
        "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
        () => {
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
                start: TRIGGER.early,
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
                },
                {
                  clipPath: "inset(0 0% 0 0%)",
                  duration: DUR.slow,
                  ease: EASE.inOut,
                  clearProps: "clipPath",
                },
                0
              );
            }

            if (words.length > 0) {
              tl.from(
                words,
                {
                  yPercent: REVEAL.birthPercent,
                  rotate: fromLeft ? 2.5 : -2.5,
                  duration: DUR.birth,
                  ease: EASE.dramatic,
                  stagger: STAGGER.base,
                  clearProps: "transform",
                },
                0.24
              );
            }

            if (meta.length > 0) {
              tl.from(
                meta,
                {
                  yPercent: REVEAL.birthPercent,
                  duration: DUR.base,
                  ease: EASE.out,
                  stagger: STAGGER.tight,
                  clearProps: "transform",
                },
                0.38
              );
            }

            if (titleTrack) {
              gsap.fromTo(
                titleTrack,
                { xPercent: fromLeft ? -1.4 : 1.4 },
                {
                  xPercent: fromLeft ? 1.4 : -1.4,
                  ease: EASE.none,
                  scrollTrigger: {
                    trigger: band,
                    start: "top bottom",
                    end: "bottom top",
                    scrub: SCRUB.smooth,
                    invalidateOnRefresh: true,
                  },
                }
              );
            }

            if (meta.length > 0) {
              gsap.to(meta, {
                y: -REVEAL.sm * PARALLAX.bg,
                ease: EASE.none,
                scrollTrigger: {
                  trigger: band,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: SCRUB.heavy,
                  invalidateOnRefresh: true,
                },
              });
            }
          });
        }
      );

      // Mobile (< 768px): 0 pins, 0 horizontal drift, crisp vertical Curtain + Text-Birth
      mm.add(
        "(max-width: 767px) and (prefers-reduced-motion: no-preference)",
        () => {
          bandNodes.forEach((band, index) => {
            const surface = band.querySelector<HTMLElement>("[data-band-curtain]");
            const words = band.querySelectorAll<HTMLElement>("[data-band-birth]");
            const meta = band.querySelectorAll<HTMLElement>("[data-band-meta]");
            const fromLeft = index % 2 === 0;

            const tl = gsap.timeline({
              scrollTrigger: {
                trigger: band,
                start: TRIGGER.early,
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
                },
                {
                  clipPath: "inset(0 0% 0 0%)",
                  duration: DUR.base,
                  ease: EASE.inOut,
                  clearProps: "clipPath",
                },
                0
              );
            }

            if (words.length > 0) {
              tl.from(
                words,
                {
                  yPercent: REVEAL.birthPercent,
                  duration: DUR.base,
                  ease: EASE.dramatic,
                  stagger: STAGGER.tight,
                  clearProps: "transform",
                },
                0.18
              );
            }

            if (meta.length > 0) {
              tl.from(
                meta,
                {
                  yPercent: REVEAL.birthPercent,
                  duration: DUR.fast,
                  ease: EASE.out,
                  clearProps: "transform",
                },
                0.28
              );
            }
          });
        }
      );
    }, sectionEl);

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, []);

  // Latent breathing life on the diegetic lead-bar marker, paused offscreen
  useEffect(() => {
    const dotEl = liveDotRef.current;
    if (!dotEl || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const breath = gsap.to(dotEl, {
        scale: 1.15,
        opacity: 0.45,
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
    }, dotEl);

    return () => ctx.revert();
  }, [latentActive]);

  return (
    <section
      id="services"
      ref={sectionRef}
      className={styles.servicesSection}
      data-theme={theme}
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
        {content.bands.map((band, index) => {
          const isExpanded = expandedId === band.id;
          const panelId = `service-panel-${band.id}`;
          const isLastBand = index === content.bands.length - 1;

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
                        <span className={styles.bandSlash} aria-hidden="true">
                          /
                        </span>
                        <span className={styles.bandTag}>{band.tag}</span>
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
                      <p className={styles.drawerSummary}>{band.summary}</p>

                      <ul className={styles.drawerDeliverables}>
                        {band.deliverables.map((item) => (
                          <li key={item} className={styles.drawerChip}>
                            {item}
                          </li>
                        ))}
                      </ul>

                      <div className={styles.drawerActionCell}>
                        <a
                          href={band.actionHref}
                          className={styles.drawerActionLink}
                          tabIndex={isExpanded ? 0 : -1}
                        >
                          {band.actionLabel}
                        </a>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bottom Poster Footer Bar inside last band */}
                {isLastBand && (
                  <div className={styles.posterFooterBar}>
                    <div className={styles.posterFooterGrid}>
                      <p className={styles.posterTagline}>
                        {content.footerTagline}
                      </p>
                      <span className={styles.posterCue}>
                        {content.footerCue}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
