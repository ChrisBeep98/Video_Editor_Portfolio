import type { CSSProperties } from "react";
import { PortfolioButton } from "@/components/ui/PortfolioButton";
import type { HeroNavItem } from "./hero-content";
import styles from "./HeroSection.module.css";

interface HeroHeaderProps {
  wordmark: string;
  nav: HeroNavItem[];
  ctaLabel: string;
  ctaHref: string;
}

/**
 * Top 12-column editorial header bar with wordmark, indexed nav links, and capsule CTA pill.
 */
export function HeroHeader({
  wordmark,
  nav,
  ctaLabel,
  ctaHref,
}: HeroHeaderProps) {
  return (
    <header className={styles.headerBar}>
      <div className={styles.wordmarkSlot}>
        <a href="#top" className={styles.wordmarkLink}>
          <span className={styles.textBirthTrack}>
            <span
              className={styles.textBirthTilt}
              style={{ "--enter-delay": "1420ms" } as CSSProperties}
            >
              {wordmark}
            </span>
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
    </header>
  );
}
