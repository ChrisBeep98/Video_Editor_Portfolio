"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  DUR,
  EASE,
  SCRUB,
  TRIGGER,
  prefersReducedMotion,
} from "@/lib/motion";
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

const STARBURST_RAYS = Array.from({ length: 16 }, (_, i) => i * 22.5);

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
  const filmPlateRef = useRef<HTMLDivElement | null>(null);
  const creditsBlockRef = useRef<HTMLDivElement | null>(null);

  const [latentActive, setLatentActive] = useState(false);
  const [legalTopic, setLegalTopic] = useState<"privacy" | "terms" | null>(
    null
  );

  // Coordinate fixed HeroHeader retraction and viewport-paused starburst life
  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl) return;

    const syncHeaderCollision = () => {
      const rect = sectionEl.getBoundingClientRect();
      const inContact =
        rect.top <= window.innerHeight * 0.22 && rect.bottom > 120;
      document.documentElement.dataset.inContact = inContact ? "true" : "false";
    };

    syncHeaderCollision();
    window.addEventListener("scroll", syncHeaderCollision, { passive: true });
    window.addEventListener("resize", syncHeaderCollision, { passive: true });

    let io: IntersectionObserver | undefined;
    if ("IntersectionObserver" in window) {
      io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            setLatentActive(entry.isIntersecting);
          }
        },
        { threshold: 0.05 }
      );
      io.observe(sectionEl);
    }

    return () => {
      window.removeEventListener("scroll", syncHeaderCollision);
      window.removeEventListener("resize", syncHeaderCollision);
      document.documentElement.dataset.inContact = "false";
      io?.disconnect();
    };
  }, []);

  // Close legal notice on Escape
  useEffect(() => {
    if (!legalTopic) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLegalTopic(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [legalTopic]);

  // GSAP Film Plate entrance/parallax and Masked Text-Birth reveals
  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl || prefersReducedMotion()) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      if (filmPlateRef.current) {
        gsap.fromTo(
          filmPlateRef.current,
          { opacity: 0, scale: 1.04 },
          {
            opacity: 1,
            scale: 1,
            duration: DUR.slow,
            ease: EASE.dramatic,
            clearProps: "scale",
            scrollTrigger: {
              trigger: sectionEl,
              start: TRIGGER.standard,
              once: true,
            },
          }
        );

        gsap.fromTo(
          filmPlateRef.current,
          { yPercent: -2 },
          {
            yPercent: 4,
            ease: "none",
            scrollTrigger: {
              trigger: sectionEl,
              start: "top bottom",
              end: "bottom bottom",
              scrub: SCRUB.smooth,
            },
          }
        );
      }

      const birthTargets = sectionEl.querySelectorAll<HTMLElement>(
        "[data-contact-birth]"
      );
      if (birthTargets.length > 0) {
        gsap.fromTo(
          birthTargets,
          { yPercent: 112 },
          {
            yPercent: 0,
            duration: DUR.base,
            ease: EASE.dramatic,
            stagger: 0.05,
            clearProps: "transform",
            scrollTrigger: {
              trigger: sectionEl,
              start: TRIGGER.standard,
              once: true,
            },
          }
        );
      }

      if (creditsBlockRef.current) {
        gsap.fromTo(
          creditsBlockRef.current,
          { yPercent: 4 },
          {
            yPercent: -2,
            ease: "none",
            scrollTrigger: {
              trigger: sectionEl,
              start: "top bottom",
              end: "bottom bottom",
              scrub: SCRUB.smooth,
            },
          }
        );
      }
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
    <section
      id="contact"
      ref={sectionRef}
      className={styles.contactSection}
      data-theme="dark"
      aria-label="Contacto y créditos de cierre"
    >
      {/* Background Cinematic 35mm Film Strip Visual */}
      <div className={styles.filmBackdrop} aria-hidden="true">
        <div ref={filmPlateRef} className={styles.filmPlateInner}>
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

      <div className={styles.sectionContainer}>
        {/* A. Minimal Header */}
        <header className={styles.topHeader}>
          <a
            href="#top"
            className={styles.starburstLink}
            aria-label="Volver al inicio"
            onClick={(e) => {
              e.preventDefault();
              scrollToTarget(0);
            }}
          >
            <svg
              viewBox="0 0 64 64"
              width="38"
              height="38"
              className={styles.starburstSvg}
              data-latent-active={latentActive ? "true" : "false"}
              aria-hidden="true"
            >
              {STARBURST_RAYS.map((deg) => (
                <polygon
                  key={deg}
                  points="32,3 33.4,28.5 32,31 30.6,28.5"
                  fill="currentColor"
                  transform={`rotate(${deg} 32 32)`}
                />
              ))}
            </svg>
          </a>

          <nav className={styles.headerNav} aria-label="Secciones del portafolio">
            {content.headerNav.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className={styles.headerNavLink}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToTarget(item.href);
                }}
              >
                {item.label}
              </a>
            ))}
          </nav>
        </header>

        {/* B. Center Stage: Project Inquiries, Social Links & Cinematic Credits */}
        <div className={styles.centerStage}>
          <div className={styles.infoGrid}>
            <div className={styles.infoBlock}>
              <span className={styles.infoLabel}>{content.inquiries.label}</span>
              <span className={styles.birthMask}>
                <span className={styles.infoDisplay} data-contact-birth>
                  {content.inquiries.display}
                </span>
              </span>
              <a
                href={`mailto:${content.inquiries.email}`}
                className={styles.infoEmail}
              >
                {content.inquiries.email}
              </a>
            </div>

            <div className={styles.infoBlock}>
              <span className={styles.infoLabel}>{content.social.label}</span>
              <span className={styles.birthMask}>
                <span className={styles.infoDisplay} data-contact-birth>
                  {content.social.display}
                </span>
              </span>
              <div className={styles.socialCircles}>
                {content.social.links.map((soc) => (
                  <a
                    key={soc.platform}
                    href={soc.href}
                    aria-label={soc.label}
                    data-platform={soc.platform}
                    className={styles.socialCircle}
                  >
                    <SocialIcon platform={soc.platform} />
                  </a>
                ))}
              </div>
            </div>
          </div>

          <div ref={creditsBlockRef} className={styles.creditsStage}>
            <p className={styles.creditsEyebrow}>{content.credits.eyebrow}</p>

            <div className={styles.creditsRow}>
              {content.credits.rowOne.map((credit) => (
                <div
                  key={credit.roleLines.join("-")}
                  className={styles.creditUnit}
                >
                  <span className={styles.creditRole}>
                    {credit.roleLines.map((line) => (
                      <span key={line}>{line}</span>
                    ))}
                  </span>
                  <span className={styles.birthMask}>
                    <span className={styles.creditName} data-contact-birth>
                      {credit.name}
                    </span>
                  </span>
                </div>
              ))}
            </div>

            <div className={styles.creditsRow}>
              {content.credits.rowTwo.map((credit) => (
                <div
                  key={credit.roleLines.join("-")}
                  className={styles.creditUnit}
                >
                  <span className={styles.creditRole}>
                    {credit.roleLines.map((line) => (
                      <span key={line}>{line}</span>
                    ))}
                  </span>
                  <span className={styles.birthMask}>
                    <span className={styles.creditName} data-contact-birth>
                      {credit.name}
                    </span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* C. Minimal Bottom Footer */}
        <footer className={styles.bottomFooter}>
          <button
            type="button"
            className={styles.footerLegalBtn}
            onClick={() =>
              setLegalTopic((cur) => (cur === "privacy" ? null : "privacy"))
            }
          >
            {content.footer.leftLabel}
          </button>

          <span className={styles.footerCopyright}>
            {content.footer.copyright}
          </span>

          <button
            type="button"
            className={styles.footerLegalBtn}
            onClick={() =>
              setLegalTopic((cur) => (cur === "terms" ? null : "terms"))
            }
          >
            {content.footer.rightLabel}
          </button>
        </footer>

        {legalTopic && (
          <div
            className={styles.legalNoticeBar}
            role="region"
            aria-label="Aviso legal"
          >
            <span>
              {legalTopic === "privacy"
                ? "PRIVACIDAD — Las consultas enviadas por correo se utilizan únicamente para responder a tu solicitud de proyecto."
                : "TÉRMINOS — Los reels, fragmentos y ediciones mostradas pertenecen a sus respectivos clientes y a Christian Sandoval."}
            </span>
            <button
              type="button"
              className={styles.legalCloseBtn}
              onClick={() => setLegalTopic(null)}
            >
              CERRAR ✕
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
