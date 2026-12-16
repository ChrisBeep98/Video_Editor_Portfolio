"use client";

import styles from "./WorkSection.module.css";

export interface WorkVideoSkeletonProps {
  visible: boolean;
  posterSrc?: string;
  tint?: string;
  progress?: number;
}

/**
 * Blurred optical cinema skeleton overlay for buffering / loading reels.
 * Uses a defocused poster plate, liquid-glass frosted surface with subtle grain,
 * an anamorphic diagonal light sweep, and a 2px bottom-edge optical buffer hairline.
 */
export function WorkVideoSkeleton({
  visible,
  posterSrc,
  tint,
  progress = 0,
}: WorkVideoSkeletonProps) {
  const clampedProgress = Math.min(1, Math.max(0, progress));

  return (
    <div
      className={styles.videoSkeletonOverlay}
      data-visible={visible ? "true" : "false"}
      role="status"
      aria-label="Cargando video"
      aria-hidden={!visible}
    >
      <div
        className={styles.videoSkeletonPlate}
        style={tint ? { backgroundColor: tint } : undefined}
        aria-hidden="true"
      >
        {posterSrc && (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={posterSrc}
            alt=""
            className={styles.videoSkeletonPoster}
            decoding="async"
          />
        )}
      </div>

      <div className={styles.videoSkeletonGlass} aria-hidden="true" />
      <div className={styles.videoSkeletonShimmer} aria-hidden="true" />

      <div className={styles.videoSkeletonEdgeTrack} aria-hidden="true">
        {clampedProgress > 0.02 && (
          <span
            className={styles.videoSkeletonEdgeFill}
            style={{ transform: `scaleX(${clampedProgress.toFixed(3)})` }}
          />
        )}
        <span className={styles.videoSkeletonEdgeGlide} />
      </div>
    </div>
  );
}
