"use client";

import { PortfolioButton } from "@/components/ui/PortfolioButton";
import { TextLiveEditor, useLiveEditor } from "@/components/utils/LiveEditor";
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
  const { state } = useLiveEditor();
  const s = state.section;

  return (
    <header
      className={[
        styles.headerBar,
        s.showHeaderDivider ? styles.headerBarDivider : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div className={styles.wordmarkSlot}>
        <a href="#top" className={styles.wordmarkLink}>
          <TextLiveEditor id="wordmark">
            {s.wordmarkText || wordmark}
          </TextLiveEditor>
        </a>
      </div>

      <nav className={styles.navSlot} aria-label="Main navigation">
        {nav.map((item) => (
          <a key={item.label} href={item.href} className={styles.navLink}>
            <span className={styles.navTextTrack}>
              <span>{item.label}</span>
              <span aria-hidden="true">{item.label}</span>
            </span>
            <span className={styles.navIndex}>{item.index}</span>
          </a>
        ))}
      </nav>

      <div className={styles.rightMetaSlot}>
        <PortfolioButton
          variant={s.ctaVariant}
          size="standard"
          gradient={s.ctaGradient}
          href={ctaHref}
          className={styles.headerCapsuleBtn}
        >
          {s.ctaText || ctaLabel}
        </PortfolioButton>
      </div>
    </header>
  );
}
