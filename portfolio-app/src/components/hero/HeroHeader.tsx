import type { CSSProperties, RefObject } from "react";
import { PortfolioButton } from "@/components/ui/PortfolioButton";
import type { HeroNavItem } from "./hero-content";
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
 * that smoothly scrubs/contracts down to single-line "Christian" on scroll.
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
  return (
    <header className={styles.headerShell}>
      <div className={styles.headerBar}>
        <div className={styles.wordmarkSlot}>
          <a
            ref={wordmarkRef}
            href="#top"
            className={styles.wordmarkLink}
            aria-label={wordmarkLines.join(" ")}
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
            <PortfolioButton
              variant="capsule-primary"
              size="standard"
              gradient="var(--gradient-mask-capsule)"
              href={ctaHref}
              className={styles.headerCapsuleBtn}
            >
              {ctaLabel}
            </PortfolioButton>
          </div>
        </div>
      </div>
    </header>
  );
}
