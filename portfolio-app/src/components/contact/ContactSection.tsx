"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { EASE, prefersReducedMotion } from "@/lib/motion";
import {
  CONTACT_CONTENT,
  type ContactSectionContent,
  type ContactSocialPlatform,
} from "./contact-content";
import styles from "./ContactSection.module.css";

interface ContactSectionProps {
  content?: ContactSectionContent;
}

interface LenisLike {
  scrollTo: (
    target: string | number,
    options?: { duration?: number; immediate?: boolean }
  ) => void;
}

function SocialIcon({ platform }: { platform: ContactSocialPlatform }) {
  const sharedProps = {
    viewBox: "0 0 24 24",
    width: 19,
    height: 19,
    fill: "none",
    strokeWidth: 1.75,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
  };

  if (platform === "instagram") {
    return (
      <svg {...sharedProps}>
        <defs>
          <linearGradient
            id="contact-ig-grad"
            x1="3"
            y1="21"
            x2="21"
            y2="3"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#F58529" />
            <stop offset="50%" stopColor="#DD2A7B" />
            <stop offset="100%" stopColor="#8134AF" />
          </linearGradient>
        </defs>
        <rect
          x="3"
          y="3"
          width="18"
          height="18"
          rx="5"
          stroke="url(#contact-ig-grad)"
        />
        <circle cx="12" cy="12" r="4" stroke="url(#contact-ig-grad)" />
        <circle cx="17.4" cy="6.6" r="1" fill="#F58529" stroke="none" />
      </svg>
    );
  }

  if (platform === "whatsapp") {
    return (
      <svg {...sharedProps} stroke="#25D366">
        <path d="M20 11.5a8.5 8.5 0 0 1-12.5 7.45L3 20.5l1.55-4.4A8.5 8.5 0 1 1 20 11.5Z" />
        <path
          d="M9.3 8.8c.2-.4.4-.4.6-.4h.5c.2 0 .4.1.5.4l.65 1.5c.1.2.1.4 0 .6l-.4.45c-.15.2-.15.4 0 .6.4.8 1.05 1.4 1.85 1.8.2.1.4.1.6 0l.55-.45c.2-.15.4-.15.6 0l1.45.65c.2.1.3.3.3.5v.5c0 .3-.2.6-.5.7-.5.2-1.4.4-2.75-.2-1.55-.7-2.95-2.1-3.65-3.65-.6-1.35-.4-2.25-.2-2.75Z"
          fill="#25D366"
          stroke="none"
        />
      </svg>
    );
  }

  return (
    <svg {...sharedProps} stroke="none" fill="#2D88FF">
      <path d="M14.2 13.4h2.5l.8-3.4h-3.3V7.8c0-1 .35-1.7 1.85-1.7h1.6V3.1c-.3-.04-1.3-.13-2.55-.13-2.55 0-4.2 1.55-4.2 4.35V10H8v3.4h2.9v7.7h3.3v-7.7Z" />
    </svg>
  );
}

/**
 * Section 6 ("Contact & Cinematic Credits Footer"): Pure #050505 editorial contact stage
 * featuring a diagonal 35mm monochrome analog film strip, dual ultra-condensed inquiry/social
 * hubs (Six Caps), two-row theatrical end credits, and a minimal bottom legal bar.
 */
