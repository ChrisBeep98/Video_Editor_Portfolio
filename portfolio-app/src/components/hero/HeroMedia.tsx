import Image from "next/image";
import styles from "./HeroSection.module.css";

interface HeroMediaProps {
  src: string;
  alt: string;
  poster?: string;
  type?: "image" | "video";
  latentActive?: boolean;
}

/**
 * Full-bleed edge-to-edge cinematic background media layer prepared for still, GIF, or video playback.
 */
export function HeroMedia({
  src,
  alt,
  poster,
  type = "image",
  latentActive = true,
}: HeroMediaProps) {
  return (
    <div className={styles.mediaBackdrop}>
      <div
        className={styles.mediaFrame}
        data-latent-active={latentActive ? "true" : "false"}
      >
        {type === "video" ? (
          <video
            className={styles.mediaElement}
            src={src}
            poster={poster}
            autoPlay
            loop
            muted
            playsInline
            aria-label={alt}
          />
        ) : (
          <Image
            src={src}
            alt={alt}
            fill
            priority
            unoptimized
            sizes="100vw"
            className={styles.mediaElement}
          />
        )}
      </div>

      <div className={styles.mediaShutterVeil} aria-hidden="true" />
      <div className={styles.mediaScrim} aria-hidden="true" />
      <div className={styles.mediaTopVignette} aria-hidden="true" />
      <div className={styles.mediaBottomVignette} aria-hidden="true" />
    </div>
  );
}
