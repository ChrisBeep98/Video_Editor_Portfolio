// ==========================================
// 🧪 INICIALIZA: TEMPORARY DEBUG CONFIG
// ==========================================

export type DisplayTokenKey =
  | "display-6xl"
  | "display-5xl"
  | "display-4xl"
  | "display-3xl"
  | "display-2xl"
  | "display-xl"
  | "heading-lg";

export type BodyTokenKey =
  | "body-lg"
  | "body-md"
  | "body-sm"
  | "body-xs"
  | "caption";

export type ClosingTokenKey =
  | "heading-md"
  | "body-lg"
  | "body-md"
  | "body-sm"
  | "label";

export type MetaTokenKey =
  | "body-md"
  | "body-sm"
  | "body-xs"
  | "label"
  | "overline"
  | "timecode";

export type GutterTokenKey =
  | "gutter-xs"
  | "gutter-sm"
  | "gutter-md"
  | "gutter-lg";

export type HeadlineBlendMode = "normal" | "screen" | "overlay" | "plus-lighter";

export type HeadlineColorPreset =
  | "warm-amber-mix"
  | "cream-primary"
  | "brand-yellow"
  | "brand-blue"
  | "pure-white";

export type TagColorPreset =
  | "brand-blue"
  | "brand-yellow"
  | "cream-primary"
  | "text-muted";

export type BlockJustify = "start" | "center" | "end";
export type BlockAlignY = "start" | "center" | "end";

export interface ColumnSpan {
  start: number;
  span: number;
}

export interface RowSpan {
  start: number;
  span: number;
}

export interface AboutDebugConfig {
  // Overlays & motion pause
  showGrid: boolean;
  showXray: boolean;
  freezeMotion: boolean;

  // Typography tokens (17-DESIGN-SYSTEM-INJECTOR)
  displayToken: DisplayTokenKey;
  displayScale: number;
  displayLineHeight: number;
  displayLetterSpacingEm: number;
  bodyToken: BodyTokenKey;
  bodyWeight: 300 | 400 | 500;
  closingToken: ClosingTokenKey;
  metaToken: MetaTokenKey;
  gutterToken: GutterTokenKey;

  // Color & Blend (New Angles + DS colors)
  headlineColor: HeadlineColorPreset;
  headlineOpacity: number;
  headlineBlendMode: HeadlineBlendMode;
  tagColor: TagColorPreset;
  vignetteOpacity: number;

  // 12-Column × 6-Row placement & alignment (desktop)
  topMetaRow: RowSpan;
  topMetaAlignY: BlockAlignY;

  word1Col: ColumnSpan;
  word1Row: RowSpan;
  word1Align: BlockJustify;
  word1AlignY: BlockAlignY;

  word2Col: ColumnSpan;
  word2Row: RowSpan;
  word2Align: BlockJustify;
  word2AlignY: BlockAlignY;

  word3Col: ColumnSpan;
  word3Row: RowSpan;
  word3Align: BlockJustify;
  word3AlignY: BlockAlignY;

  word4Col: ColumnSpan;
  word4Row: RowSpan;
  word4Align: BlockJustify;
  word4AlignY: BlockAlignY;

  centerCol: ColumnSpan;
  centerRow: RowSpan;
  centerAlignY: BlockAlignY;

  closingCol: ColumnSpan;
  closingRow: RowSpan;
  closingAlignY: BlockAlignY;

  // Fine vertical (Y) & horizontal (X) positioning per element
  sectionHeightSvh: number;
  sectionTopPaddingSvh: number;
  topMetaOffsetYRem: number;

  word1OffsetYRem: number;
  word1OffsetXPct: number;
  word2OffsetYRem: number;
  word2OffsetXPct: number;
  word3OffsetYRem: number;
  word3OffsetXPct: number;
  word4OffsetYRem: number;
  word4OffsetXPct: number;

  centerTopRem: number;
  centerOffsetXPct: number;
  centerMaxCh: number;
  centerGapRem: number;
  centerZIndex: number;

  closingOffsetYRem: number;
  closingOffsetXPct: number;
  closingGapRem: number;

