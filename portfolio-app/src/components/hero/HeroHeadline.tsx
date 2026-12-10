import type { CSSProperties } from "react";
import styles from "./HeroSection.module.css";

interface HeroHeadlineProps {
  text: string;
}

/**
 * Full-width bottom monumental display title anchored across the 12-column baseline.
 */
export function HeroHeadline({ text }: HeroHeadlineProps) {
  return (
    <h1 className={styles.headlineTitle}>
      <span className={styles.headlineLineTrack}>
        <span
          className={styles.headlineBlockInner}
          style={{ "--enter-delay": "1100ms" } as CSSProperties}
        >
          {text}
        </span>
      </span>
    </h1>
  );
}
