import type { CSSProperties, MouseEventHandler, ReactNode } from "react";
import styles from "./PortfolioButton.module.css";

export type PortfolioButtonVariant =
  | "capsule-primary"
  | "capsule-ring"
  | "white-ivory"
  | "white-glass"
  | "secondary-curtain"
  | "editorial-rule";

export type PortfolioButtonSize = "standard" | "hero";

export interface PortfolioButtonProps {
  variant: PortfolioButtonVariant;
  size?: PortfolioButtonSize;
  /** CSS gradient expression or var(--gradient-*) override for capsule variants */
  gradient?: string;
  /** Icon glyph displayed inside indicator/trailing slot */
  arrow?: string;
  /** Numeric/tag prefix shown on secondary-curtain (e.g. "01") */
  indexTag?: string;
  /** Display static focus ring for design-system inspection */
  focusRingPreview?: boolean;
  href?: string;
  target?: string;
  rel?: string;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  onClick?: MouseEventHandler<HTMLElement>;
  className?: string;
  "aria-label"?: string;
  children: ReactNode;
}

const VARIANT_CLASS: Record<PortfolioButtonVariant, string> = {
  "capsule-primary": styles.capsulePrimary,
  "capsule-ring": styles.capsuleRing,
  "white-ivory": styles.whiteIvory,
  "white-glass": styles.whiteGlass,
  "secondary-curtain": styles.secondaryCurtain,
  "editorial-rule": styles.editorialRule,
};

const DEFAULT_ARROW: Partial<Record<PortfolioButtonVariant, string>> = {
  "capsule-primary": "↗",
  "white-ivory": "↗",
  "white-glass": "↓",
  "secondary-curtain": "→",
  "editorial-rule": "↗",
};

/**
 * Reusable tokenized CTA button system backed by Foundations & theme tokens.
 */
export function PortfolioButton({
  variant,
  size = "standard",
  gradient,
  arrow,
  indexTag = "01",
  focusRingPreview = false,
  href,
  target,
  rel,
  type = "button",
  disabled = false,
  onClick,
  className,
  "aria-label": ariaLabel,
  children,
}: PortfolioButtonProps) {
  const glyph = arrow ?? DEFAULT_ARROW[variant];
  const combinedClass = [
    styles.btnBase,
    VARIANT_CLASS[variant],
    size === "hero" ? styles.sizeHero : "",
    focusRingPreview ? styles.focusRingActive : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  const inlineStyle = gradient
    ? ({ "--active-btn-gradient": gradient } as CSSProperties)
    : undefined;

  const content = renderButtonContent(variant, children, glyph, indexTag);

  if (href) {
    return (
      <a
        href={href}
        target={target}
        rel={rel}
        onClick={onClick}
        className={combinedClass}
        style={inlineStyle}
        aria-label={ariaLabel}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={combinedClass}
      style={inlineStyle}
      aria-label={ariaLabel}
    >
      {content}
    </button>
  );
}

function TextRoll({ children }: { children: ReactNode }) {
  return (
    <span className={styles.btnTextRoll}>
      <span>{children}</span>
      <span aria-hidden="true">{children}</span>
    </span>
  );
}

function renderButtonContent(
  variant: PortfolioButtonVariant,
  children: ReactNode,
  glyph: string | undefined,
  indexTag: string
) {
  switch (variant) {
    case "capsule-primary":
      return (
        <>
          <span className={styles.btnSheen} aria-hidden="true" />
          <TextRoll>{children}</TextRoll>
          <span className={styles.btnCapsuleArrow} aria-hidden="true">
            <span>{glyph}</span>
            <span>{glyph}</span>
          </span>
        </>
      );
    case "capsule-ring":
      return (
        <>
          <span className={styles.btnRingCurtain} aria-hidden="true" />
          <TextRoll>{children}</TextRoll>
          <span className={styles.btnRingDot} aria-hidden="true" />
        </>
      );
    case "white-ivory":
      return (
        <>
          <span className={styles.btnWhiteDot} aria-hidden="true">
            <i>{glyph}</i>
          </span>
          <TextRoll>{children}</TextRoll>
        </>
      );
    case "white-glass":
      return (
        <>
          <span className={styles.btnSheen} aria-hidden="true" />
          <TextRoll>{children}</TextRoll>
          <span className={styles.btnPlainArrow} aria-hidden="true">
            {glyph}
          </span>
        </>
      );
    case "secondary-curtain":
      return (
        <>
          <span className={styles.btnCurtainBg} aria-hidden="true" />
          <span className={styles.btnCurtainIndex}>{indexTag}</span>
          <TextRoll>{children}</TextRoll>
          <span className={styles.btnPlainArrow} aria-hidden="true">
            {glyph}
          </span>
        </>
      );
    case "editorial-rule":
      return (
        <>
          <TextRoll>{children}</TextRoll>
          <span className={styles.btnPlainArrow} aria-hidden="true">
            {glyph}
          </span>
          <span className={styles.btnRuleLine} aria-hidden="true" />
        </>
      );
  }
}
