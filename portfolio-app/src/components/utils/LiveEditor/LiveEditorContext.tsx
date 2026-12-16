"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { withBasePath } from "@/lib/asset-path";
import type {
  PortfolioButtonSize,
  PortfolioButtonVariant,
} from "@/components/ui/PortfolioButton";

export type LiveBlockAlign = "start" | "center" | "end" | "stretch";
export type LiveTextScale =
  | "display-6xl"
  | "display-5xl"
  | "display-4xl"
  | "display-3xl"
  | "display-2xl"
  | "display-xl"
  | "heading-lg"
  | "heading-md"
  | "body-lg"
  | "body-md"
  | "body-sm"
  | "body-xs"
  | "label"
  | "caption"
  | "overline"
  | "micro"
  | "timecode"
  | "custom";

export type LiveFontFamily = "Harmera" | "Poppins" | "Mono";
export type SurfacePreset = "ds-dark" | "anamorph-obsidian" | "ds-light";
export type GridOverlayMode = "rails-5" | "cols-12" | "none";
export type GutterTokenMode =
  | "gutter-xs"
  | "gutter-sm"
  | "gutter-md"
  | "gutter-lg"
  | "custom";
export type LiveInspectorTab =
  | "grid"
  | "block"
  | "type"
  | "media"
  | "json";

export interface GridBlockConfig {
  id: string;
  label: string;
  colStart: number;
  colSpan: number;
  rowStart: number | "auto";
  rowSpan: number;
  alignSelf: LiveBlockAlign;
  justifySelf: LiveBlockAlign;
  offsetX: number;
  offsetY: number;
  paddingTop: number;
  paddingBottom: number;
  zIndex: number;
}

export interface TextConfig {
  id: string;
  label: string;
  scaleToken: LiveTextScale;
  fontFamily: LiveFontFamily;
  useCustomSize: boolean;
  minSizePx: number;
  fluidVw: number;
  maxSizePx: number;
  lineHeight: number;
  letterSpacingEm: number;
  wordSpacingEm: number;
  fontWeight: number;
  uppercase: boolean;
  opacity: number;
}

export interface CardConfig {
  id: string;
  label: string;
  bgMode: "transparent" | "surface-1" | "surface-2" | "scrim-flat" | "glass";
  paddingPx: number;
  elevation: "none" | "1" | "2" | "3" | "4" | "5";
  radiusMode: "none" | "sm" | "md" | "lg";
  borderOpacity: number;
}

export interface SectionHeroConfig {
  theme: "dark" | "light";
  surfacePreset: SurfacePreset;
  gridOverlayMode: GridOverlayMode;
  gutterToken: GutterTokenMode;
  marginDesktop: number;
  marginLaptop: number;
  marginMobile: number;
  columnGap: number;
  fullWidth: boolean;
  maxWidth: number;
  minHeightVh: number;
  paddingTop: number;
  paddingBottom: number;
  rowGap: number;
  gridLineOpacity: number;
  showTechMarkers: boolean;
  showHeaderDivider: boolean;
  mediaObjectX: number;
  mediaObjectY: number;
  mediaScale: number;
  mediaScrimOpacity: number;
  mediaTopVignette: number;
  mediaBottomVignette: number;
  mediaBrightness: number;
  mediaContrast: number;
  mediaSaturate: number;
  mediaSourceType: "image" | "video";
  mediaSrc: string;
  introThumbSrc: string;
  introCardWidth: number;
  introCardMediaHeight: number;
  showIntroCard: boolean;
  ctaVariant: PortfolioButtonVariant;
  ctaSize: PortfolioButtonSize;
  ctaGradient: string;
  headlineText: string;
  wordmarkText: string;
  ctaText: string;
}

export interface LiveEditorState {
  section: SectionHeroConfig;
  blocks: Record<string, GridBlockConfig>;
  texts: Record<string, TextConfig>;
  cards: Record<string, CardConfig>;
}

const STORAGE_KEY = "portfolio-hero-live-editor-v15";

