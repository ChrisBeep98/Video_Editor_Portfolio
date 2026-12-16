"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { CONTACT_CONTENT } from "@/components/contact/contact-content";
import { withBasePath } from "@/lib/asset-path";
import { prefersReducedMotion } from "@/lib/motion";
import type { HeroNavItem } from "./hero-content";
import styles from "./HeroSection.module.css";

interface MobileMenuDrawerProps {
  open: boolean;
  onClose: () => void;
  nav?: HeroNavItem[];
  ctaLabel?: string;
  ctaHref?: string;
  returnFocusRef?: React.RefObject<HTMLButtonElement | null>;
}

const MOBILE_NAV_LINKS = [
  { label: "INICIO", href: "#top" },
  { label: "PROYECTOS", href: "#work" },
  { label: "MI PROCESO", href: "#process" },
  { label: "SOBRE MÍ", href: "#about" },
  { label: "CONTACTO", href: "#contact" },
] as const;

const CAPABILITY_TAGS = ["Edición", "Postproducción", "Motion"] as const;

type MobileSocialKey = "instagram" | "whatsapp" | "email";

function MobileSocialIcon({ platform }: { platform: MobileSocialKey }) {
  if (platform === "instagram") {
    return (
      <svg
        viewBox="0 0 24 24"
        width="13.5"
        height="13.5"
        fill="none"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <defs>
          <linearGradient
            id="mobile-menu-ig-grad"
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
          stroke="url(#mobile-menu-ig-grad)"
        />
        <circle cx="12" cy="12" r="4" stroke="url(#mobile-menu-ig-grad)" />
        <circle cx="17.2" cy="6.8" r="1" fill="#F58529" stroke="none" />
      </svg>
    );
  }

  if (platform === "whatsapp") {
    return (
      <svg
        viewBox="0 0 24 24"
        width="14"
        height="14"
        fill="none"
        stroke="#25D366"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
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
    <svg
      viewBox="0 0 24 24"
      width="14"
      height="14"
      fill="none"
      stroke="#38BDF8"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="5.2" width="18" height="13.6" rx="2.4" />
      <polyline points="4 6.5 12 13 20 6.5" />
    </svg>
  );
}

const INSTAGRAM_LINK = CONTACT_CONTENT.social.links.find(
  (item) => item.platform === "instagram"
);
const WHATSAPP_LINK = CONTACT_CONTENT.social.links.find(
  (item) => item.platform === "whatsapp"
);

const SOCIAL_PILLS: readonly {
  platform: MobileSocialKey;
  label: string;
  fullName: string;
  href: string;
  external: boolean;
}[] = [
  {
    platform: "instagram",
    label: "IG",
    fullName: INSTAGRAM_LINK?.label ?? "Instagram",
    href: INSTAGRAM_LINK?.href ?? "https://www.instagram.com/christiansandovalmona/",
    external: true,
  },
  {
    platform: "whatsapp",
    label: "WA",
    fullName: WHATSAPP_LINK?.label ?? "WhatsApp",
    href:
      WHATSAPP_LINK?.href ??
      "https://api.whatsapp.com/send/?phone=573107135820&text&type=phone_number&app_absent=0",
    external: true,
  },
  {
    platform: "email",
    label: "EMAIL",
    fullName: `Enviar correo a ${CONTACT_CONTENT.inquiries.email}`,
    href: `mailto:${CONTACT_CONTENT.inquiries.email}`,
    external: false,
  },
];

const CLOSE_EXIT_MS = 200;

/**
 * Full-viewport 2px-inset rounded liquid-glass mobile navigation card portaled to document.body.
 * Preserves pure translucent backdrop-filter glass with internal specular edge refractions,
 * curved optical caustic filaments, 5 Harmera display links, social pills, and an arched cinema dome.
 */
export function MobileMenuDrawer({
  open,
  onClose,
  returnFocusRef,
}: MobileMenuDrawerProps) {
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const [closing, setClosing] = useState(false);

  const finishClose = useCallback(() => {
    setClosing(false);
    onClose();
    returnFocusRef?.current?.focus();
  }, [onClose, returnFocusRef]);

  const requestAnimatedClose = useCallback(() => {
    if (prefersReducedMotion()) {
      finishClose();
      return;
    }
    if (closing) return;
    setClosing(true);
    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null;
      finishClose();
    }, CLOSE_EXIT_MS);
  }, [closing, finishClose]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!open) return;

    const win = window as unknown as {
      lenis?: {
        stop?: () => void;
        start?: () => void;
        scrollTo?: (target: string | number, opts?: { immediate?: boolean }) => void;
      };
    };
    win.lenis?.stop?.();

    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus({ preventScroll: true });
    }, 30);

    const preventBgScroll = (event: WheelEvent | TouchEvent) => {
      const drawerEl = document.getElementById("mobile-nav-drawer");
      if (!drawerEl) return;
      const innerEl = drawerEl.querySelector<HTMLElement>("[data-drawer-scroll]");
      if (
        innerEl &&
        event.target instanceof Node &&
        innerEl.contains(event.target) &&
        innerEl.scrollHeight > innerEl.clientHeight
      ) {
        return;
      }
      event.preventDefault();
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        requestAnimatedClose();
      }
    };

    const handleResize = () => {
      if (window.innerWidth >= 640) {
        onClose();
      }
    };

    document.addEventListener("wheel", preventBgScroll, { passive: false });
    document.addEventListener("touchmove", preventBgScroll, { passive: false });
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", handleResize, { passive: true });

    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("wheel", preventBgScroll);
      document.removeEventListener("touchmove", preventBgScroll);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", handleResize);
      win.lenis?.start?.();
    };
  }, [open, onClose, requestAnimatedClose]);

  if (!open || typeof document === "undefined") return null;

  const handleAnchorClick = (href: string) => {
    setClosing(false);
    onClose();
    const win = window as unknown as {
      lenis?: {
        start?: () => void;
        scrollTo?: (target: string | number) => void;
      };
    };
    window.requestAnimationFrame(() => {
      win.lenis?.start?.();
      if (href === "#top") {
        if (win.lenis?.scrollTo) {
          win.lenis.scrollTo(0);
        } else {
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
        return;
      }
      if (href.startsWith("#")) {
        if (win.lenis?.scrollTo) {
          win.lenis.scrollTo(href);
        } else {
          document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });
        }
      }
    });
  };

  return createPortal(
    <div
      id="mobile-nav-drawer"
      className={styles.mobileDrawerOverlay}
      data-theme="dark"
      data-closing={closing ? "true" : "false"}
      role="dialog"
      aria-modal="true"
      aria-label="Menú de navegación"
    >
      {/* Subtle internal liquid-glass ambient edge refraction */}
      <div className={styles.mobileDrawerGlassFX} aria-hidden="true">
        <span className={styles.glassBloomTop} />
        <span className={styles.glassBloomLeft} />
        <span className={styles.glassBloomRight} />
        <span className={styles.glassBloomLowerLeft} />
        <span className={styles.glassBloomDomeHalo} />
      </div>

      <div className={styles.mobileDrawerInner} data-drawer-scroll>
          <div className={styles.mobileDrawerTop}>
            <span className={styles.mobileDrawerMenuLabel}>MENÚ</span>

            <button
              ref={closeButtonRef}
              type="button"
              className={styles.mobileDrawerCloseBtn}
              aria-label="Cerrar menú"
              onClick={requestAnimatedClose}
            >
              <svg
                viewBox="0 0 24 24"
                width="22"
                height="22"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <line x1="5" y1="5" x2="19" y2="19" />
                <line x1="19" y1="5" x2="5" y2="19" />
              </svg>
            </button>
          </div>

          <div className={styles.mobileDrawerMain}>
            <nav className={styles.mobileDrawerNav} aria-label="Navegación móvil">
              {MOBILE_NAV_LINKS.map((item, index) => (
                <div key={item.label} className={styles.mobileDrawerNavMask}>
                  <a
                    href={item.href}
                    className={styles.mobileDrawerNavLink}
                    style={{ "--enter-delay": `${55 + index * 38}ms` } as CSSProperties}
                    onClick={(event) => {
                      event.preventDefault();
                      handleAnchorClick(item.href);
                    }}
                  >
                    <span className={styles.mobileDrawerNavWord}>{item.label}</span>
                    <span className={styles.mobileDrawerNavArrow} aria-hidden="true">
                      <svg
                        viewBox="0 0 22 14"
                        width="22"
                        height="14"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.45"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <line x1="1" y1="7" x2="20" y2="7" />
                        <polyline points="14 1.5 20 7 14 12.5" />
                      </svg>
                    </span>
                  </a>
                </div>
              ))}
            </nav>

            <p className={styles.mobileDrawerTagline}>
              {CAPABILITY_TAGS.map((tag, idx) => (
                <span key={tag} className={styles.mobileDrawerTagItem}>
                  {idx > 0 && (
                    <span className={styles.mobileDrawerTagDot} aria-hidden="true">
                      •
                    </span>
                  )}
                  <span>{tag}</span>
                </span>
              ))}
            </p>

            <div className={styles.mobileDrawerPills}>
              {SOCIAL_PILLS.map((pill) => (
                <a
                  key={pill.label}
                  href={pill.href}
                  target={pill.external ? "_blank" : undefined}
                  rel={pill.external ? "noopener noreferrer" : undefined}
                  className={styles.mobileDrawerPill}
                  aria-label={pill.fullName}
                  onClick={(event) => {
                    if (pill.href.startsWith("#")) {
                      event.preventDefault();
                      handleAnchorClick(pill.href);
                    }
                  }}
                >
                  <MobileSocialIcon platform={pill.platform} />
                  <span>{pill.label}</span>
                  <span aria-hidden="true">↗</span>
                </a>
              ))}
            </div>
          </div>

          <div className={styles.mobileDrawerDomeStage}>
            <svg
              className={styles.mobileDrawerArcSvg}
              viewBox="0 0 360 194"
              aria-hidden="true"
            >
              <defs>
                <path
                  id="mobileMenuDomeArc"
                  d="M 15,194 A 165,165 0 0,1 345,194"
                />
              </defs>
              <text className={styles.mobileDrawerArcText}>
                <textPath
                  href="#mobileMenuDomeArc"
                  startOffset="50%"
                  textAnchor="middle"
                >
                  EDITOR DE VIDEO • EDITOR DE VIDEO • EDITOR DE VIDEO
                </textPath>
              </text>
            </svg>

            <div className={styles.mobileDrawerDome}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={withBasePath("/media/mobile-menu-camera.webp")}
                alt="Cámara cinematográfica modular en estudio oscuro"
                className={styles.mobileDrawerDomeImg}
                decoding="async"
              />
              <span className={styles.mobileDrawerDomeLight} aria-hidden="true" />
            </div>
          </div>
        </div>
    </div>,
    document.body
  );
}
