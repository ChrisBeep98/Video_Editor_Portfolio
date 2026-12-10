"use client";

import { useLiveEditor } from "@/components/utils/LiveEditor";
import styles from "./HeroSection.module.css";

const RAILS = [1, 2, 3, 4];
const COLS = Array.from({ length: 12 }, (_, index) => index + 1);

/**
 * Technical structural grid overlay synced with HeroSection margins.
 * Defaults to the 5 vertical timeline rails from the reference image, with 12-column debug view.
 */
export function HeroGridOverlay() {
  const { state, showDebugGrid } = useLiveEditor();
  const { gridOverlayMode, showTechMarkers } = state.section;

  if (gridOverlayMode === "none" && !showDebugGrid) {
    return null;
  }

  return (
    <div className={styles.gridOverlay} aria-hidden="true">
      {(gridOverlayMode === "rails-5" && !showDebugGrid) && (
        <div className={styles.railsTrackLayer}>
          {RAILS.map((rail) => {
            const isLast = rail === 4;
            const isSecondary = rail === 2 || rail === 3;
            return (
              <div
                key={rail}
                className={[
                  styles.railCell,
                  isLast ? styles.railCellLast : "",
                  isSecondary ? styles.secondaryRail : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                {showTechMarkers && (
                  <>
                    {(rail === 1 || rail === 2 || rail === 4) && (
                      <span className={styles.railPlusA}>+</span>
                    )}
                    {(rail === 2 || rail === 3 || rail === 4) && (
                      <span className={styles.railPlusB}>+</span>
                    )}
                  </>
                )}
              </div>
            );
          })}
        </div>
      )}

      {(gridOverlayMode === "cols-12" || showDebugGrid) && (
        <div className={styles.debugColsLayer}>
          {COLS.map((col) => (
            <div
              key={col}
              className={[
                styles.gridColumn,
                col === 12 ? styles.gridColumnLast : "",
                showDebugGrid ? styles.gridColumnDebug : "",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              {showDebugGrid && (
                <span className={styles.colIndexTag}>
                  {String(col).padStart(2, "0")}
                </span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