export const DEFAULT_LIVE_STATE: LiveEditorState = {
  section: {
    theme: "dark",
    surfacePreset: "ds-dark",
    gridOverlayMode: "rails-5",
    gutterToken: "gutter-sm",
    marginDesktop: 44,
    marginLaptop: 36,
    marginMobile: 18,
    columnGap: 16,
    fullWidth: true,
    maxWidth: 1920,
    minHeightVh: 100,
    paddingTop: 22,
    paddingBottom: 20,
    rowGap: 12,
    gridLineOpacity: 0.1,
    showTechMarkers: true,
    showHeaderDivider: false,
    mediaObjectX: 50,
    mediaObjectY: 44,
    mediaScale: 1.01,
    mediaScrimOpacity: 0.18,
    mediaTopVignette: 0.52,
    mediaBottomVignette: 0.58,
    mediaBrightness: 0.96,
    mediaContrast: 1.06,
    mediaSaturate: 1.04,
    mediaSourceType: "image",
    mediaSrc: withBasePath("/media/hero-cinema-still.webp"),
    introThumbSrc: withBasePath("/media/hero-reel.webp"),
    introCardWidth: 188,
    introCardMediaHeight: 210,
    showIntroCard: true,
    ctaVariant: "capsule-primary",
    ctaSize: "standard",
    ctaGradient: "var(--gradient-mask-capsule)",
    headlineText: "FRAME A FRAME",
    wordmarkText: "Sandoval™",
    ctaText: "Agendar llamada",
  },
  blocks: {
    header: {
      id: "header",
      label: "Top Header",
      colStart: 1,
      colSpan: 12,
      rowStart: 1,
      rowSpan: 1,
      alignSelf: "center",
      justifySelf: "stretch",
      offsetX: 0,
      offsetY: 0,
      paddingTop: 0,
      paddingBottom: 8,
      zIndex: 20,
    },
    timeline: {
      id: "timeline",
      label: "Top Timecode + REC",
      colStart: 1,
      colSpan: 12,
      rowStart: 2,
      rowSpan: 1,
      alignSelf: "start",
      justifySelf: "stretch",
      offsetX: 0,
      offsetY: 0,
      paddingTop: 4,
      paddingBottom: 0,
      zIndex: 12,
    },
    services: {
      id: "services",
      label: "(01) Services List",
      colStart: 1,
      colSpan: 4,
      rowStart: 3,
      rowSpan: 1,
      alignSelf: "end",
      justifySelf: "start",
      offsetX: 0,
      offsetY: -12,
      paddingTop: 0,
      paddingBottom: 12,
      zIndex: 14,
    },
    description: {
      id: "description",
      label: "Intro Card + Bio Copy",
      colStart: 9,
      colSpan: 4,
      rowStart: 3,
      rowSpan: 1,
      alignSelf: "end",
      justifySelf: "end",
      offsetX: 0,
      offsetY: -12,
      paddingTop: 0,
      paddingBottom: 12,
      zIndex: 15,
    },
    headline: {
      id: "headline",
      label: "Bottom Monumental Title",
      colStart: 1,
      colSpan: 12,
      rowStart: 4,
      rowSpan: 1,
      alignSelf: "end",
      justifySelf: "stretch",
      offsetX: 0,
      offsetY: 0,
      paddingTop: 4,
      paddingBottom: 0,
      zIndex: 16,
    },
  },
  texts: {
    headline: {
      id: "headline",
      label: "Bottom Monumental Title (H1)",
      scaleToken: "display-6xl",
      fontFamily: "Harmera",
      useCustomSize: false,
      minSizePx: 128,
      fluidVw: 28,
      maxSizePx: 448,
      lineHeight: 0.82,
      letterSpacingEm: 0.01,
      wordSpacingEm: 0.06,
      fontWeight: 400,
      uppercase: true,
      opacity: 0.96,
    },
    wordmark: {
      id: "wordmark",
      label: "Header Wordmark",
      scaleToken: "custom",
      fontFamily: "Poppins",
      useCustomSize: true,
      minSizePx: 14,
      fluidVw: 1.05,
      maxSizePx: 17,
      lineHeight: 1.2,
      letterSpacingEm: -0.01,
      wordSpacingEm: 0,
      fontWeight: 500,
      uppercase: false,
      opacity: 1,
    },
    servicesList: {
      id: "servicesList",
      label: "Services Items",
      scaleToken: "body-sm",
      fontFamily: "Poppins",
      useCustomSize: false,
      minSizePx: 13,
      fluidVw: 1,
      maxSizePx: 15,
      lineHeight: 1.32,
      letterSpacingEm: 0,
      wordSpacingEm: 0,
      fontWeight: 400,
      uppercase: false,
      opacity: 0.95,
    },
    descriptionBody: {
      id: "descriptionBody",
      label: "Supporting Editorial Copy",
      scaleToken: "body-sm",
      fontFamily: "Poppins",
      useCustomSize: false,
      minSizePx: 13,
      fluidVw: 0.98,
      maxSizePx: 15,
      lineHeight: 1.55,
      letterSpacingEm: 0,
      wordSpacingEm: 0,
      fontWeight: 300,
      uppercase: false,
      opacity: 0.95,
    },
    timecode: {
      id: "timecode",
      label: "Timecodes & Tech Labels",
      scaleToken: "timecode",
      fontFamily: "Mono",
      useCustomSize: false,
      minSizePx: 10,
      fluidVw: 0.72,
      maxSizePx: 11,
      lineHeight: 1.4,
      letterSpacingEm: 0.14,
      wordSpacingEm: 0,
      fontWeight: 500,
      uppercase: true,
      opacity: 0.72,
    },
  },
  cards: {
    introCard: {
      id: "introCard",
      label: "Hey, I'm Christian Card",
      bgMode: "glass",
      paddingPx: 8,
      elevation: "3",
      radiusMode: "md",
      borderOpacity: 0.14,
    },
  },
};