  portraitHeightSvh: number;
  portraitWidthVw: number;
  portraitScale: number;
  portraitOffsetXPct: number;
  portraitBottomRem: number;
  portraitInFront: boolean;
  portraitBrightness: number;
  portraitContrast: number;

  bgScale: number;
  bgPosXPct: number;
  bgPosYPct: number;

  // Motion physics
  parallaxStrength: number;
  cursorDepthStrength: number;

  // Live copy overrides
  word1: string;
  word2: string;
  word3: string;
  word4: string;
  storyCol1: string;
  storyCol2: string;
  closingLines: [string, string, string];
}

export const __DBG_STORAGE_KEY = "__dbg_home_about_v6";

export const DEFAULT_ABOUT_DEBUG: AboutDebugConfig = {
  showGrid: false,
  showXray: false,
  freezeMotion: false,

  displayToken: "display-5xl",
  displayScale: 1,
  displayLineHeight: 0.85,
  displayLetterSpacingEm: 0.01,
  bodyToken: "body-md",
  bodyWeight: 500,
  closingToken: "body-md",
  metaToken: "body-sm",
  gutterToken: "gutter-sm",

  headlineColor: "warm-amber-mix",
  headlineOpacity: 1,
  headlineBlendMode: "normal",
  tagColor: "brand-blue",
  vignetteOpacity: 0.34,

  topMetaRow: { start: 1, span: 1 },
  topMetaAlignY: "start",

  word1Col: { start: 5, span: 1 },
  word1Row: { start: 3, span: 1 },
  word1Align: "center",
  word1AlignY: "start",

  word2Col: { start: 12, span: 1 },
  word2Row: { start: 3, span: 1 },
  word2Align: "end",
  word2AlignY: "start",

  word3Col: { start: 4, span: 1 },
  word3Row: { start: 5, span: 1 },
  word3Align: "end",
  word3AlignY: "start",

  word4Col: { start: 8, span: 1 },
  word4Row: { start: 5, span: 1 },
  word4Align: "start",
  word4AlignY: "start",

  centerCol: { start: 8, span: 4 },
  centerRow: { start: 3, span: 1 },
  centerAlignY: "center",

  closingCol: { start: 8, span: 1 },
  closingRow: { start: 6, span: 1 },
  closingAlignY: "end",

  sectionHeightSvh: 100,
  sectionTopPaddingSvh: 10.5,
  topMetaOffsetYRem: 0,

  word1OffsetYRem: 0,
  word1OffsetXPct: 0,
  word2OffsetYRem: 0,
  word2OffsetXPct: 0,
  word3OffsetYRem: 0,
  word3OffsetXPct: 0,
  word4OffsetYRem: 0,
  word4OffsetXPct: 0,

  centerTopRem: 0.5,
  centerOffsetXPct: 0,
  centerMaxCh: 54,
  centerGapRem: 1.5,
  centerZIndex: 5,

  closingOffsetYRem: 3.25,
  closingOffsetXPct: 0,
  closingGapRem: 0.125,

  portraitHeightSvh: 86,
  portraitWidthVw: 98,
  portraitScale: 1,
  portraitOffsetXPct: 0,
  portraitBottomRem: -1.25,
  portraitInFront: true,
  portraitBrightness: 1,
  portraitContrast: 1,

  bgScale: 1,
  bgPosXPct: 50,
  bgPosYPct: 50,

  parallaxStrength: 1,
  cursorDepthStrength: 1,

  word1: "DETRÁS",
  word2: "DE",
  word3: "LOS",
  word4: "CORTES",
  storyCol1:
    "Llegué a la edición de video atrapado por cómo el ritmo, la luz y un buen corte transforman por completo lo que sientes al ver una escena. Empecé probando secuencias hasta entender que montar es construir intención y pulso.",
  storyCol2:
    "Hoy trabajo mano a mano con marcas, creadores y proyectos de viaje, cuidando el montaje, el diseño sonoro y el etalonaje de principio a fin para que cada pieza retenga con identidad propia.",
  closingLines: ["Directo.", "De mí para ti.", "Frame a frame."],
};

