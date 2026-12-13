"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { PortfolioButton } from "@/components/ui/PortfolioButton";
import { prefersReducedMotion } from "@/lib/motion";
import type { HeroNavItem } from "./hero-content";
import styles from "./HeroSection.module.css";

interface MobileMenuDrawerProps {
  open: boolean;
  onClose: () => void;
  nav: HeroNavItem[];
  ctaLabel: string;
  ctaHref: string;
  returnFocusRef?: React.RefObject<HTMLButtonElement | null>;
}

const SOCIAL_PILLS = [
  { label: "IG", fullName: "Instagram" },
  { label: "YT", fullName: "YouTube" },
  { label: "LI", fullName: "LinkedIn" },
] as const;

const CLOSE_EXIT_MS = 200;

/**
 * Full-screen smoked dark frosted-glass mobile navigation overlay portaled to document.body.
 * Uses fast Awwwards text-birth & curtain choreography, aligned close trigger coordinates,
 * symmetrical row dividers, single-row bottom CTAs, and a 2-line indented signature.
 */
export function MobileMenuDrawer({
  open,
  onClose,
  nav,
  ctaLabel,
  ctaHref,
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

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const win = window as unknown as {
      lenis?: {
        stop?: () => void;
        start?: () => void;
        scrollTo?: (target: string | number, opts?: { immediate?: boolean }) => void;
      };
    };
    win.lenis?.stop?.();

    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 30);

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

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", handleResize, { passive: true });

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", handleResize);
      document.body.style.overflow = prevOverflow;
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
      if (href.startsWith("#") && win.lenis?.scrollTo) {
        win.lenis.scrollTo(href);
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
      <div className={styles.mobileDrawerInner}>
        <div className={styles.mobileDrawerTop}>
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
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <line x1="5" y1="5" x2="19" y2="19" />
              <line x1="19" y1="5" x2="5" y2="19" />
            </svg>
          </button>
        </div>

        <nav className={styles.mobileDrawerNav} aria-label="Navegación móvil">
          {nav.map((item, index) => (
            <div
              key={item.label}
              className={styles.mobileDrawerNavMask}
              style={{ "--enter-delay": `${50 + index * 40}ms` } as CSSProperties}
            >
              <a
                href={item.href}
                className={styles.mobileDrawerNavLink}
                style={{ "--enter-delay": `${70 + index * 42}ms` } as CSSProperties}
                onClick={() => handleAnchorClick(item.href)}
              >
                <span className={styles.mobileDrawerNavWord}>{item.label}</span>
                <span className={styles.mobileDrawerNavIndex}>({item.index})</span>
              </a>
            </div>
          ))}
        </nav>

        <div className={styles.mobileDrawerBottom}>
          <div className={styles.mobileDrawerActionsRow}>
            <div className={styles.mobileDrawerPills}>
              {SOCIAL_PILLS.map((pill) => (
                <a
                  key={pill.label}
                  href={ctaHref}
                  className={styles.mobileDrawerPill}
                  aria-label={pill.fullName}
                  onClick={() => handleAnchorClick(ctaHref)}
                >
                  <span>{pill.label}</span>
                  <span aria-hidden="true">↗</span>
                </a>
              ))}
            </div>

            <PortfolioButton
              variant="capsule-primary"
              size="standard"
              gradient="var(--gradient-mask-capsule)"
              href={ctaHref}
              className={styles.mobileDrawerCapsuleBtn}
              onClick={() => handleAnchorClick(ctaHref)}
            >
              {ctaLabel}
            </PortfolioButton>
          </div>

          <div className={styles.mobileDrawerNote}>
            <span className={styles.mobileDrawerNoteIcon} aria-hidden="true">
              <svg
                viewBox="0 0 16 16"
                width="14"
                height="14"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M3 3v6.5h9.5" />
                <path d="M9.5 6.5 12.5 9.5 9.5 12.5" />
              </svg>
            </span>
            <p className={styles.mobileDrawerNoteText}>
              <span className={styles.mobileDrawerNoteStrong}>Christian Sandoval</span> —
              <br />
              Editor y UI Designer
            </p>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
