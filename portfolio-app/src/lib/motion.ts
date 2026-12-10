import foundations from "../../../Graph-Design-Framework/design-system/Foundations.tokens.json";

const toSeconds = (msValue: string): number => Number.parseFloat(msValue) / 1000;

const toBezierTuple = (
  points: readonly number[]
): readonly [number, number, number, number] => [
  points[0] ?? 0,
  points[1] ?? 0,
  points[2] ?? 1,
  points[3] ?? 1,
];

const toCubicBezier = (points: readonly number[]): string =>
  `cubic-bezier(${points.join(", ")})`;

const motionTokens = foundations.motion;

/**
 * Duration scale derived from Foundations.tokens.json (in seconds for GSAP / Motion)
 * plus editorial constants from MOTION-BIBLE.md.
 */
export const DUR = {
  reduced: toSeconds(motionTokens.duration.reduced.$value),
  micro: toSeconds(motionTokens.duration.micro.$value),
  microOut: 0.3,
  fast: toSeconds(motionTokens.duration.fast.$value),
  base: toSeconds(motionTokens.duration.base.$value),
  slow: toSeconds(motionTokens.duration.slow.$value),
  birth: 1.4,
  cinematic: toSeconds(motionTokens.duration.cinematic.$value),
  count: 2.5,
  breath: 4,
  ambient: 9,
} as const;

/**
 * Easing tokens aligned with Foundations.tokens.json (cubic-bezier tuples & GSAP strings).
 */
export const EASE_BEZIER = {
  ui: toBezierTuple(motionTokens.easing.ui.$value),
  standard: toBezierTuple(motionTokens.easing.standard.$value),
  inOut: toBezierTuple(motionTokens.easing["in-out"].$value),
  snap: toBezierTuple(motionTokens.easing.snap.$value),
} as const;

export const EASE_CSS = {
  ui: toCubicBezier(EASE_BEZIER.ui),
  standard: toCubicBezier(EASE_BEZIER.standard),
  inOut: toCubicBezier(EASE_BEZIER.inOut),
  snap: toCubicBezier(EASE_BEZIER.snap),
} as const;

/**
 * GSAP ease names & signature CustomEase path matching MOTION-BIBLE.md.
 */
export const EASE_SIGNATURE_PATH = "M0,0 C0.22,1 0.36,1 1,1";

export const EASE = {
  out: "power3.out",
  dramatic: "power4.out",
  signature: "power3.out",
  ui: "power3.out",
  standard: "power3.out",
  inOut: "power3.inOut",
  snap: "power2.out",
  breath: "sine.inOut",
  linear: "none",
  none: "none",
} as const;

export const STAGGER = {
  tight: toSeconds(motionTokens.stagger.tight.$value),
  base: toSeconds(motionTokens.stagger.base.$value),
  wave: toSeconds(motionTokens.stagger.wave.$value),
  beat: 0.22,
} as const;

export const SCRUB = {
  crisp: motionTokens.scroll["scrub-crisp"].$value,
  smooth: motionTokens.scroll["scrub-smooth"].$value,
  heavy: motionTokens.scroll["scrub-heavy"].$value,
} as const;

export const TRIGGER = {
  standard: motionTokens.scroll["trigger-standard"].$value,
  early: "top 90%",
  mid: "top 65%",
} as const;

export const REVEAL = {
  sm: 24,
  md: 40,
  lg: 60,
  xl: 140,
  xxl: 260,
  birthPercent: 120,
  slideUp: {
    y: 40,
    opacity: 0,
    duration: DUR.base,
    ease: EASE.signature,
  },
  fadeScale: {
    scale: 0.96,
    opacity: 0,
    duration: DUR.slow,
    ease: EASE.standard,
  },
  maskWipe: {
    clipPath: "inset(0 0 100% 0)",
    duration: DUR.slow,
    ease: EASE.inOut,
  },
} as const;

export const PARALLAX = {
  bg: 0.7,
  mid: 0.85,
  subtle: 30,
  medium: 60,
  deep: 110,
} as const;

/**
 * Runtime check for user reduced-motion preference (`0ms` motion policy).
 */
export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
