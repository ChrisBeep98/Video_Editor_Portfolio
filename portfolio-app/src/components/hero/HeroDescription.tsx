"use client";

import { useMemo, useState, type CSSProperties } from "react";
import Image from "next/image";
import type { HeroCopySegment } from "./hero-content";
import styles from "./HeroSection.module.css";

interface HeroDescriptionProps {
  introTitle: string;
  introSubtitle: string;
  introThumbSrc: string;
  mediaSrc: string;
  mediaType: "image" | "video";
  segments: HeroCopySegment[];
  latentActive: boolean;
}

interface CopyToken {
  key: string;
  text: string;
  isSpace: boolean;
  highlight?: boolean;
  wordIndex: number;
}

/**
 * Middle-right tall vertical intro reel card (animated GIF) + highlighted editorial copy.
 */
export function HeroDescription({
  introTitle,
  introSubtitle,
  introThumbSrc,
  mediaSrc,
  mediaType,
  segments,
  latentActive,
}: HeroDescriptionProps) {
  const [reelOpen, setReelOpen] = useState(false);

  const copyTokens = useMemo<CopyToken[]>(() => {
    let wordCounter = 0;
    return segments.flatMap((segment, segIndex) =>
      segment.text
        .split(/(\s+)/)
        .filter(Boolean)
        .map((token, tokIndex) => {
          const isSpace = /^\s+$/.test(token);
          const wordIndex = isSpace ? -1 : wordCounter++;
          return {
            key: `${segIndex}-${tokIndex}`,
            text: token,
            isSpace,
            highlight: segment.highlight,
            wordIndex,
          };
        })
    );
  }, [segments]);

  return (
    <div className={styles.supportBlock}>
      <div
        className={styles.introCardRise}
        style={{ "--enter-delay": "1980ms" } as CSSProperties}
      >
        <div
          className={styles.introCardFloat}
          data-latent-active={latentActive ? "true" : "false"}
        >
          <div className={styles.introCard}>
            <div
              className={styles.introThumbWrap}
              style={{ "--enter-delay": "2240ms" } as CSSProperties}
            >
              <Image
                src={introThumbSrc}
                alt="Christian Sandoval reel preview"
                fill
                unoptimized
                sizes="220px"
                className={styles.introThumb}
                style={{ "--enter-delay": "2240ms" } as CSSProperties}
              />
            </div>
            <div className={styles.introCardFooter}>
              <div className={styles.introCardText}>
                <span className={styles.introLineMask}>
                  <span
                    className={`${styles.introCardTitle} ${styles.introLineInner}`}
                    style={{ "--enter-delay": "2460ms" } as CSSProperties}
                  >
                    {introTitle}
                  </span>
                </span>
                <span className={styles.introLineMask}>
                  <span
                    className={`${styles.introCardSub} ${styles.introLineInner}`}
                    style={{ "--enter-delay": "2580ms" } as CSSProperties}
                  >
                    {introSubtitle}
                  </span>
                </span>
              </div>
              <span
                className={styles.playCircleSlot}
                style={{ "--enter-delay": "2700ms" } as CSSProperties}
              >
                <button
                  type="button"
                  className={styles.playCircle}
                  onClick={() => setReelOpen(true)}
                  aria-label="Reproducir reel de presentación"
                >
                  ▶
                </button>
              </span>
            </div>
          </div>
        </div>
      </div>

      <p className={styles.supportCopy}>
        {copyTokens.map((tok) =>
          tok.isSpace ? (
            <span key={tok.key}>{tok.text}</span>
          ) : (
            <span key={tok.key} className={styles.copyWordMask}>
              <span
                className={[
                  styles.copyWordInner,
                  tok.highlight ? styles.copyHighlight : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                style={
                  {
                    "--enter-delay": `${2280 + tok.wordIndex * 42}ms`,
                  } as CSSProperties
                }
              >
                {tok.text}
              </span>
            </span>
          )
        )}
      </p>

      {reelOpen && (
        <div
          className={styles.reelModalBackdrop}
          role="dialog"
          aria-modal="true"
          aria-label="Vista previa del reel"
          onClick={() => setReelOpen(false)}
        >
          <div
            className={styles.reelModalDialog}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className={styles.reelModalClose}
              onClick={() => setReelOpen(false)}
            >
              CERRAR ✕
            </button>
            {mediaType === "video" ? (
              <video
                src={mediaSrc}
                controls
                autoPlay
                loop
                playsInline
                className={styles.reelModalVideo}
              />
            ) : (
              <Image
                src={introThumbSrc}
                alt="Reel animado de presentación"
                fill
                unoptimized
                sizes="(max-width: 920px) 100vw, 920px"
                className={styles.reelModalMedia}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