interface LiveEditorContextValue {
  state: LiveEditorState;
  liveMode: boolean;
  setLiveMode: (enabled: boolean) => void;
  inspectorOpen: boolean;
  setInspectorOpen: (open: boolean) => void;
  activeTab: LiveInspectorTab;
  setActiveTab: (tab: LiveInspectorTab) => void;
  selectedBlockId: string;
  setSelectedBlockId: (id: string) => void;
  selectedTextId: string;
  setSelectedTextId: (id: string) => void;
  showDebugGrid: boolean;
  setShowDebugGrid: (show: boolean) => void;
  showBaseline8: boolean;
  setShowBaseline8: (show: boolean) => void;
  showBlockBoxes: boolean;
  setShowBlockBoxes: (show: boolean) => void;
  updateSection: (patch: Partial<SectionHeroConfig>) => void;
  updateBlock: (id: string, patch: Partial<GridBlockConfig>) => void;
  updateText: (id: string, patch: Partial<TextConfig>) => void;
  updateCard: (id: string, patch: Partial<CardConfig>) => void;
  resetAll: () => void;
  buildExportPayload: () => string;
}

const LiveEditorContext = createContext<LiveEditorContextValue | null>(null);

function loadStoredState(): LiveEditorState {
  if (typeof window === "undefined") return DEFAULT_LIVE_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_LIVE_STATE;
    const parsed = JSON.parse(raw) as Partial<LiveEditorState>;
    return {
      section: { ...DEFAULT_LIVE_STATE.section, ...(parsed.section ?? {}) },
      blocks: { ...DEFAULT_LIVE_STATE.blocks, ...(parsed.blocks ?? {}) },
      texts: { ...DEFAULT_LIVE_STATE.texts, ...(parsed.texts ?? {}) },
      cards: { ...DEFAULT_LIVE_STATE.cards, ...(parsed.cards ?? {}) },
    };
  } catch {
    return DEFAULT_LIVE_STATE;
  }
}

