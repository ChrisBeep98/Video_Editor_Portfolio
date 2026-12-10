"use client";

import {
  useEffect,
  useMemo,
  useState,
  type CSSProperties,
  type ElementType,
  type ReactNode,
} from "react";
import type { PortfolioButtonVariant } from "@/components/ui/PortfolioButton";
import { HEADLINE_PRESETS } from "@/components/hero/hero-content";
import {
  useLiveEditor,
  type GridOverlayMode,
  type GutterTokenMode,
  type LiveBlockAlign,
  type LiveFontFamily,
  type LiveInspectorTab,
  type LiveTextScale,
} from "./LiveEditorContext";
import styles from "./LiveEditor.module.css";

const TEXT_SCALE_OPTIONS: LiveTextScale[] = [
  "display-6xl",
  "display-5xl",
  "display-4xl",
  "display-3xl",
  "display-2xl",
  "display-xl",
  "heading-lg",
  "heading-md",
  "body-lg",
  "body-md",
  "body-sm",
  "body-xs",
  "label",
  "caption",
  "overline",
  "micro",
  "timecode",
];

const CTA_VARIANTS: PortfolioButtonVariant[] = [
  "capsule-primary",
  "capsule-ring",
  "white-ivory",
  "white-glass",
  "secondary-curtain",
  "editorial-rule",
];

const GRADIENT_PRESETS = [
  { label: "Mask Capsule", value: "var(--gradient-mask-capsule)" },
  { label: "Citrus Frame", value: "var(--gradient-citrus-frame)" },
  { label: "Afterglow", value: "var(--gradient-afterglow)" },
  { label: "Electric Cut", value: "var(--gradient-electric-cut)" },
  {
    label: "Cinema Orange",
    value: "linear-gradient(135deg, #d84315 0%, #ff5722 100%)",
  },
];

function SliderField({
  label,
  value,
  min,
  max,
  step = 1,
  unit = "",
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (next: number) => void;
}) {
  return (
    <label className={styles.controlRow}>
      <span className={styles.controlHead}>
        <span>{label}</span>
        <span className={styles.controlValue}>
          {Number.isInteger(step)
            ? value
            : value.toFixed(3).replace(/\.?0+$/, "")}
          {unit}
        </span>
      </span>
      <input
        className={styles.range}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </label>
  );
}

/**
 * Wraps a parent <section> or semantic root and exposes live canvas, grid & spacing tokens.
 */
