"use client";

import { useRef, useState, type CSSProperties, type RefObject } from "react";
import type { HeroNavItem } from "./hero-content";
import { MobileMenuDrawer } from "./MobileMenuDrawer";
import styles from "./HeroSection.module.css";

interface HeroHeaderProps {
  wordmarkLines: [string, string, string];
  nav: HeroNavItem[];
  ctaLabel: string;
  ctaHref: string;
  wordmarkRef?: RefObject<HTMLAnchorElement | null>;
  secondLineRef?: RefObject<HTMLSpanElement | null>;
  thirdLineRef?: RefObject<HTMLSpanElement | null>;
}

/**
 * Top 12-column persistent borderless header bar with 3-line name ("Christian / Sandoval / Moná")
 * that smoothly scrubs/contracts down to single-line "Christian" on scroll, plus mobile split menu.
 */
export function HeroHeader({
  wordmarkLines,
  nav,
  ctaLabel,
  ctaHref,
  wordmarkRef,
  secondLineRef,
  thirdLineRef,
}: HeroHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  return (
    <header className={styles.headerShell}>
      <div
        className={styles.headerBar}
        data-menu-open={menuOpen ? "true" : "false"}
      >
        <div className={styles.wordmarkSlot}>
          <a
            ref={wordmarkRef}
            href="#top"
            className={styles.wordmarkLink}
            aria-label={wordmarkLines.join(" ")}
            onClick={() => setMenuOpen(false)}
          >
            <span className={styles.wordmarkStack}>
              {wordmarkLines.map((line, index) => {
                const lineRef =
                  index === 1
                    ? secondLineRef
                    : index === 2
                      ? thirdLineRef
                      : undefined;

                return (
                  <span
                    key={line}
                    ref={lineRef}
                    className={styles.wordmarkLineCollapse}
                  >
                    <span className={styles.wordmarkLineMask}>
                      <span
                        className={styles.wordmarkLineInner}
                        style={
                          {
                            "--enter-delay": `${1420 + index * 70}ms`,
                          } as CSSProperties
                        }
                      >
                        {line}
                      </span>
                    </span>
                  </span>
                );
              })}
            </span>
          </a>
        </div>

        <nav className={styles.navSlot} aria-label="Navegación principal">
          {nav.map((item, index) => (
            <span key={item.label} className={styles.navItemMask}>
              <a
                href={item.href}
                className={styles.navLink}
                style={
                  {
                    "--enter-delay": `${1520 + index * 95}ms`,
                  } as CSSProperties
                }
              >
                <span className={styles.navTextTrack}>
                  <span>{item.label}</span>
                  <span aria-hidden="true">{item.label}</span>
                </span>
                <span className={styles.navIndex}>{item.index}</span>
              </a>
            </span>
          ))}
        </nav>

        <div className={styles.rightMetaSlot}>
          <div
            className={styles.ctaMotionSlot}
            style={{ "--enter-delay": "1900ms" } as CSSProperties}
          >
            <a href={ctaHref} className={styles.headerCtaBtn}>
              <span className={styles.headerCtaCurtain} aria-hidden="true" />
              <span className={styles.headerCtaTextTrack}>
                <span>{ctaLabel}</span>
                <span aria-hidden="true">{ctaLabel}</span>
              </span>
              <span className={styles.headerCtaArrow} aria-hidden="true">
                <span>↗</span>
                <span>↗</span>
              </span>
            </a>
          </div>
        </div>

        <div className={styles.mobileTriggerSlot}>
          <button
            ref={triggerRef}
            type="button"
            className={styles.mobileMenuButton}
            aria-label="Abrir menú"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            onClick={() => setMenuOpen(true)}
          >
            <svg
              viewBox="0 0 24 24"
              width="22"
              height="22"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.67"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <line x1="3" y1="5" x2="21" y2="5" />
              <line x1="6" y1="12" x2="21" y2="12" />
              <line x1="8" y1="19" x2="21" y2="19" />
            </svg>
          </button>
        </div>
      </div>

      <MobileMenuDrawer
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        nav={nav}
        ctaLabel={ctaLabel}
        ctaHref={ctaHref}
        returnFocusRef={triggerRef}
      />
    </header>
  );
}
