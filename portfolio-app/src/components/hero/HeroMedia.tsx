"use client";

import Image from "next/image";
import { useLiveEditor } from "@/components/utils/LiveEditor";
import styles from "./HeroSection.module.css";

interface HeroMediaProps {
  src: string;
  alt: string;
  poster?: string;
  type?: "image" | "video";
}

/**
 * Full-bleed edge-to-edge cinematic background media layer prepared for animated GIF or video playback.
 */
export function HeroMedia({
  src,
  alt,
  poster,
  type = "image",
}: HeroMediaProps) {
  const { state } = useLiveEditor();
  const s = state.section;

  const activeSrc = s.mediaSrc || src;
  const activeType = s.mediaSourceType || type;

  const mediaStyle = {
    objectPosition: `${s.mediaObjectX}% ${s.mediaObjectY}%`,
    transform: `scale(${s.mediaScale})`,
    filter: `brightness(${s.mediaBrightness}) contrast(${s.mediaContrast}) saturate(${s.mediaSaturate})`,
  };

  return (
    <div className={styles.mediaBackdrop}>
      {activeType === "video" ? (
        <video
          className={styles.mediaElement}
          style={mediaStyle}
          src={activeSrc}
          poster={poster}
          autoPlay
          loop
          muted
          playsInline
          aria-label={alt}
        />
      ) : (
        <Image
          src={activeSrc}
          alt={alt}
          fill
          priority
          unoptimized
          sizes="100vw"
          className={styles.mediaElement}
          style={mediaStyle}
        />
      )}

      <div className={styles.mediaScrim} aria-hidden="true" />
      <div className={styles.mediaTopVignette} aria-hidden="true" />
      <div className={styles.mediaBottomVignette} aria-hidden="true" />
    </div>
  );
}