export function SectionLiveEditor({
  id,
  as: Component = "section",
  className,
  style,
  children,
}: {
  id: string;
  as?: ElementType;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  const { state, showBaseline8 } = useLiveEditor();
  const s = state.section;

  const presetVars = useMemo(() => {
    if (s.surfacePreset === "anamorph-obsidian") {
      return {
        "--hero-bg": "#08090A",
        "--hero-ink": "#F1F0ED",
        "--hero-ink-muted": "#858585",
        "--hero-line": `rgb(255 255 255 / ${s.gridLineOpacity})`,
      };
    }
    return {
      "--hero-bg": "var(--color-surface-bg-base)",
      "--hero-ink": "var(--color-text-primary)",
      "--hero-ink-muted": "var(--color-text-muted)",
      "--hero-line":
        s.theme === "dark"
          ? `rgb(255 255 255 / ${s.gridLineOpacity})`
          : `rgb(27 41 64 / ${s.gridLineOpacity})`,
    };
  }, [s.surfacePreset, s.theme, s.gridLineOpacity]);

  const gutterCss =
    s.gutterToken !== "custom"
      ? `var(--spacing-fluid-${s.gutterToken})`
      : undefined;

  const mergedStyle: CSSProperties = {
    ...presetVars,
    "--hero-margin-desktop": gutterCss ?? `${s.marginDesktop}px`,
    "--hero-margin-laptop": gutterCss ?? `${s.marginLaptop}px`,
    "--hero-margin-mobile": gutterCss ?? `${s.marginMobile}px`,
    "--hero-col-gap": `${s.columnGap}px`,
    "--hero-max-width": s.fullWidth ? "none" : `${s.maxWidth}px`,
    "--hero-min-height": `${s.minHeightVh}svh`,
    "--hero-pad-top": `${s.paddingTop}px`,
    "--hero-pad-bottom": `${s.paddingBottom}px`,
    "--hero-row-gap": `${s.rowGap}px`,
    "--hero-grid-opacity": String(s.gridLineOpacity),
    "--hero-media-scrim": String(s.mediaScrimOpacity),
    "--hero-vignette-top": String(s.mediaTopVignette),
    "--hero-vignette-bottom": String(s.mediaBottomVignette),
    "--hero-intro-width": `${s.introCardWidth}px`,
    "--hero-intro-height": `${s.introCardMediaHeight}px`,
    ...style,
  } as CSSProperties;

  return (
    <Component
      data-live-section={id}
      data-theme={s.theme}
      className={[styles.sectionWrap, className ?? ""].filter(Boolean).join(" ")}
      style={mergedStyle}
    >
      {showBaseline8 && (
        <div className={styles.baselineOverlay} aria-hidden="true" />
      )}
      {children}
    </Component>
  );
}

/**
 * Wraps blocks inside the CSS Grid layout so columns, rows and offsets can be adjusted live.
 */
export function GridLiveEditor({
  id,
  className,
  style,
  children,
}: {
  id: string;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  const {
    state,
    liveMode,
    showBlockBoxes,
    selectedBlockId,
    setSelectedBlockId,
    setInspectorOpen,
    setActiveTab,
  } = useLiveEditor();

  const block = state.blocks[id];
  const isSelected = liveMode && showBlockBoxes && selectedBlockId === id;

  const gridVars: CSSProperties = block
    ? ({
        "--grid-col-start": String(block.colStart),
        "--grid-col-span": String(block.colSpan),
        "--grid-row-start":
          block.rowStart === "auto" ? "auto" : String(block.rowStart),
        "--grid-row-span": String(block.rowSpan),
        "--grid-align": block.alignSelf,
        "--grid-justify": block.justifySelf,
        "--grid-offset-x": `${block.offsetX}px`,
        "--grid-offset-y": `${block.offsetY}px`,
        "--grid-pad-top": `${block.paddingTop}px`,
        "--grid-pad-bottom": `${block.paddingBottom}px`,
        "--grid-z": String(block.zIndex),
        ...style,
      } as CSSProperties)
    : style ?? {};

  return (
    <div
      data-live-block={id}
      className={[
        styles.gridBlock,
        liveMode && showBlockBoxes ? styles.gridBlockInspectable : "",
        isSelected ? styles.gridBlockSelected : "",
        className ?? "",
      ]
        .filter(Boolean)
        .join(" ")}
      style={gridVars}
      onClick={(e) => {
        if (!liveMode || !showBlockBoxes) return;
        e.stopPropagation();
        setSelectedBlockId(id);
        setActiveTab("block");
        setInspectorOpen(true);
      }}
    >
      {liveMode && showBlockBoxes && block && (
        <span className={styles.blockChip} aria-hidden="true">
          {id} · c{block.colStart}/s{block.colSpan} · y{block.offsetY}
        </span>
      )}
      {children}
    </div>
  );
}

/**
 * Wraps framed panels/cards to live-adjust surface, padding, border, radius and elevation.
 */
export function CardLiveEditor({
  id,
  className,
  style,
  children,
}: {
  id: string;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  const { state } = useLiveEditor();
  const card = state.cards[id];

  const cardStyle: CSSProperties = card
    ? {
        padding: card.paddingPx ? `${card.paddingPx}px` : undefined,
        backgroundColor:
          card.bgMode === "glass"
            ? "rgb(14 19 29 / 0.62)"
            : card.bgMode === "surface-1"
              ? "var(--color-surface-bg-1)"
              : card.bgMode === "surface-2"
                ? "var(--color-surface-bg-2)"
                : card.bgMode === "scrim-flat"
                  ? "rgb(9 12 18 / 0.52)"
                  : undefined,
        backdropFilter: card.bgMode === "glass" ? "blur(16px)" : undefined,
        boxShadow:
          card.elevation !== "none"
            ? `var(--elevation-${card.elevation})`
            : undefined,
        borderRadius:
          card.radiusMode !== "none"
            ? `var(--shape-radius-${card.radiusMode})`
            : undefined,
        border:
          card.borderOpacity > 0
            ? `1px solid rgb(255 255 255 / ${card.borderOpacity})`
            : undefined,
        ...style,
      }
    : style ?? {};

  return (
    <div
      data-live-card={id}
      className={[styles.cardWrap, className ?? ""].filter(Boolean).join(" ")}
      style={cardStyle}
    >
      {children}
    </div>
  );
}

/**
 * Wraps typography slots (H1, paragraphs, labels, timecodes) to switch DS scale tokens or fine-tune proportions.
 */
export function TextLiveEditor({
  id,
  as: Component = "span",
  className,
  style,
  children,
}: {
  id: string;
  as?: ElementType;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  const {
    state,
    liveMode,
    showBlockBoxes,
    setSelectedTextId,
    setActiveTab,
    setInspectorOpen,
  } = useLiveEditor();

  const text = state.texts[id];
  const hasTokenScale =
    Boolean(text) && !text.useCustomSize && text.scaleToken !== "custom";
  const scaleClass = hasTokenScale && text ? `text-${text.scaleToken}` : "";

  const fontFamilyValue = text
    ? text.fontFamily === "Harmera"
      ? "var(--font-display), var(--font-reading)"
      : text.fontFamily === "Mono"
        ? "var(--typography-family-data)"
        : "var(--font-reading)"
    : undefined;

  const inlineStyle: CSSProperties = text
    ? {
        fontFamily: fontFamilyValue,
        fontSize: text.useCustomSize
          ? `clamp(${text.minSizePx}px, ${text.fluidVw}vw, ${text.maxSizePx}px)`
          : hasTokenScale
            ? `var(--typography-scale-${text.scaleToken}-font-size)`
            : undefined,
        lineHeight: text.lineHeight,
        letterSpacing: `${text.letterSpacingEm}em`,
        wordSpacing: `${text.wordSpacingEm}em`,
        fontWeight: text.fontWeight,
        textTransform: text.uppercase ? "uppercase" : "none",
        opacity: text.opacity,
        ...style,
      }
    : style ?? {};

  return (
    <Component
      data-live-text={id}
      className={[
        styles.textWrap,
        scaleClass,
        liveMode && showBlockBoxes ? styles.textInspectable : "",
        className ?? "",
      ]
        .filter(Boolean)
        .join(" ")}
      style={inlineStyle}
      onClick={(e: React.MouseEvent) => {
        if (!liveMode || !showBlockBoxes) return;
        e.stopPropagation();
        setSelectedTextId(id);
        setActiveTab("type");
        setInspectorOpen(true);
      }}
    >
      {children}
    </Component>
  );
}

/**
 * Global floating Debug HUD + Live Inspector Drawer + JSON Export Copier (Live Editing Protocol Phase 1).
 */
export function LiveEditorCopier() {
  const {
    state,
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
    resetAll,
    buildExportPayload,
  } = useLiveEditor();

  const [viewportInfo, setViewportInfo] = useState({ width: 1440, height: 900 });
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const sync = () => {
      setViewportInfo({ width: window.innerWidth, height: window.innerHeight });
    };
    sync();
    window.addEventListener("resize", sync);
    return () => window.removeEventListener("resize", sync);
  }, []);

  const s = state.section;
  const activeColumns =
    viewportInfo.width < 640 ? 4 : viewportInfo.width < 1024 ? 6 : 12;
  const activeMargin =
    s.gutterToken === "gutter-xs"
      ? Math.round(Math.min(16, Math.max(12, viewportInfo.width * 0.01)))
      : s.gutterToken === "gutter-sm"
        ? Math.round(Math.min(44, Math.max(18, viewportInfo.width * 0.032)))
        : s.gutterToken === "gutter-md"
          ? Math.round(Math.min(64, Math.max(20, viewportInfo.width * 0.05)))
          : s.gutterToken === "gutter-lg"
            ? Math.round(Math.min(104, Math.max(24, viewportInfo.width * 0.07)))
            : viewportInfo.width < 640
              ? s.marginMobile
              : viewportInfo.width < 1280
                ? s.marginLaptop
                : s.marginDesktop;
  const containerWidth = s.fullWidth
    ? viewportInfo.width
    : Math.min(viewportInfo.width, s.maxWidth);
  const usableWidth = Math.max(0, containerWidth - activeMargin * 2);
  const colWidthPx = Math.round(
    (usableWidth - s.columnGap * (activeColumns - 1)) / activeColumns
  );

  const selectedBlock =
    state.blocks[selectedBlockId] ?? Object.values(state.blocks)[0];
  const selectedText =
    state.texts[selectedTextId] ?? Object.values(state.texts)[0];

  const jsonPreview = useMemo(() => buildExportPayload(), [buildExportPayload]);

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(jsonPreview);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setActiveTab("json");
      setInspectorOpen(true);
    }
  };

  return (
    <aside className={styles.dock} aria-label="Live Editing Debug Panel">
      {inspectorOpen && (
        <div className={styles.panel}>
          <div className={styles.panelHeader}>
            <div className={styles.panelTitle}>
              <span className={styles.panelDot} />
              <span>HERO LIVE EDITOR</span>
            </div>
            <div className={styles.panelActions}>
              <button
                type="button"
                className={styles.pillBtn}
                onClick={resetAll}
                title="Restablecer valores iniciales"
              >
                Reset
              </button>
              <button
                type="button"
                className={styles.pillBtn}
                onClick={() => setInspectorOpen(false)}
                aria-label="Cerrar panel"
              >
                ✕
              </button>
            </div>
          </div>

          <div className={styles.tabs} role="tablist">
            {(
              [
                ["grid", "Grid"],
                ["block", "Bloque"],
                ["type", "Tipo"],
                ["media", "Media/CTA"],
                ["json", "JSON"],
              ] as [LiveInspectorTab, string][]
            ).map(([tabKey, tabLabel]) => (
              <button
                key={tabKey}
                type="button"
                role="tab"
                aria-selected={activeTab === tabKey}
                className={[
                  styles.tabBtn,
                  activeTab === tabKey ? styles.tabBtnActive : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                onClick={() => setActiveTab(tabKey)}
              >
                {tabLabel}
              </button>
            ))}
          </div>

          <div className={styles.panelBody}>
            {activeTab === "grid" && (
              <>
                <div className={styles.group}>
                  <div className={styles.groupTitle}>
                    <span>Métricas en vivo</span>
                    <span>
                      {viewportInfo.width}×{viewportInfo.height}px · {activeColumns} cols · 1 col≈
                      {colWidthPx}px
                    </span>
                  </div>
                  <div className={styles.grid3}>
                    <button
                      type="button"
                      className={[
                        styles.choiceBtn,
                        s.surfacePreset === "ds-dark" ? styles.choiceBtnActive : "",
                      ].join(" ")}
                      onClick={() =>
                        updateSection({ theme: "dark", surfacePreset: "ds-dark" })
                      }
                    >
                      DS Dark
                    </button>
                    <button
                      type="button"
                      className={[
                        styles.choiceBtn,
                        s.surfacePreset === "anamorph-obsidian"
                          ? styles.choiceBtnActive
                          : "",
                      ].join(" ")}
                      onClick={() =>
                        updateSection({
                          theme: "dark",
                          surfacePreset: "anamorph-obsidian",
                        })
                      }
                    >
                      Obsidian
                    </button>
                    <button
                      type="button"
                      className={[
                        styles.choiceBtn,
                        s.surfacePreset === "ds-light" ? styles.choiceBtnActive : "",
                      ].join(" ")}
                      onClick={() =>
                        updateSection({ theme: "light", surfacePreset: "ds-light" })
                      }
                    >
                      DS Light
                    </button>
                  </div>
                  <label className={styles.controlRow}>
                    <span className={styles.controlHead}>Estilo de guías visibles</span>
                    <select
                      className={styles.select}
                      value={s.gridOverlayMode}
                      onChange={(e) =>
                        updateSection({
                          gridOverlayMode: e.target.value as GridOverlayMode,
                        })
                      }
                    >
                      <option value="rails-5">5 Rails Timecode (Referencia)</option>
                      <option value="cols-12">12 Columnas Completas</option>
                      <option value="none">Sin líneas visibles</option>
                    </select>
                  </label>
                </div>

                <div className={styles.group}>
                  <div className={styles.groupTitle}>
                    <span>Grid 12 columnas & Márgenes (Gutter)</span>
                  </div>
                  <label className={styles.controlRow}>
                    <span className={styles.controlHead}>Token de Gutter DS</span>
                    <select
                      className={styles.select}
                      value={s.gutterToken}
                      onChange={(e) =>
                        updateSection({
                          gutterToken: e.target.value as GutterTokenMode,
                        })
                      }
                    >
                      <option value="gutter-xs">gutter-xs (12px – 16px)</option>
                      <option value="gutter-sm">gutter-sm (18px – 44px)</option>
                      <option value="gutter-md">gutter-md (20px – 64px)</option>
                      <option value="gutter-lg">gutter-lg (24px – 104px)</option>
                      <option value="custom">Manual (px)</option>
                    </select>
                  </label>
                  <label className={styles.toggleRow}>
                    <span>Ancho completo 100% (sin límite)</span>
                    <input
                      type="checkbox"
                      checked={s.fullWidth}
                      onChange={(e) =>
                        updateSection({ fullWidth: e.target.checked })
                      }
                    />
                  </label>
                  <SliderField
                    label="Margen Desktop"
                    value={s.marginDesktop}
                    min={0}
                    max={140}
                    step={2}
                    unit="px"
                    onChange={(v) =>
                      updateSection({ gutterToken: "custom", marginDesktop: v })
                    }
                  />
                  <SliderField
                    label="Margen Laptop (<1280px)"
                    value={s.marginLaptop}
                    min={0}
                    max={96}
                    step={2}
                    unit="px"
                    onChange={(v) =>
                      updateSection({ gutterToken: "custom", marginLaptop: v })
                    }
                  />
                  <SliderField
                    label="Column Gap"
                    value={s.columnGap}
                    min={8}
                    max={48}
                    step={2}
                    unit="px"
                    onChange={(v) => updateSection({ columnGap: v })}
                  />
                  {!s.fullWidth && (
                    <SliderField
                      label="Max Width Contenedor"
                      value={s.maxWidth}
                      min={1120}
                      max={2200}
                      step={20}
                      unit="px"
                      onChange={(v) => updateSection({ maxWidth: v })}
                    />
                  )}
                  <SliderField
                    label="Opacidad líneas grid"
                    value={s.gridLineOpacity}
                    min={0}
                    max={0.35}
                    step={0.01}
                    onChange={(v) => updateSection({ gridLineOpacity: v })}
                  />
                  <div className={styles.grid2}>
                    <SliderField
                      label="Pad Top"
                      value={s.paddingTop}
                      min={8}
                      max={64}
                      step={2}
                      unit="px"
                      onChange={(v) => updateSection({ paddingTop: v })}
                    />
                    <SliderField
                      label="Pad Bottom"
                      value={s.paddingBottom}
                      min={8}
                      max={80}
                      step={2}
                      unit="px"
                      onChange={(v) => updateSection({ paddingBottom: v })}
                    />
                  </div>
                  <label className={styles.toggleRow}>
                    <span>Marcadores (+) y badge REC</span>
                    <input
                      type="checkbox"
                      checked={s.showTechMarkers}
                      onChange={(e) =>
                        updateSection({ showTechMarkers: e.target.checked })
                      }
                    />
                  </label>
                  <label className={styles.toggleRow}>
                    <span>Línea divisoria bajo Header</span>
                    <input
                      type="checkbox"
                      checked={s.showHeaderDivider}
                      onChange={(e) =>
                        updateSection({ showHeaderDivider: e.target.checked })
                      }
                    />
                  </label>
                </div>
              </>
            )}

            {activeTab === "block" && selectedBlock && (
              <>
                <div className={styles.group}>
                  <div className={styles.groupTitle}>
                    <span>Seleccionar Bloque</span>
                  </div>
                  <div className={styles.chipGrid}>
                    {Object.values(state.blocks).map((b) => (
                      <button
                        key={b.id}
                        type="button"
                        className={[
                          styles.choiceBtn,
                          selectedBlockId === b.id ? styles.choiceBtnActive : "",
                        ].join(" ")}
                        onClick={() => setSelectedBlockId(b.id)}
                      >
                        {b.id}
                      </button>
                    ))}
                  </div>
                </div>

                <div className={styles.group}>
                  <div className={styles.groupTitle}>
                    <span>{selectedBlock.label}</span>
                    <span>
                      c{selectedBlock.colStart} / span {selectedBlock.colSpan}
                    </span>
                  </div>
                  <div className={styles.grid2}>
                    <SliderField
                      label="Col Start"
                      value={selectedBlock.colStart}
                      min={1}
                      max={12}
                      step={1}
                      onChange={(v) =>
                        updateBlock(selectedBlock.id, {
                          colStart: v,
                          colSpan: Math.min(selectedBlock.colSpan, 13 - v),
                        })
                      }
                    />
                    <SliderField
                      label="Col Span"
                      value={selectedBlock.colSpan}
                      min={1}
                      max={13 - selectedBlock.colStart}
                      step={1}
                      onChange={(v) => updateBlock(selectedBlock.id, { colSpan: v })}
                    />
                  </div>
                  <div className={styles.grid2}>
                    <SliderField
                      label="Offset X"
                      value={selectedBlock.offsetX}
                      min={-140}
                      max={140}
                      step={4}
                      unit="px"
                      onChange={(v) => updateBlock(selectedBlock.id, { offsetX: v })}
                    />
                    <SliderField
                      label="Offset Y"
                      value={selectedBlock.offsetY}
                      min={-180}
                      max={180}
                      step={4}
                      unit="px"
                      onChange={(v) => updateBlock(selectedBlock.id, { offsetY: v })}
                    />
                  </div>
                  <div className={styles.grid2}>
                    <SliderField
                      label="Pad Top"
                      value={selectedBlock.paddingTop}
                      min={0}
                      max={64}
                      step={4}
                      unit="px"
                      onChange={(v) =>
                        updateBlock(selectedBlock.id, { paddingTop: v })
                      }
                    />
                    <SliderField
                      label="Pad Bottom"
                      value={selectedBlock.paddingBottom}
                      min={0}
                      max={64}
                      step={4}
                      unit="px"
                      onChange={(v) =>
                        updateBlock(selectedBlock.id, { paddingBottom: v })
                      }
                    />
                  </div>
                  <div className={styles.grid2}>
                    <label className={styles.controlRow}>
                      <span className={styles.controlHead}>Align Self</span>
                      <select
                        className={styles.select}
                        value={selectedBlock.alignSelf}
                        onChange={(e) =>
                          updateBlock(selectedBlock.id, {
                            alignSelf: e.target.value as LiveBlockAlign,
                          })
                        }
                      >
                        <option value="start">start</option>
                        <option value="center">center</option>
                        <option value="end">end</option>
                        <option value="stretch">stretch</option>
                      </select>
                    </label>
                    <label className={styles.controlRow}>
                      <span className={styles.controlHead}>Justify Self</span>
                      <select
                        className={styles.select}
                        value={selectedBlock.justifySelf}
                        onChange={(e) =>
                          updateBlock(selectedBlock.id, {
                            justifySelf: e.target.value as LiveBlockAlign,
                          })
                        }
                      >
                        <option value="start">start</option>
                        <option value="center">center</option>
                        <option value="end">end</option>
                        <option value="stretch">stretch</option>
                      </select>
                    </label>
                  </div>
                </div>
              </>
            )}

            {activeTab === "type" && selectedText && (
              <>
                <div className={styles.group}>
                  <div className={styles.groupTitle}>
                    <span>Slot Tipográfico & Copy Rápido</span>
                  </div>
                  <div className={styles.chipGrid}>
                    {Object.values(state.texts).map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        className={[
                          styles.choiceBtn,
                          selectedTextId === t.id ? styles.choiceBtnActive : "",
                        ].join(" ")}
                        onClick={() => setSelectedTextId(t.id)}
                      >
                        {t.id}
                      </button>
                    ))}
                  </div>
                  <label className={styles.controlRow}>
                    <span className={styles.controlHead}>Texto Titular Gigante</span>
                    <input
                      className={styles.input}
                      type="text"
                      value={s.headlineText}
                      onChange={(e) =>
                        updateSection({ headlineText: e.target.value })
                      }
                    />
                  </label>
                  <div className={styles.controlRow}>
                    <span className={styles.controlHead}>Opciones 6XL sugeridas</span>
                    <div className={styles.chipGrid}>
                      {HEADLINE_PRESETS.map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          className={[
                            styles.choiceBtn,
                            s.headlineText === preset ? styles.choiceBtnActive : "",
                          ].join(" ")}
                          onClick={() => updateSection({ headlineText: preset })}
                        >
                          {preset}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className={styles.grid2}>
                    <label className={styles.controlRow}>
                      <span className={styles.controlHead}>Wordmark</span>
                      <input
                        className={styles.input}
                        type="text"
                        value={s.wordmarkText}
                        onChange={(e) =>
                          updateSection({ wordmarkText: e.target.value })
                        }
                      />
                    </label>
                    <label className={styles.controlRow}>
                      <span className={styles.controlHead}>Texto Botón</span>
                      <input
                        className={styles.input}
                        type="text"
                        value={s.ctaText}
                        onChange={(e) => updateSection({ ctaText: e.target.value })}
                      />
                    </label>
                  </div>
                </div>

                <div className={styles.group}>
                  <div className={styles.groupTitle}>
                    <span>{selectedText.label}</span>
                  </div>
                  <div className={styles.grid2}>
                    <label className={styles.controlRow}>
                      <span className={styles.controlHead}>Token DS</span>
                      <select
                        className={styles.select}
                        value={selectedText.scaleToken}
                        onChange={(e) =>
                          updateText(selectedText.id, {
                            scaleToken: e.target.value as LiveTextScale,
                            useCustomSize: false,
                          })
                        }
                      >
                        {TEXT_SCALE_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            text-{opt}
                          </option>
                        ))}
                        <option value="custom">manual clamp()</option>
                      </select>
                    </label>
                    <label className={styles.controlRow}>
                      <span className={styles.controlHead}>Familia</span>
                      <select
                        className={styles.select}
                        value={selectedText.fontFamily}
                        onChange={(e) =>
                          updateText(selectedText.id, {
                            fontFamily: e.target.value as LiveFontFamily,
                          })
                        }
                      >
                        <option value="Harmera">Harmera (Display)</option>
                        <option value="Poppins">Poppins (Reading)</option>
                        <option value="Mono">Monospace (Data)</option>
                      </select>
                    </label>
                  </div>

                  <label className={styles.toggleRow}>
                    <span>Ajustar clamp(min, vw, max) manual</span>
                    <input
                      type="checkbox"
                      checked={selectedText.useCustomSize}
                      onChange={(e) =>
                        updateText(selectedText.id, {
                          useCustomSize: e.target.checked,
                        })
                      }
                    />
                  </label>

                  {selectedText.useCustomSize && (
                    <div className={styles.grid3}>
                      <SliderField
                        label="Min"
                        value={selectedText.minSizePx}
                        min={10}
                        max={160}
                        step={2}
                        unit="px"
                        onChange={(v) =>
                          updateText(selectedText.id, { minSizePx: v })
                        }
                      />
                      <SliderField
                        label="Fluid"
                        value={selectedText.fluidVw}
                        min={0.5}
                        max={26}
                        step={0.2}
                        unit="vw"
                        onChange={(v) =>
                          updateText(selectedText.id, { fluidVw: v })
                        }
                      />
                      <SliderField
                        label="Max"
                        value={selectedText.maxSizePx}
                        min={12}
                        max={340}
                        step={2}
                        unit="px"
                        onChange={(v) =>
                          updateText(selectedText.id, { maxSizePx: v })
                        }
                      />
                    </div>
                  )}

                  <SliderField
                    label="Interlineado (line-height)"
                    value={selectedText.lineHeight}
                    min={0.7}
                    max={2}
                    step={0.01}
                    onChange={(v) => updateText(selectedText.id, { lineHeight: v })}
                  />
                  <SliderField
                    label="Tracking (letter-spacing)"
                    value={selectedText.letterSpacingEm}
                    min={-0.08}
                    max={0.24}
                    step={0.002}
                    unit="em"
                    onChange={(v) =>
                      updateText(selectedText.id, { letterSpacingEm: v })
                    }
                  />
                  <SliderField
                    label="Word spacing"
                    value={selectedText.wordSpacingEm}
                    min={-0.05}
                    max={0.25}
                    step={0.005}
                    unit="em"
                    onChange={(v) =>
                      updateText(selectedText.id, { wordSpacingEm: v })
                    }
                  />
                  <div className={styles.grid2}>
                    <SliderField
                      label="Peso"
                      value={selectedText.fontWeight}
                      min={300}
                      max={700}
                      step={100}
                      onChange={(v) =>
                        updateText(selectedText.id, { fontWeight: v })
                      }
                    />
                    <SliderField
                      label="Opacidad"
                      value={selectedText.opacity}
                      min={0.3}
                      max={1}
                      step={0.02}
                      onChange={(v) => updateText(selectedText.id, { opacity: v })}
                    />
                  </div>
                </div>
              </>
            )}

            {activeTab === "media" && (
              <>
                <div className={styles.group}>
                  <div className={styles.groupTitle}>
                    <span>Media Full-Bleed & Viñetas</span>
                  </div>
                  <div className={styles.grid2}>
                    <SliderField
                      label="Encuadre X"
                      value={s.mediaObjectX}
                      min={0}
                      max={100}
                      step={1}
                      unit="%"
                      onChange={(v) => updateSection({ mediaObjectX: v })}
                    />
                    <SliderField
                      label="Encuadre Y"
                      value={s.mediaObjectY}
                      min={0}
                      max={100}
                      step={1}
                      unit="%"
                      onChange={(v) => updateSection({ mediaObjectY: v })}
                    />
                  </div>
                  <div className={styles.grid2}>
                    <SliderField
                      label="Zoom"
                      value={s.mediaScale}
                      min={1}
                      max={1.35}
                      step={0.01}
                      unit="×"
                      onChange={(v) => updateSection({ mediaScale: v })}
                    />
                    <SliderField
                      label="Scrim global"
                      value={s.mediaScrimOpacity}
                      min={0}
                      max={0.75}
                      step={0.02}
                      onChange={(v) => updateSection({ mediaScrimOpacity: v })}
                    />
                  </div>
                  <div className={styles.grid2}>
                    <SliderField
                      label="Sombra superior"
                      value={s.mediaTopVignette}
                      min={0}
                      max={0.9}
                      step={0.02}
                      onChange={(v) => updateSection({ mediaTopVignette: v })}
                    />
                    <SliderField
                      label="Sombra inferior"
                      value={s.mediaBottomVignette}
                      min={0}
                      max={0.9}
                      step={0.02}
                      onChange={(v) => updateSection({ mediaBottomVignette: v })}
                    />
                  </div>
                  <div className={styles.grid3}>
                    <SliderField
                      label="Brillo"
                      value={s.mediaBrightness}
                      min={0.5}
                      max={1.3}
                      step={0.02}
                      onChange={(v) => updateSection({ mediaBrightness: v })}
                    />
                    <SliderField
                      label="Contraste"
                      value={s.mediaContrast}
                      min={0.8}
                      max={1.45}
                      step={0.02}
                      onChange={(v) => updateSection({ mediaContrast: v })}
                    />
                    <SliderField
                      label="Saturación"
                      value={s.mediaSaturate}
                      min={0.2}
                      max={1.6}
                      step={0.02}
                      onChange={(v) => updateSection({ mediaSaturate: v })}
                    />
                  </div>
                  <div className={styles.grid2}>
                    <label className={styles.controlRow}>
                      <span className={styles.controlHead}>Tipo fuente</span>
                      <select
                        className={styles.select}
                        value={s.mediaSourceType}
                        onChange={(e) =>
                          updateSection({
                            mediaSourceType: e.target.value as "image" | "video",
                          })
                        }
                      >
                        <option value="image">GIF / Imagen</option>
                        <option value="video">Video MP4/WebM</option>
                      </select>
                    </label>
                    <label className={styles.controlRow}>
                      <span className={styles.controlHead}>Ruta media</span>
                      <input
                        className={styles.input}
                        type="text"
                        value={s.mediaSrc}
                        onChange={(e) => updateSection({ mediaSrc: e.target.value })}
                      />
                    </label>
                  </div>
                </div>

                <div className={styles.group}>
                  <div className={styles.groupTitle}>
                    <span>Botón Header & Tarjeta Intro</span>
                  </div>
                  <div className={styles.grid2}>
                    <label className={styles.controlRow}>
                      <span className={styles.controlHead}>Variante Botón</span>
                      <select
                        className={styles.select}
                        value={s.ctaVariant}
                        onChange={(e) =>
                          updateSection({
                            ctaVariant: e.target.value as PortfolioButtonVariant,
                          })
                        }
                      >
                        {CTA_VARIANTS.map((v) => (
                          <option key={v} value={v}>
                            {v}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className={styles.controlRow}>
                      <span className={styles.controlHead}>Gradiente Cápsula</span>
                      <select
                        className={styles.select}
                        value={s.ctaGradient}
                        onChange={(e) =>
                          updateSection({ ctaGradient: e.target.value })
                        }
                      >
                        {GRADIENT_PRESETS.map((g) => (
                          <option key={g.label} value={g.value}>
                            {g.label}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                  <label className={styles.toggleRow}>
                    <span>Mostrar tarjeta vertical intro derecha</span>
                    <input
                      type="checkbox"
                      checked={s.showIntroCard}
                      onChange={(e) =>
                        updateSection({ showIntroCard: e.target.checked })
                      }
                    />
                  </label>
                  {s.showIntroCard && (
                    <>
                      <div className={styles.grid2}>
                        <SliderField
                          label="Ancho Tarjeta"
                          value={s.introCardWidth}
                          min={150}
                          max={280}
                          step={4}
                          unit="px"
                          onChange={(v) => updateSection({ introCardWidth: v })}
                        />
                        <SliderField
                          label="Alto GIF Vertical"
                          value={s.introCardMediaHeight}
                          min={96}
                          max={280}
                          step={4}
                          unit="px"
                          onChange={(v) =>
                            updateSection({ introCardMediaHeight: v })
                          }
                        />
                      </div>
                      <label className={styles.controlRow}>
                        <span className={styles.controlHead}>GIF en tarjeta</span>
                        <input
                          className={styles.input}
                          type="text"
                          value={s.introThumbSrc}
                          onChange={(e) =>
                            updateSection({ introThumbSrc: e.target.value })
                          }
                        />
                      </label>
                    </>
                  )}
                </div>
              </>
            )}

            {activeTab === "json" && (
              <div className={styles.group}>
                <div className={styles.groupTitle}>
                  <span>Layout JSON (Fase 2 · Purga a Producción)</span>
                </div>
                <textarea
                  className={styles.jsonBox}
                  readOnly
                  value={jsonPreview}
                  aria-label="JSON de configuración actual"
                />
              </div>
            )}
          </div>

          <div className={styles.panelFoot}>
            <span className={styles.shortcutHint}>Atajo: Ctrl + Shift + E</span>
            <button
              type="button"
              className={[styles.pillBtn, styles.pillBtnPrimary].join(" ")}
              onClick={handleCopyJson}
            >
              {copied ? "Copiado ✓" : "Copy Final Layout"}
            </button>
          </div>
        </div>
      )}

      <div className={styles.pillBar}>
        <span className={styles.pillStat}>
          <strong>{activeColumns}C</strong> · {viewportInfo.width}px
        </span>
        <button
          type="button"
          className={[
            styles.pillBtn,
            showDebugGrid ? styles.pillBtnActive : "",
          ].join(" ")}
          onClick={() => setShowDebugGrid(!showDebugGrid)}
        >
          Grid
        </button>
        <button
          type="button"
          className={[
            styles.pillBtn,
            showBaseline8 ? styles.pillBtnActive : "",
          ].join(" ")}
          onClick={() => setShowBaseline8(!showBaseline8)}
        >
          8px
        </button>
        <button
          type="button"
          className={[
            styles.pillBtn,
            showBlockBoxes ? styles.pillBtnActive : "",
          ].join(" ")}
          onClick={() => setShowBlockBoxes(!showBlockBoxes)}
        >
          Bloques
        </button>
        <button
          type="button"
          className={[
            styles.pillBtn,
            inspectorOpen ? styles.pillBtnActive : "",
          ].join(" ")}
          onClick={() => setInspectorOpen(!inspectorOpen)}
        >
          {inspectorOpen ? "Ocultar Panel" : "Live Editor"}
        </button>
        <button
          type="button"
          className={[styles.pillBtn, styles.pillBtnPrimary].join(" ")}
          onClick={handleCopyJson}
        >
          {copied ? "Copiado ✓" : "Copy JSON"}
        </button>
      </div>
    </aside>
  );
}
