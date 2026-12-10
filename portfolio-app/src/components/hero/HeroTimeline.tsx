import type { CSSProperties } from "react";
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
              <span className={styles.textBirthTrack}>
                <span
                  className={styles.textBirthClean}
                  style={
                    {
                      "--enter-delay": `${740 + index * 85}ms`,
                    } as CSSProperties
                  }
                >
                  {tick}
                </span>
              </span>
            </span>
          );
        })}
      </div>

      <div className={styles.recStatusMask}>
        <div
          className={styles.recStatus}
          style={{ "--enter-delay": "1140ms" } as CSSProperties}
        >
          <span
            className={styles.recDot}
            data-latent-active={latentActive ? "true" : "false"}
            aria-hidden="true"
          />
          <span>{recLabel}</span>
        </div>
      </div>
    </div>
  );
}
