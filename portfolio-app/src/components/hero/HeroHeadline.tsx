"use client";

import { TextLiveEditor, useLiveEditor } from "@/components/utils/LiveEditor";
import styles from "./HeroSection.module.css";

interface HeroHeadlineProps {
  text: string;
}

/**
 * Full-width bottom monumental display title anchored across the 12-column baseline.
 */
export function HeroHeadline({ text }: HeroHeadlineProps) {
  const { state } = useLiveEditor();
  const displayText = state.section.headlineText || text;

  return (
    <TextLiveEditor id="headline" as="h1" className={styles.headlineTitle}>
      <span className={styles.headlineLineTrack}>
        <span className={styles.headlineLineInner}>{displayText}</span>
      </span>
    </TextLiveEditor>
  );
}