export function ContactSection({
  content = CONTACT_CONTENT,
}: ContactSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const anchorRef = useRef<HTMLDivElement | null>(null);
  const curtainContentRef = useRef<HTMLDivElement | null>(null);
  const curtainVeilRef = useRef<HTMLDivElement | null>(null);
  const filmPlateRef = useRef<HTMLDivElement | null>(null);
  const [latentActive, setLatentActive] = useState(false);

  // Track curtain visibility (rAF-throttled Smart Shutdown) & HeroHeader retraction
  useEffect(() => {
    const anchorEl = anchorRef.current;
    if (!anchorEl) return;

    let rafId = 0;

    const syncCurtainVisibility = () => {
      rafId = 0;
      const anchorRect = anchorEl.getBoundingClientRect();
      const vh = window.innerHeight;
      const isVisible = anchorRect.top < vh + 40;
      setLatentActive((prev) => (prev === isVisible ? prev : isVisible));
      const inContact = anchorRect.top <= vh * 0.22;
      document.documentElement.dataset.inContact = inContact ? "true" : "false";
    };

    const scheduleSync = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(syncCurtainVisibility);
      }
    };

    syncCurtainVisibility();
    window.addEventListener("scroll", scheduleSync, { passive: true });
    window.addEventListener("resize", scheduleSync, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleSync);
      window.removeEventListener("resize", scheduleSync);
      document.documentElement.dataset.inContact = "false";
    };
  }, []);

  // Act I: Single consolidated 1:1 Theater Curtain Scrub (veil + stage rise + film parallax)
  // Acts II–IV: 4-Act Hierarchical Masked Text-Birth & Layered Unveiling triggered as curtain uncovers content
  useEffect(() => {
    const sectionEl = sectionRef.current;
    const anchorEl = anchorRef.current;
    if (!sectionEl || !anchorEl || prefersReducedMotion()) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      const curtainTl = gsap.timeline({
        scrollTrigger: {
          trigger: anchorEl,
          start: "top bottom",
          end: "top top",
          scrub: 0.65,
          invalidateOnRefresh: true,
        },
      });

      if (curtainVeilRef.current) {
        curtainTl.fromTo(
          curtainVeilRef.current,
          { opacity: 0.72 },
          { opacity: 0, ease: EASE.none },
          0
        );
      }

      if (curtainContentRef.current) {
        curtainTl.fromTo(
          curtainContentRef.current,
          { scale: 0.965, yPercent: 2.5 },
          { scale: 1, yPercent: 0, ease: EASE.none },
          0
        );
      }

      if (filmPlateRef.current) {
        curtainTl.fromTo(
          filmPlateRef.current,
          { scale: 1.08, yPercent: -5 },
          { scale: 1, yPercent: 0, ease: EASE.none },
          0
        );
      }

      const tl = gsap.timeline({
        paused: true,
        defaults: { force3D: true },
      });

      const eyebrows = sectionEl.querySelectorAll<HTMLElement>(
        "[data-contact-eyebrow]"
      );
      if (eyebrows.length > 0) {
        tl.fromTo(
          eyebrows,
          { yPercent: 115, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.62,
            ease: EASE.dramatic,
            stagger: 0.08,
            clearProps: "transform,opacity",
          },
          0
        );
      }

      const displays = sectionEl.querySelectorAll<HTMLElement>(
        "[data-contact-birth]"
      );
      if (displays.length > 0) {
        tl.fromTo(
          displays,
          { yPercent: 116 },
          {
            yPercent: 0,
            duration: 0.88,
            ease: EASE.dramatic,
            stagger: 0.12,
            clearProps: "transform",
          },
          0.08
        );
      }

      const pills = sectionEl.querySelectorAll<HTMLElement>(
        "[data-contact-pill]"
      );
      if (pills.length > 0) {
        tl.fromTo(
          pills,
          { y: 22, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.68,
            ease: EASE.dramatic,
            stagger: 0.085,
            clearProps: "transform,opacity",
          },
          0.24
        );
      }

      const creditsEyebrow = sectionEl.querySelectorAll<HTMLElement>(
        "[data-contact-credits-eyebrow]"
      );
      if (creditsEyebrow.length > 0) {
        tl.fromTo(
          creditsEyebrow,
          { yPercent: 115, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.65,
            ease: EASE.dramatic,
            clearProps: "transform,opacity",
          },
          0.44
        );
      }

      const row1Roles = sectionEl.querySelectorAll<HTMLElement>(
        '[data-contact-row="1"] [data-contact-role]'
      );
      if (row1Roles.length > 0) {
        tl.fromTo(
          row1Roles,
          { yPercent: 112, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.65,
            ease: EASE.dramatic,
            stagger: 0.08,
            clearProps: "transform,opacity",
          },
          0.54
        );
      }

      const row1Names = sectionEl.querySelectorAll<HTMLElement>(
        '[data-contact-row="1"] [data-contact-credit-name]'
      );
      if (row1Names.length > 0) {
        tl.fromTo(
          row1Names,
          { yPercent: 116 },
          {
            yPercent: 0,
            duration: 0.82,
            ease: EASE.dramatic,
            stagger: 0.08,
            clearProps: "transform",
          },
          0.56
        );
      }

      const row2Roles = sectionEl.querySelectorAll<HTMLElement>(
        '[data-contact-row="2"] [data-contact-role]'
      );
      if (row2Roles.length > 0) {
        tl.fromTo(
          row2Roles,
          { yPercent: 112, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.65,
            ease: EASE.dramatic,
            stagger: 0.09,
            clearProps: "transform,opacity",
          },
          0.72
        );
      }

      const row2Names = sectionEl.querySelectorAll<HTMLElement>(
        '[data-contact-row="2"] [data-contact-credit-name]'
      );
      if (row2Names.length > 0) {
        tl.fromTo(
          row2Names,
          { yPercent: 116 },
          {
            yPercent: 0,
            duration: 0.82,
            ease: EASE.dramatic,
            stagger: 0.09,
            clearProps: "transform",
          },
          0.74
        );
      }

      const footerItems = sectionEl.querySelectorAll<HTMLElement>(
        "[data-contact-footer-item]"
      );
      if (footerItems.length > 0) {
        tl.fromTo(
          footerItems,
          { y: 14, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.6,
            ease: EASE.out,
            stagger: 0.08,
            clearProps: "transform,opacity",
          },
          0.9
        );
      }

      tl.progress(0).pause();

      ScrollTrigger.create({
        trigger: anchorEl,
        start: "top 34%",
        onEnter: () => tl.play(),
        invalidateOnRefresh: true,
      });

      ScrollTrigger.create({
        trigger: anchorEl,
        start: "top bottom",
        onLeaveBack: () => tl.pause(0),
        invalidateOnRefresh: true,
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const scrollToTarget = (target: string | number) => {
    const lenis = (window as unknown as { lenis?: LenisLike }).lenis;
    if (lenis) {
      lenis.scrollTo(target);
      return;
    }
    if (typeof target === "number") {
      window.scrollTo({ top: target, behavior: "smooth" });
      return;
    }
    document.querySelector(target)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <>
      <div
        ref={anchorRef}
        id="contact"
        className={styles.contactAnchor}
        aria-hidden="true"
      />

      <section
        ref={sectionRef}
        className={styles.contactSection}
        data-theme="dark"
        data-latent-active={latentActive ? "true" : "false"}
        data-offscreen={!latentActive ? "true" : "false"}
        aria-label="Contacto y créditos de cierre"
      >
        <div ref={curtainContentRef} className={styles.curtainContent}>
          {/* Background Cinematic 35mm Film Strip Visual */}
          <div className={styles.filmBackdrop} aria-hidden="true">
            <div ref={filmPlateRef} className={styles.filmPlateInner}>
              <div className={styles.filmBreathWrap}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={content.visual.src}
                  alt={content.visual.alt}
                  className={styles.filmPlateImg}
                  loading="lazy"
                  decoding="async"
                />
              </div>
            </div>
          </div>

          <div className={styles.sectionContainer}>
            {/* A. Center Stage: Project Inquiries, Social Links & Cinematic Credits */}
            <div className={styles.centerStage}>
              <div className={styles.infoGrid}>
                <div className={styles.infoBlock}>
                  <span className={styles.infoLabelMask}>
                    <span className={styles.infoLabel} data-contact-eyebrow>
                      {content.inquiries.label}
                    </span>
                  </span>
                  <span className={styles.birthMask}>
                    <span className={styles.infoDisplay} data-contact-birth>
                      {content.inquiries.display}
                    </span>
                  </span>
                  <a
                    href={`mailto:${content.inquiries.email}`}
                    className={styles.emailPill}
                    data-contact-pill
                  >
                    <span>{content.inquiries.email}</span>
                    <svg
                      viewBox="0 0 24 24"
                      width="14"
                      height="14"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M7 17L17 7" />
                      <path d="M9 7h8v8" />
                    </svg>
                  </a>
                </div>

                <div className={styles.infoBlock}>
                  <span className={styles.infoLabelMask}>
                    <span className={styles.infoLabel} data-contact-eyebrow>
                      {content.social.label}
                    </span>
                  </span>
                  <span className={styles.birthMask}>
                    <span className={styles.infoDisplay} data-contact-birth>
                      {content.social.display}
                    </span>
                  </span>
                  <div className={styles.socialPills}>
                    {content.social.links.map((soc) => {
                      const isExternal = soc.href.startsWith("http");
                      return (
                        <a
                          key={soc.platform}
                          href={soc.href}
                          target={isExternal ? "_blank" : undefined}
                          rel={isExternal ? "noopener noreferrer" : undefined}
                          aria-label={soc.label}
                          data-platform={soc.platform}
                          data-contact-pill
                          className={styles.socialPill}
                        >
                          <SocialIcon platform={soc.platform} />
                          <span className={styles.socialPillLabel}>
                            {soc.label}
                          </span>
                        </a>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className={styles.creditsStage}>
                <div className={styles.creditsEyebrowMask}>
                  <p
                    className={styles.creditsEyebrow}
                    data-contact-credits-eyebrow
                  >
                    {content.credits.eyebrow}
                  </p>
                </div>

                <div className={styles.creditsCluster}>
                  <div className={styles.creditsRow} data-contact-row="1">
                    {content.credits.rowOne.map((credit) => (
                      <div
                        key={credit.roleLines.join("-")}
                        className={styles.creditUnit}
                      >
                        <span className={styles.birthMask}>
                          <span className={styles.creditRole} data-contact-role>
                            {credit.roleLines.map((line) => (
                              <span key={line}>{line}</span>
                            ))}
                          </span>
                        </span>
                        <span className={styles.birthMask}>
                          <span
                            className={styles.creditName}
                            data-contact-credit-name
                          >
                            {credit.name}
                          </span>
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className={styles.creditsRow} data-contact-row="2">
                    {content.credits.rowTwo.map((credit) => (
                      <div
                        key={credit.roleLines.join("-")}
                        className={styles.creditUnit}
                      >
                        <span className={styles.birthMask}>
                          <span className={styles.creditRole} data-contact-role>
                            {credit.roleLines.map((line) => (
                              <span key={line}>{line}</span>
                            ))}
                          </span>
                        </span>
                        <span className={styles.birthMask}>
                          <span
                            className={styles.creditName}
                            data-contact-credit-name
                          >
                            {credit.name}
                          </span>
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* B. Minimal Bottom Footer */}
            <footer className={styles.bottomFooter}>
              <a
                href={content.footer.leftHref}
                className={styles.footerActionBtn}
                data-contact-footer-item
                onClick={(e) => {
                  e.preventDefault();
                  scrollToTarget(content.footer.leftHref);
                }}
              >
                {content.footer.leftLabel}
              </a>

              <span
                className={styles.footerCopyright}
                data-contact-footer-item
              >
                {content.footer.copyright}
              </span>

              <button
                type="button"
                className={styles.footerActionBtn}
                data-contact-footer-item
                onClick={() => scrollToTarget(0)}
              >
                {content.footer.rightLabel}
              </button>
            </footer>
          </div>
          {/* Upper analog film-grain overlay across the entire footer */}
          <div className={styles.noiseOverlay} aria-hidden="true" />
        </div>

        {/* Scrubbed Theater Curtain Depth Veil */}
        <div
          ref={curtainVeilRef}
          className={styles.curtainVeil}
          aria-hidden="true"
        />
      </section>
    </>
  );
}