export const ABOUT_DEBUG_PRESETS: Record<string, AboutDebugConfig> = {
  Actual: DEFAULT_ABOUT_DEBUG,
  "DE junto a Historia": {
    ...DEFAULT_ABOUT_DEBUG,
    centerCol: { start: 7, span: 4 },
    word2Col: { start: 11, span: 2 },
    word2Align: "end",
  },
  "Luz Proyectada": {
    ...DEFAULT_ABOUT_DEBUG,
    headlineColor: "brand-yellow",
    headlineBlendMode: "screen",
    headlineOpacity: 0.9,
    vignetteOpacity: 0.2,
    portraitBrightness: 1.06,
    portraitContrast: 1.08,
  },
  "Escala Póster (4XL)": {
    ...DEFAULT_ABOUT_DEBUG,
    displayToken: "display-4xl",
    centerCol: { start: 7, span: 4 },
    word2Col: { start: 12, span: 1 },
  },
};

export const DISPLAY_TOKEN_OPTIONS: { value: DisplayTokenKey; label: string }[] = [
  { value: "display-6xl", label: "display-6xl (Colosal 28rem)" },
  { value: "display-5xl", label: "display-5xl (Gigante 19rem)" },
  { value: "display-4xl", label: "display-4xl (Póster 13rem)" },
  { value: "display-3xl", label: "display-3xl (8.5rem)" },
  { value: "display-2xl", label: "display-2xl (6.75rem)" },
  { value: "display-xl", label: "display-xl (4.75rem)" },
  { value: "heading-lg", label: "heading-lg (3.375rem)" },
];

export const BODY_TOKEN_OPTIONS: { value: BodyTokenKey; label: string }[] = [
  { value: "body-lg", label: "body-lg (1.125rem)" },
  { value: "body-md", label: "body-md (1rem)" },
  { value: "body-sm", label: "body-sm (0.875rem)" },
  { value: "body-xs", label: "body-xs (0.8125rem)" },
  { value: "caption", label: "caption (0.75rem)" },
];

export const CLOSING_TOKEN_OPTIONS: { value: ClosingTokenKey; label: string }[] = [
  { value: "heading-md", label: "heading-md (Harmera 2.5rem)" },
  { value: "body-lg", label: "body-lg (1.125rem)" },
  { value: "body-md", label: "body-md (1rem)" },
  { value: "body-sm", label: "body-sm (0.875rem)" },
  { value: "label", label: "label (0.75rem)" },
];

export const META_TOKEN_OPTIONS: { value: MetaTokenKey; label: string }[] = [
  { value: "body-md", label: "body-md (1rem)" },
  { value: "body-sm", label: "body-sm (0.875rem)" },
  { value: "body-xs", label: "body-xs (0.8125rem)" },
  { value: "label", label: "label (0.75rem)" },
  { value: "overline", label: "overline (0.6875rem)" },
  { value: "timecode", label: "timecode (0.625rem)" },
];

export const GUTTER_TOKEN_OPTIONS: { value: GutterTokenKey; label: string }[] = [
  { value: "gutter-xs", label: "gutter-xs (0.75–1rem)" },
  { value: "gutter-sm", label: "gutter-sm (1.125–2.75rem)" },
  { value: "gutter-md", label: "gutter-md (1.25–4rem)" },
  { value: "gutter-lg", label: "gutter-lg (1.5–6.5rem)" },
];

export const HEADLINE_COLOR_MAP: Record<HeadlineColorPreset, string> = {
  "warm-amber-mix":
    "color-mix(in srgb, var(--color-text-primary) 78%, var(--color-brand-yellow))",
  "cream-primary": "var(--color-text-primary)",
  "brand-yellow": "var(--color-brand-yellow)",
  "brand-blue": "var(--color-brand-blue)",
  "pure-white": "var(--color-text-white-100)",
};

export const TAG_COLOR_MAP: Record<TagColorPreset, string> = {
  "brand-blue": "var(--color-brand-blue)",
  "brand-yellow": "var(--color-brand-yellow)",
  "cream-primary": "var(--color-text-primary)",
  "text-muted": "var(--color-text-muted)",
};

// ==========================================
// 🛑 TERMINA: TEMPORARY DEBUG CONFIG
// ==========================================
