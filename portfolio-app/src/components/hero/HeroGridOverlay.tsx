import type { CSSProperties } from "react";
import styles from "./HeroSection.module.css";

const RAILS = [1, 2, 3, 4];

/**
 * Technical 5-rail timeline grid overlay aligned cleanly beneath top timecodes.
 */
export function HeroGridOverlay() {
  return (
    <div className={styles.gridOverlay} aria-hidden="true">
      <div className={styles.railsTrackLayer}>
        {RAILS.map((rail, index) => {
          const isLast = rail === 4;
          const isSecondary = rail === 2 || rail === 3;
          const railDelay = 520 + index * 140;
          const endRailDelay = 520 + 4 * 140;

          return (
            <div
              key={rail}
              className={[
                styles.railCell,
                isSecondary ? styles.secondaryRail : "",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              <span className={styles.railLineTrack}>
                <span
                  className={styles.railLine}
                  style={{ "--enter-delay": `${railDelay}ms` } as CSSProperties}
                />
                <span
                  className={styles.railLaser}
                  style={{ "--enter-delay": `${railDelay}ms` } as CSSProperties}
                />
              </span>

              {isLast && (
                <span className={styles.railLineTrackEnd}>
                  <span
                    className={styles.railLine}
                    style={
                      { "--enter-delay": `${endRailDelay}ms` } as CSSProperties
                    }
                  />
                  <span
                    className={styles.railLaser}
                    style={
                      { "--enter-delay": `${endRailDelay}ms` } as CSSProperties
                    }
                  />
                </span>
              )}

              {(rail === 1 || rail === 2 || rail === 4) && (
                <span
                  className={styles.railPlusA}
                  style={
                    {
                      "--enter-delay": `${railDelay + 280}ms`,
                    } as CSSProperties
                  }
                >
                  +
                </span>
              )}
              {(rail === 2 || rail === 3 || rail === 4) && (
                <span
                  className={styles.railPlusB}
                  style={
                    {
                      "--enter-delay": `${railDelay + 640}ms`,
                    } as CSSProperties
                  }
                >
                  +
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
