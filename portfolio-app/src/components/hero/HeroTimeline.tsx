"use client";

import { TextLiveEditor, useLiveEditor } from "@/components/utils/LiveEditor";
import styles from "./HeroSection.module.css";

interface HeroTimelineProps {
  ticks: string[];
  recLabel: string;
  latentActive: boolean;
}

/**
 * Top timecode header strip aligned over the vertical grid rails plus pulsing REC indicator.
 */
export function HeroTimeline({
  ticks,
  recLabel,
  latentActive,
}: HeroTimelineProps) {
  const { state } = useLiveEditor();

  return (
    <div className={styles.timelineHeaderWrap}>
      <div className={styles.ticksTrack} data-hero-ticks>
        {ticks.map((tick, index) => {
          const isSecondary = index === 1 || index === 3;
          return (
            <span
              key={tick}
              className={[
                styles.tickNode,
                isSecondary ? styles.secondaryTick : "",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              <TextLiveEditor id="timecode">{tick}</TextLiveEditor>
            </span>
          );
        })}
      </div>

      {state.section.showTechMarkers && (
        <div className={styles.recStatus}>
          <span
            className={styles.recDot}
            data-latent-active={latentActive ? "true" : "false"}
            aria-hidden="true"
          />
          <TextLiveEditor id="timecode">{recLabel}</TextLiveEditor>
        </div>
      )}
    </div>
  );
}