export function LiveEditorProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<LiveEditorState>(DEFAULT_LIVE_STATE);
  const canPersistRef = useRef(false);
  const [liveMode, setLiveMode] = useState(true);
  const [inspectorOpen, setInspectorOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<LiveInspectorTab>("grid");
  const [selectedBlockId, setSelectedBlockId] = useState("headline");
  const [selectedTextId, setSelectedTextId] = useState("headline");
  const [showDebugGrid, setShowDebugGrid] = useState(false);
  const [showBaseline8, setShowBaseline8] = useState(false);
  const [showBlockBoxes, setShowBlockBoxes] = useState(false);

  useEffect(() => {
    const id = window.setTimeout(() => {
      setState(loadStoredState());
      canPersistRef.current = true;
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    if (!canPersistRef.current || typeof window === "undefined") return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.shiftKey && event.key.toLowerCase() === "e") {
        event.preventDefault();
        setInspectorOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const updateSection = useCallback((patch: Partial<SectionHeroConfig>) => {
    setState((prev) => ({
      ...prev,
      section: { ...prev.section, ...patch },
    }));
  }, []);

  const updateBlock = useCallback((id: string, patch: Partial<GridBlockConfig>) => {
    setState((prev) => {
      const existing = prev.blocks[id] ?? {
        id,
        label: id,
        colStart: 1,
        colSpan: 12,
        rowStart: "auto" as const,
        rowSpan: 1,
        alignSelf: "stretch" as const,
        justifySelf: "stretch" as const,
        offsetX: 0,
        offsetY: 0,
        paddingTop: 0,
        paddingBottom: 0,
        zIndex: 1,
      };
      return {
        ...prev,
        blocks: {
          ...prev.blocks,
          [id]: { ...existing, ...patch },
        },
      };
    });
  }, []);

  const updateText = useCallback((id: string, patch: Partial<TextConfig>) => {
    setState((prev) => {
      const existing = prev.texts[id] ?? DEFAULT_LIVE_STATE.texts.headline;
      return {
        ...prev,
        texts: {
          ...prev.texts,
          [id]: { ...existing, ...patch },
        },
      };
    });
  }, []);

  const updateCard = useCallback((id: string, patch: Partial<CardConfig>) => {
    setState((prev) => {
      const existing = prev.cards[id] ?? DEFAULT_LIVE_STATE.cards.introCard;
      return {
        ...prev,
        cards: {
          ...prev.cards,
          [id]: { ...existing, ...patch },
        },
      };
    });
  }, []);

  const resetAll = useCallback(() => {
    setState(DEFAULT_LIVE_STATE);
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  const buildExportPayload = useCallback(() => {
    const tailwindBlocks = Object.fromEntries(
      Object.entries(state.blocks).map(([key, block]) => [
        key,
        {
          ...block,
          tailwindClasses: `lg:col-start-${block.colStart} lg:col-span-${block.colSpan}`,
        },
      ])
    );

    return JSON.stringify(
      {
        protocol: "live-editing-v1",
        section: state.section,
        blocks: tailwindBlocks,
        texts: state.texts,
        cards: state.cards,
      },
      null,
      2
    );
  }, [state]);

  const value = useMemo<LiveEditorContextValue>(
    () => ({
      state,
      liveMode,
      setLiveMode,
      inspectorOpen,
      setInspectorOpen,
      activeTab,
      setActiveTab,
      selectedBlockId,
      setSelectedBlockId,
      selectedTextId,
      setSelectedTextId,
      showDebugGrid,
      setShowDebugGrid,
      showBaseline8,
      setShowBaseline8,
      showBlockBoxes,
      setShowBlockBoxes,
      updateSection,
      updateBlock,
      updateText,
      updateCard,
      resetAll,
      buildExportPayload,
    }),
    [
      state,
      liveMode,
      inspectorOpen,
      activeTab,
      selectedBlockId,
      selectedTextId,
      showDebugGrid,
      showBaseline8,
      showBlockBoxes,
      updateSection,
      updateBlock,
      updateText,
      updateCard,
      resetAll,
      buildExportPayload,
    ]
  );

  return (
    <LiveEditorContext.Provider value={value}>
      {children}
    </LiveEditorContext.Provider>
  );
}

export function useLiveEditor() {
  const ctx = useContext(LiveEditorContext);
  if (!ctx) {
    throw new Error("useLiveEditor must be used inside LiveEditorProvider");
  }
  return ctx;
}
