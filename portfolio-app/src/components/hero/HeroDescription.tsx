"use client";

import { useState } from "react";
import Image from "next/image";
import {
  CardLiveEditor,
  TextLiveEditor,
  useLiveEditor,
} from "@/components/utils/LiveEditor";
import type { HeroCopySegment } from "./hero-content";
import styles from "./HeroSection.module.css";

interface HeroDescriptionProps {
  introTitle: string;
  introSubtitle: string;
  introThumbSrc: string;
  mediaSrc: string;
  mediaType: "image" | "video";
  segments: HeroCopySegment[];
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
}: HeroDescriptionProps) {
  const { state } = useLiveEditor();
  const [reelOpen, setReelOpen] = useState(false);
  const activeThumbSrc = state.section.introThumbSrc || introThumbSrc;

  return (
    <div className={styles.supportBlock}>
      {state.section.showIntroCard && (
        <CardLiveEditor id="introCard" className={styles.introCard}>
          <div className={styles.introThumbWrap}>
            <Image
              src={activeThumbSrc}
              alt="Christian Sandoval reel preview"
              fill
              unoptimized
              sizes="220px"
              className={styles.introThumb}
            />
          </div>
          <div className={styles.introCardFooter}>
            <div className={styles.introCardText}>
              <span className={styles.introCardTitle}>{introTitle}</span>
              <span className={styles.introCardSub}>{introSubtitle}</span>
            </div>
            <button
              type="button"
              className={styles.playCircle}
              onClick={() => setReelOpen(true)}
              aria-label="Reproducir reel de presentación"
            >
              ▶
            </button>
          </div>
        </CardLiveEditor>
      )}

      <TextLiveEditor
        id="descriptionBody"
        as="p"
        className={styles.supportCopy}
      >
        {segments.map((segment, index) => (
          <span
            key={index}
            className={segment.highlight ? styles.copyHighlight : undefined}
          >
            {segment.text}
          </span>
        ))}
      </TextLiveEditor>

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
            {(state.section.mediaSourceType || mediaType) === "video" ? (
              <video
                src={state.section.mediaSrc || mediaSrc}
                controls
                autoPlay
                loop
                playsInline
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            ) : (
              <Image
                src={activeThumbSrc}
                alt="Reel animado de presentación"
                fill
                unoptimized
                sizes="(max-width: 920px) 100vw, 920px"
                style={{ objectFit: "cover" }}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
