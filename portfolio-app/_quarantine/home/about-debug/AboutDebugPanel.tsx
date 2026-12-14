"use client";

import { useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import {
  ABOUT_DEBUG_PRESETS,
  BODY_TOKEN_OPTIONS,
  CLOSING_TOKEN_OPTIONS,
  DISPLAY_TOKEN_OPTIONS,
  GUTTER_TOKEN_OPTIONS,
  META_TOKEN_OPTIONS,
  type AboutDebugConfig,
  type BlockAlignY,
  type BlockJustify,
  type BodyTokenKey,
  type ClosingTokenKey,
  type ColumnSpan,
  type DisplayTokenKey,
  type GutterTokenKey,
  type HeadlineColorPreset,
  type MetaTokenKey,
  type RowSpan,
  type TagColorPreset,
} from "./debugAboutConfig";
import styles from "./AboutDebugPanel.module.css";

// ==========================================
// 🧪 INICIALIZA: TEMPORARY DEBUG UI PANEL
// ==========================================

type DebugTab = "layout" | "tokens" | "angles" | "copy";

interface AboutDebugPanelProps {
  config: AboutDebugConfig;
  onChange: (next: AboutDebugConfig) => void;
  onReset: () => void;
}

interface ColumnMapProps {
  label: string;
  value: ColumnSpan;
  onChange: (next: ColumnSpan) => void;
}

function ColumnMap({ label, value, onChange }: ColumnMapProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const anchorColRef = useRef<number | null>(null);

  const getColumnFromPointer = (clientX: number): number => {
    const el = trackRef.current;
    if (!el) return value.start;
    const rect = el.getBoundingClientRect();
    const ratio = Math.max(
      0,
      Math.min(0.9999, (clientX - rect.left) / Math.max(1, rect.width))
    );
    return Math.min(12, Math.max(1, Math.floor(ratio * 12) + 1));
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const col = getColumnFromPointer(e.clientX);
    anchorColRef.current = col;
    onChange({ start: col, span: 1 });
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (anchorColRef.current === null) return;
    const current = getColumnFromPointer(e.clientX);
    const start = Math.min(anchorColRef.current, current);
    const end = Math.max(anchorColRef.current, current);
    onChange({ start, span: end - start + 1 });
  };

  const handlePointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    anchorColRef.current = null;
  };

  const endCol = Math.min(12, value.start + value.span - 1);

  return (
    <div className={styles.colMapWrap}>
      <div className={styles.sliderTop}>
        <span className={styles.controlLabel}>{label}</span>
        <span className={styles.valueBadge}>
          col {value.start} → {endCol} ({value.span})
        </span>
      </div>
      <div
        ref={trackRef}
        className={styles.colMapCells}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        title="Arrastra para elegir columnas de inicio y fin"
      >
        {Array.from({ length: 12 }, (_, idx) => {
          const col = idx + 1;
          const filled = col >= value.start && col <= endCol;
          return (
            <span
              key={col}
              className={styles.colCell}
              data-filled={filled ? "true" : "false"}
            />
          );
        })}
      </div>
    </div>
  );
}

interface RowMapProps {
  label: string;
  value: RowSpan;
  onChange: (next: RowSpan) => void;
}

function RowMap({ label, value, onChange }: RowMapProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const anchorRowRef = useRef<number | null>(null);

  const getRowFromPointer = (clientX: number): number => {
    const el = trackRef.current;
    if (!el) return value.start;
    const rect = el.getBoundingClientRect();
    const ratio = Math.max(
      0,
      Math.min(0.9999, (clientX - rect.left) / Math.max(1, rect.width))
    );
    return Math.min(6, Math.max(1, Math.floor(ratio * 6) + 1));
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const row = getRowFromPointer(e.clientX);
    anchorRowRef.current = row;
    onChange({ start: row, span: 1 });
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (anchorRowRef.current === null) return;
    const current = getRowFromPointer(e.clientX);
    const start = Math.min(anchorRowRef.current, current);
    const end = Math.max(anchorRowRef.current, current);
    onChange({ start, span: end - start + 1 });
  };

  const handlePointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    anchorRowRef.current = null;
  };

  const endRow = Math.min(6, value.start + value.span - 1);

  return (
    <div className={styles.colMapWrap}>
      <div className={styles.sliderTop}>
        <span className={styles.controlLabel}>{label}</span>
        <span className={styles.valueBadge}>
          fila {value.start} → {endRow} ({value.span})
        </span>
      </div>
      <div
        ref={trackRef}
        className={styles.rowMapCells}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        title="Arrastra para elegir filas verticales (F1..F6)"
      >
        {Array.from({ length: 6 }, (_, idx) => {
          const row = idx + 1;
          const filled = row >= value.start && row <= endRow;
          return (
            <span
              key={row}
              className={styles.rowCell}
              data-filled={filled ? "true" : "false"}
            >
              F{row}
            </span>
          );
        })}
      </div>
    </div>
  );
}

interface AlignYControlProps {
  label: string;
  value: BlockAlignY;
  onChange: (next: BlockAlignY) => void;
}

function AlignYControl({ label, value, onChange }: AlignYControlProps) {
  return (
    <div className={styles.sliderWrap}>
      <span className={styles.controlLabel}>{label}</span>
      <div className={styles.segmented}>
        {(
          [
            ["start", "⤒ Arriba"],
            ["center", "⇳ Centro"],
            ["end", "⤓ Abajo"],
          ] as const
        ).map(([val, lbl]) => (
          <button
            key={val}
            type="button"
            className={styles.segBtn}
            data-active={value === val ? "true" : "false"}
            onClick={() => onChange(val)}
          >
            {lbl}
          </button>
        ))}
      </div>
    </div>
  );
}

interface AlignControlProps {
  label: string;
  value: BlockJustify;
  onChange: (next: BlockJustify) => void;
}

function AlignControl({ label, value, onChange }: AlignControlProps) {
  return (
    <div className={styles.sliderWrap}>
      <span className={styles.controlLabel}>{label}</span>
      <div className={styles.segmented}>
        {(
          [
            ["start", "⫷ Izq"],
            ["center", "⫶ Centro"],
            ["end", "⫸ Der"],
          ] as const
        ).map(([val, lbl]) => (
          <button
            key={val}
            type="button"
            className={styles.segBtn}
            data-active={value === val ? "true" : "false"}
            onClick={() => onChange(val)}
          >
            {lbl}
          </button>
        ))}
      </div>
    </div>
  );
}

interface SliderControlProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit?: string;
  onChange: (next: number) => void;
}

function SliderControl({
  label,
  value,
  min,
  max,
  step,
  unit = "",
  onChange,
}: SliderControlProps) {
  return (
    <div className={styles.sliderWrap}>
      <div className={styles.sliderTop}>
        <span className={styles.controlLabel}>{label}</span>
        <span className={styles.valueBadge}>
          {Number.isInteger(step) ? value : value.toFixed(2)}
          {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className={styles.rangeInput}
      />
    </div>
  );
}

interface ToggleControlProps {
  label: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}

function ToggleControl({ label, checked, onChange }: ToggleControlProps) {
  return (
    <label className={styles.toggleRow}>
      <span className={styles.controlLabel}>{label}</span>
      <span
        className={styles.toggleTrack}
        data-checked={checked ? "true" : "false"}
      >
        <span className={styles.toggleThumb} />
      </span>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        style={{ display: "none" }}
      />
    </label>
  );
}

async function copyTextSafe(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }

  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "true");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}

export function AboutDebugPanel({
  config,
  onChange,
  onReset,
}: AboutDebugPanelProps) {
  const [__dbgOpen, __setDbgOpen] = useState(false);
  const [__dbgTab, __setDbgTab] = useState<DebugTab>("layout");
  const [__dbgSnapshotA, __setDbgSnapshotA] = useState<AboutDebugConfig | null>(
    null
  );
  const [__dbgComparingA, __setDbgComparingA] = useState(false);
  const [__dbgLiveBeforeA, __setDbgLiveBeforeA] =
    useState<AboutDebugConfig | null>(null);
  const [__dbgCopyStatus, __setDbgCopyStatus] = useState<
    "idle" | "copied" | "fallback"
  >("idle");
  const [__dbgFallbackText, __setDbgFallbackText] = useState("");

  const update = <K extends keyof AboutDebugConfig>(
    key: K,
    value: AboutDebugConfig[K]
  ) => {
    __setDbgComparingA(false);
    onChange({ ...config, [key]: value });
  };

  const handleSaveA = () => {
    __setDbgSnapshotA(config);
    __setDbgComparingA(false);
  };

  const handleToggleAB = () => {
    if (!__dbgSnapshotA) return;
    if (!__dbgComparingA) {
      __setDbgLiveBeforeA(config);
      __setDbgComparingA(true);
      onChange(__dbgSnapshotA);
    } else {
      __setDbgComparingA(false);
      if (__dbgLiveBeforeA) {
        onChange(__dbgLiveBeforeA);
      }
    }
  };

  const handleCopyConfig = async () => {
    const exportPayload = {
      tokens: {
        display: `text-${config.displayToken}`,
        body: `text-${config.bodyToken}`,
        closing: `text-${config.closingToken}`,
        meta: `text-${config.metaToken}`,
        gutter: `--spacing-fluid-${config.gutterToken}`,
      },
      rows: {
        topMeta: `${config.topMetaRow.start} / span ${config.topMetaRow.span}`,
        word1: `${config.word1Row.start} / span ${config.word1Row.span}`,
        center: `${config.centerRow.start} / span ${config.centerRow.span}`,
        word2: `${config.word2Row.start} / span ${config.word2Row.span}`,
        word3: `${config.word3Row.start} / span ${config.word3Row.span}`,
        word4: `${config.word4Row.start} / span ${config.word4Row.span}`,
        closing: `${config.closingRow.start} / span ${config.closingRow.span}`,
      },
      columns: {
        word1: `${config.word1Col.start} / span ${config.word1Col.span}`,
        center: `${config.centerCol.start} / span ${config.centerCol.span}`,
        word2: `${config.word2Col.start} / span ${config.word2Col.span}`,
        word3: `${config.word3Col.start} / span ${config.word3Col.span}`,
        word4: `${config.word4Col.start} / span ${config.word4Col.span}`,
        closing: `${config.closingCol.start} / span ${config.closingCol.span}`,
      },
      config,
    };

    const json = JSON.stringify(exportPayload, null, 2);
    const ok = await copyTextSafe(json);
    if (ok) {
      __setDbgCopyStatus("copied");
      __setDbgFallbackText("");
      window.setTimeout(() => __setDbgCopyStatus("idle"), 2000);
    } else {
      __setDbgCopyStatus("fallback");
      __setDbgFallbackText(json);
    }
  };

  const activePresetName =
    Object.entries(ABOUT_DEBUG_PRESETS).find(
      ([, preset]) =>
        preset.displayToken === config.displayToken &&
        preset.headlineBlendMode === config.headlineBlendMode &&
        preset.centerCol.start === config.centerCol.start &&
        preset.word2Col.start === config.word2Col.start
    )?.[0] ?? "";

  return (
    <>
      {config.showGrid && (
        <>
          <div className={styles.gridVisualizer} aria-hidden="true">
            {Array.from({ length: 12 }, (_, i) => (
              <div key={i} className={styles.gridColGuide}>
                C{i + 1}
              </div>
            ))}
          </div>
          <div className={styles.rowVisualizer} aria-hidden="true">
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} className={styles.rowGuideBand}>
                F{i + 1}
              </div>
            ))}
          </div>
        </>
      )}

      {!__dbgOpen && (
        <button
          type="button"
          className={styles.triggerBtn}
          onClick={() => __setDbgOpen(true)}
          aria-label="Abrir inspector visual de Sobre mí"
        >
          ◧ Sobre mí
        </button>
      )}

      {__dbgOpen && (
        <aside
          className={styles.drawer}
          aria-label="Debug Panel Architect — Sobre mí"
        >
          <div className={styles.drawerHeader}>
            <div className={styles.headerMeta}>
              <span className={styles.headerEyebrow}>DEBUG · SOLO DEV</span>
              <span className={styles.headerTitle}>Sobre mí (#about)</span>
            </div>

            <div className={styles.headerActions}>
              <button
                type="button"
                className={styles.abBtn}
                onClick={handleSaveA}
                title="Guardar estado actual como referencia A"
              >
                Guardar A
              </button>
              {__dbgSnapshotA && (
                <button
                  type="button"
                  className={styles.abBtn}
                  data-active={__dbgComparingA ? "true" : "false"}
                  onClick={handleToggleAB}
                >
                  {__dbgComparingA ? "Viendo A" : "Ver A ↔"}
                </button>
              )}
              <button
                type="button"
                className={styles.closeBtn}
                onClick={() => __setDbgOpen(false)}
                aria-label="Cerrar panel"
              >
                ✕
              </button>
            </div>
          </div>

          <div className={styles.tabsBar}>
            {(
              [
                ["layout", "Layout"],
                ["tokens", "Tokens"],
                ["angles", "Ángulos"],
                ["copy", "Textos"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                className={styles.tabBtn}
                data-active={__dbgTab === id ? "true" : "false"}
                onClick={() => __setDbgTab(id)}
              >
                {label}
              </button>
            ))}
          </div>

          <div className={styles.scrollBody}>
            {__dbgTab === "layout" && (
              <>
                <div className={styles.groupCard}>
                  <div className={styles.groupHeader}>
                    <span className={styles.groupTitle}>Presets</span>
                  </div>
                  <div className={styles.presetGrid}>
                    {Object.entries(ABOUT_DEBUG_PRESETS).map(
                      ([name, preset]) => (
                        <button
                          key={name}
                          type="button"
                          className={styles.presetBtn}
                          data-active={
                            activePresetName === name ? "true" : "false"
                          }
                          onClick={() => onChange(preset)}
                        >
                          {name}
                        </button>
                      )
                    )}
                  </div>
                </div>

                <div className={styles.groupCard}>
                  <div className={styles.groupHeader}>
                    <span className={styles.groupTitle}>Guías & Control</span>
                  </div>
                  <ToggleControl
                    label="Retícula 12 col × 6 filas"
                    checked={config.showGrid}
                    onChange={(v) => update("showGrid", v)}
                  />
                  <ToggleControl
                    label="Contornos X-Ray por bloque"
                    checked={config.showXray}
                    onChange={(v) => update("showXray", v)}
                  />
                  <ToggleControl
                    label="Congelar movimiento"
                    checked={config.freezeMotion}
                    onChange={(v) => update("freezeMotion", v)}
                  />
                </div>

                <div className={styles.groupCard}>
                  <div className={styles.groupHeader}>
                    <span className={styles.groupTitle}>
                      Filas (Rows F1–F6) & Alineación Vertical
                    </span>
                    <span className={styles.newAngleChip}>ángulo nuevo</span>
                  </div>
                  <RowMap
                    label="Fila sup. metadatos"
                    value={config.topMetaRow}
                    onChange={(v) => update("topMetaRow", v)}
                  />
                  <AlignYControl
                    label="Anclaje vertical metadatos"
                    value={config.topMetaAlignY}
                    onChange={(v) => update("topMetaAlignY", v)}
                  />
                  <RowMap
                    label={`1ª Palabra (${config.word1})`}
                    value={config.word1Row}
                    onChange={(v) => update("word1Row", v)}
                  />
                  <AlignYControl
                    label={`Anclaje vertical (${config.word1})`}
                    value={config.word1AlignY}
                    onChange={(v) => update("word1AlignY", v)}
                  />
                  <RowMap
                    label="Historia (2 columnas)"
                    value={config.centerRow}
                    onChange={(v) => update("centerRow", v)}
                  />
                  <AlignYControl
                    label="Anclaje vertical historia"
                    value={config.centerAlignY}
                    onChange={(v) => update("centerAlignY", v)}
                  />
                  <RowMap
                    label={`2ª Palabra (${config.word2})`}
                    value={config.word2Row}
                    onChange={(v) => update("word2Row", v)}
                  />
                  <AlignYControl
                    label={`Anclaje vertical (${config.word2})`}
                    value={config.word2AlignY}
                    onChange={(v) => update("word2AlignY", v)}
                  />
                  <RowMap
                    label={`3ª Palabra (${config.word3})`}
                    value={config.word3Row}
                    onChange={(v) => update("word3Row", v)}
                  />
                  <AlignYControl
                    label={`Anclaje vertical (${config.word3})`}
                    value={config.word3AlignY}
                    onChange={(v) => update("word3AlignY", v)}
                  />
                  <RowMap
                    label={`4ª Palabra (${config.word4})`}
                    value={config.word4Row}
                    onChange={(v) => update("word4Row", v)}
                  />
                  <AlignYControl
                    label={`Anclaje vertical (${config.word4})`}
                    value={config.word4AlignY}
                    onChange={(v) => update("word4AlignY", v)}
                  />
                  <RowMap
                    label="Cierre (Directo...)"
                    value={config.closingRow}
                    onChange={(v) => update("closingRow", v)}
                  />
                  <AlignYControl
                    label="Anclaje vertical cierre"
                    value={config.closingAlignY}
                    onChange={(v) => update("closingAlignY", v)}
                  />
                </div>

                <div className={styles.groupCard}>
                  <div className={styles.groupHeader}>
                    <span className={styles.groupTitle}>
                      Mapa 12 Columnas (arrastra)
                    </span>
                  </div>
                  <ColumnMap
                    label={`1ª Palabra (${config.word1})`}
                    value={config.word1Col}
                    onChange={(v) => update("word1Col", v)}
                  />
                  <AlignControl
                    label={`Alineación (${config.word1})`}
                    value={config.word1Align}
                    onChange={(v) => update("word1Align", v)}
                  />
                  <ColumnMap
                    label="Historia (2 columnas)"
                    value={config.centerCol}
                    onChange={(v) => update("centerCol", v)}
                  />
                  <ColumnMap
                    label={`2ª Palabra (${config.word2})`}
                    value={config.word2Col}
                    onChange={(v) => update("word2Col", v)}
                  />
                  <AlignControl
                    label={`Alineación (${config.word2})`}
                    value={config.word2Align}
                    onChange={(v) => update("word2Align", v)}
                  />
                  <ColumnMap
                    label={`3ª Palabra (${config.word3})`}
                    value={config.word3Col}
                    onChange={(v) => update("word3Col", v)}
                  />
                  <AlignControl
                    label={`Alineación (${config.word3})`}
                    value={config.word3Align}
                    onChange={(v) => update("word3Align", v)}
                  />
                  <ColumnMap
                    label={`4ª Palabra (${config.word4})`}
                    value={config.word4Col}
                    onChange={(v) => update("word4Col", v)}
                  />
                  <AlignControl
                    label={`Alineación (${config.word4})`}
                    value={config.word4Align}
                    onChange={(v) => update("word4Align", v)}
                  />
                  <ColumnMap
                    label="Cierre (Directo...)"
                    value={config.closingCol}
                    onChange={(v) => update("closingCol", v)}
                  />
                </div>

                <div className={styles.groupCard}>
                  <div className={styles.groupHeader}>
                    <span className={styles.groupTitle}>
                      Mover Vertical (↑ ↓) & X Individual
                    </span>
                  </div>
                  <SliderControl
                    label="Fila superior (Y)"
                    value={config.topMetaOffsetYRem}
                    min={-4}
                    max={8}
                    step={0.25}
                    unit="rem"
                    onChange={(v) => update("topMetaOffsetYRem", v)}
                  />
                  <SliderControl
                    label={`${config.word1} (↑ ↓)`}
                    value={config.word1OffsetYRem}
                    min={-12}
                    max={14}
                    step={0.25}
                    unit="rem"
                    onChange={(v) => update("word1OffsetYRem", v)}
                  />
                  <SliderControl
                    label={`${config.word1} (← →)`}
                    value={config.word1OffsetXPct}
                    min={-40}
                    max={40}
                    step={0.5}
                    unit="%"
                    onChange={(v) => update("word1OffsetXPct", v)}
                  />
                  <SliderControl
                    label={`${config.word2} (↑ ↓)`}
                    value={config.word2OffsetYRem}
                    min={-12}
                    max={14}
                    step={0.25}
                    unit="rem"
                    onChange={(v) => update("word2OffsetYRem", v)}
                  />
                  <SliderControl
                    label={`${config.word2} (← →)`}
                    value={config.word2OffsetXPct}
                    min={-40}
                    max={40}
                    step={0.5}
                    unit="%"
                    onChange={(v) => update("word2OffsetXPct", v)}
                  />
                  <SliderControl
                    label={`${config.word3} (↑ ↓)`}
                    value={config.word3OffsetYRem}
                    min={-14}
                    max={16}
                    step={0.25}
                    unit="rem"
                    onChange={(v) => update("word3OffsetYRem", v)}
                  />
                  <SliderControl
                    label={`${config.word3} (← →)`}
                    value={config.word3OffsetXPct}
                    min={-40}
                    max={40}
                    step={0.5}
                    unit="%"
                    onChange={(v) => update("word3OffsetXPct", v)}
                  />
                  <SliderControl
                    label={`${config.word4} (↑ ↓)`}
                    value={config.word4OffsetYRem}
                    min={-14}
                    max={16}
                    step={0.25}
                    unit="rem"
                    onChange={(v) => update("word4OffsetYRem", v)}
                  />
                  <SliderControl
                    label={`${config.word4} (← →)`}
                    value={config.word4OffsetXPct}
                    min={-40}
                    max={40}
                    step={0.5}
                    unit="%"
                    onChange={(v) => update("word4OffsetXPct", v)}
                  />
                  <SliderControl
                    label="Historia 2 cols (↑ ↓)"
                    value={config.centerTopRem}
                    min={-8}
                    max={14}
                    step={0.25}
                    unit="rem"
                    onChange={(v) => update("centerTopRem", v)}
                  />
                  <SliderControl
                    label="Historia 2 cols (← →)"
                    value={config.centerOffsetXPct}
                    min={-25}
                    max={25}
                    step={0.5}
                    unit="%"
                    onChange={(v) => update("centerOffsetXPct", v)}
                  />
                  <SliderControl
                    label="Cierre (↑ ↓)"
                    value={config.closingOffsetYRem}
                    min={-16}
                    max={10}
                    step={0.25}
                    unit="rem"
                    onChange={(v) => update("closingOffsetYRem", v)}
                  />
                  <SliderControl
                    label="Cierre (← →)"
                    value={config.closingOffsetXPct}
                    min={-30}
                    max={30}
                    step={0.5}
                    unit="%"
                    onChange={(v) => update("closingOffsetXPct", v)}
                  />
                </div>

                <div className={styles.groupCard}>
                  <div className={styles.groupHeader}>
                    <span className={styles.groupTitle}>
                      Ritmo Global & Bloques
                    </span>
                  </div>
                  <SliderControl
                    label="Alto de sección"
                    value={config.sectionHeightSvh}
                    min={75}
                    max={135}
                    step={1}
                    unit="svh"
                    onChange={(v) => update("sectionHeightSvh", v)}
                  />
                  <SliderControl
                    label="Padding superior sección"
                    value={config.sectionTopPaddingSvh}
                    min={4}
                    max={18}
                    step={0.5}
                    unit="svh"
                    onChange={(v) => update("sectionTopPaddingSvh", v)}
                  />
                  <SliderControl
                    label="Ancho bloque historia"
                    value={config.centerMaxCh}
                    min={24}
                    max={76}
                    step={1}
                    unit="ch"
                    onChange={(v) => update("centerMaxCh", v)}
                  />
                  <SliderControl
                    label="Gap entre 2 columnas historia"
                    value={config.centerGapRem}
                    min={0.5}
                    max={4}
                    step={0.1}
                    unit="rem"
                    onChange={(v) => update("centerGapRem", v)}
                  />
                  <SliderControl
                    label="Gap líneas de cierre"
                    value={config.closingGapRem}
                    min={0}
                    max={1}
                    step={0.05}
                    unit="rem"
                    onChange={(v) => update("closingGapRem", v)}
                  />
                  <SliderControl
                    label="Z-Index bloque historia"
                    value={config.centerZIndex}
                    min={1}
                    max={8}
                    step={1}
                    onChange={(v) => update("centerZIndex", v)}
                  />
                </div>

                <div className={styles.groupCard}>
                  <div className={styles.groupHeader}>
                    <span className={styles.groupTitle}>
                      Retrato & Fondo (↑ ↓ / ← →)
                    </span>
                  </div>
                  <SliderControl
                    label="Subir / bajar retrato"
                    value={config.portraitBottomRem}
                    min={-14}
                    max={14}
                    step={0.25}
                    unit="rem"
                    onChange={(v) => update("portraitBottomRem", v)}
                  />
                  <SliderControl
                    label="Altura retrato"
                    value={config.portraitHeightSvh}
                    min={45}
                    max={105}
                    step={1}
                    unit="svh"
                    onChange={(v) => update("portraitHeightSvh", v)}
                  />
                  <SliderControl
                    label="Zoom retrato"
                    value={config.portraitScale}
                    min={0.7}
                    max={1.45}
                    step={0.02}
                    unit="×"
                    onChange={(v) => update("portraitScale", v)}
                  />
                  <SliderControl
                    label="Ancho máximo retrato"
                    value={config.portraitWidthVw}
                    min={50}
                    max={120}
                    step={1}
                    unit="vw"
                    onChange={(v) => update("portraitWidthVw", v)}
                  />
                  <SliderControl
                    label="Desplazamiento X retrato"
                    value={config.portraitOffsetXPct}
                    min={-25}
                    max={25}
                    step={0.5}
                    unit="%"
                    onChange={(v) => update("portraitOffsetXPct", v)}
                  />
                  <SliderControl
                    label="Zoom fondo"
                    value={config.bgScale}
                    min={1}
                    max={1.35}
                    step={0.02}
                    unit="×"
                    onChange={(v) => update("bgScale", v)}
                  />
                  <SliderControl
                    label="Posición X fondo"
                    value={config.bgPosXPct}
                    min={0}
                    max={100}
                    step={1}
                    unit="%"
                    onChange={(v) => update("bgPosXPct", v)}
                  />
                  <SliderControl
                    label="Posición Y fondo"
                    value={config.bgPosYPct}
                    min={0}
                    max={100}
                    step={1}
                    unit="%"
                    onChange={(v) => update("bgPosYPct", v)}
                  />
                </div>
              </>
            )}

            {__dbgTab === "tokens" && (
              <>
                <div className={styles.groupCard}>
                  <div className={styles.groupHeader}>
                    <span className={styles.groupTitle}>Gutter DS (Dark fijo)</span>
                  </div>
                  <label className={styles.controlLabel}>
                    Gutter lateral (padding-inline)
                  </label>
                  <select
                    className={styles.selectInput}
                    value={config.gutterToken}
                    onChange={(e) =>
                      update("gutterToken", e.target.value as GutterTokenKey)
                    }
                  >
                    {GUTTER_TOKEN_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className={styles.groupCard}>
                  <div className={styles.groupHeader}>
                    <span className={styles.groupTitle}>
                      Tokens Tipográficos DS
                    </span>
                  </div>

                  <label className={styles.controlLabel}>
                    Titular gigante (Harmera)
                  </label>
                  <select
                    className={styles.selectInput}
                    value={config.displayToken}
                    onChange={(e) =>
                      update("displayToken", e.target.value as DisplayTokenKey)
                    }
                  >
                    {DISPLAY_TOKEN_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <SliderControl
                    label="Multiplicador tamaño titular"
                    value={config.displayScale}
                    min={0.55}
                    max={1.45}
                    step={0.02}
                    unit="×"
                    onChange={(v) => update("displayScale", v)}
                  />
                  <SliderControl
                    label="Interlineado titular"
                    value={config.displayLineHeight}
                    min={0.72}
                    max={1.15}
                    step={0.01}
                    onChange={(v) => update("displayLineHeight", v)}
                  />
                  <SliderControl
                    label="Tracking letras titular"
                    value={config.displayLetterSpacingEm}
                    min={-0.04}
                    max={0.12}
                    step={0.005}
                    unit="em"
                    onChange={(v) => update("displayLetterSpacingEm", v)}
                  />

                  <label className={styles.controlLabel}>
                    Párrafos historia (Poppins)
                  </label>
                  <select
                    className={styles.selectInput}
                    value={config.bodyToken}
                    onChange={(e) =>
                      update("bodyToken", e.target.value as BodyTokenKey)
                    }
                  >
                    {BODY_TOKEN_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <label className={styles.controlLabel}>
                    Peso párrafos historia
                  </label>
                  <div className={styles.segmented}>
                    {([300, 400, 500] as const).map((w) => (
                      <button
                        key={w}
                        type="button"
                        className={styles.segBtn}
                        data-active={config.bodyWeight === w ? "true" : "false"}
                        onClick={() => update("bodyWeight", w)}
                      >
                        {w}
                      </button>
                    ))}
                  </div>

                  <label className={styles.controlLabel}>
                    Cierre (Directo...)
                  </label>
                  <select
                    className={styles.selectInput}
                    value={config.closingToken}
                    onChange={(e) =>
                      update("closingToken", e.target.value as ClosingTokenKey)
                    }
                  >
                    {CLOSING_TOKEN_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>

                  <label className={styles.controlLabel}>
                    Fila superior de metadatos
                  </label>
                  <select
                    className={styles.selectInput}
                    value={config.metaToken}
                    onChange={(e) =>
                      update("metaToken", e.target.value as MetaTokenKey)
                    }
                  >
                    {META_TOKEN_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className={styles.groupCard}>
                  <div className={styles.groupHeader}>
                    <span className={styles.groupTitle}>
                      Colores Semánticos DS
                    </span>
                  </div>

                  <label className={styles.controlLabel}>
                    Color del titular gigante
                  </label>
                  <select
                    className={styles.selectInput}
                    value={config.headlineColor}
                    onChange={(e) =>
                      update(
                        "headlineColor",
                        e.target.value as HeadlineColorPreset
                      )
                    }
                  >
                    <option value="warm-amber-mix">
                      Crema + Ámbar (actual)
                    </option>
                    <option value="cream-primary">
                      --color-text-primary (#F3E9CC)
                    </option>
                    <option value="brand-yellow">
                      --color-brand-yellow (#F2CC5C)
                    </option>
                    <option value="brand-blue">
                      --color-brand-blue (#91AEFF)
                    </option>
                    <option value="pure-white">
                      --color-text-white-100 (#FFFFFF)
                    </option>
                  </select>

                  <label className={styles.controlLabel}>
                    Color de etiqueta superior (04)
                  </label>
                  <select
                    className={styles.selectInput}
                    value={config.tagColor}
                    onChange={(e) =>
                      update("tagColor", e.target.value as TagColorPreset)
                    }
                  >
                    <option value="brand-blue">--color-brand-blue</option>
                    <option value="brand-yellow">--color-brand-yellow</option>
                    <option value="cream-primary">--color-text-primary</option>
                    <option value="text-muted">--color-text-muted</option>
                  </select>
                </div>
              </>
            )}

            {__dbgTab === "angles" && (
              <>
                <div className={styles.groupCard}>
                  <div className={styles.groupHeader}>
                    <span className={styles.groupTitle}>
                      Proyección & Fusión Z
                    </span>
                    <span className={styles.newAngleChip}>ángulo nuevo</span>
                  </div>

                  <label className={styles.controlLabel}>
                    Modo de fusión en letras (mix-blend-mode)
                  </label>
                  <div className={styles.segmented}>
                    {(
                      ["normal", "screen", "overlay", "plus-lighter"] as const
                    ).map((bm) => (
                      <button
                        key={bm}
                        type="button"
                        className={styles.segBtn}
                        data-active={
                          config.headlineBlendMode === bm ? "true" : "false"
                        }
                        onClick={() => update("headlineBlendMode", bm)}
                      >
                        {bm === "plus-lighter" ? "add" : bm}
                      </button>
                    ))}
                  </div>

                  <SliderControl
                    label="Opacidad letras gigantes"
                    value={config.headlineOpacity}
                    min={0.25}
                    max={1}
                    step={0.02}
                    onChange={(v) => update("headlineOpacity", v)}
                  />

                  <ToggleControl
                    label="Retrato delante de las letras"
                    checked={config.portraitInFront}
                    onChange={(v) => update("portraitInFront", v)}
                  />
                </div>

                <div className={styles.groupCard}>
                  <div className={styles.groupHeader}>
                    <span className={styles.groupTitle}>
                      Óptica del Retrato & Velo
                    </span>
                    <span className={styles.newAngleChip}>ángulo nuevo</span>
                  </div>
                  <SliderControl
                    label="Brillo retrato"
                    value={config.portraitBrightness}
                    min={0.75}
                    max={1.25}
                    step={0.02}
                    onChange={(v) => update("portraitBrightness", v)}
                  />
                  <SliderControl
                    label="Contraste retrato"
                    value={config.portraitContrast}
                    min={0.85}
                    max={1.3}
                    step={0.02}
                    onChange={(v) => update("portraitContrast", v)}
                  />
                  <SliderControl
                    label="Viñeta superior/inferior"
                    value={config.vignetteOpacity}
                    min={0}
                    max={0.9}
                    step={0.02}
                    onChange={(v) => update("vignetteOpacity", v)}
                  />
                </div>

                <div className={styles.groupCard}>
                  <div className={styles.groupHeader}>
                    <span className={styles.groupTitle}>
                      Profundidad Scroll & Cursor
                    </span>
                  </div>
                  <SliderControl
                    label="Fuerza parallax scroll"
                    value={config.parallaxStrength}
                    min={0}
                    max={2}
                    step={0.1}
                    unit="×"
                    onChange={(v) => update("parallaxStrength", v)}
                  />
                  <SliderControl
                    label="Separación 3D al cursor"
                    value={config.cursorDepthStrength}
                    min={0}
                    max={2.5}
                    step={0.1}
                    unit="×"
                    onChange={(v) => update("cursorDepthStrength", v)}
                  />
                </div>
              </>
            )}

            {__dbgTab === "copy" && (
              <>
                <div className={styles.groupCard}>
                  <div className={styles.groupHeader}>
                    <span className={styles.groupTitle}>
                      4 Palabras Monumentales
                    </span>
                  </div>
                  <label className={styles.controlLabel}>1ª Palabra</label>
                  <input
                    className={styles.textInput}
                    value={config.word1}
                    onChange={(e) => update("word1", e.target.value)}
                  />
                  <label className={styles.controlLabel}>2ª Palabra</label>
                  <input
                    className={styles.textInput}
                    value={config.word2}
                    onChange={(e) => update("word2", e.target.value)}
                  />
                  <label className={styles.controlLabel}>3ª Palabra</label>
                  <input
                    className={styles.textInput}
                    value={config.word3}
                    onChange={(e) => update("word3", e.target.value)}
                  />
                  <label className={styles.controlLabel}>4ª Palabra</label>
                  <input
                    className={styles.textInput}
                    value={config.word4}
                    onChange={(e) => update("word4", e.target.value)}
                  />
                </div>

                <div className={styles.groupCard}>
                  <div className={styles.groupHeader}>
                    <span className={styles.groupTitle}>
                      Historia (2 Columnas)
                    </span>
                  </div>
                  <label className={styles.controlLabel}>
                    Columna 1 (Origen)
                  </label>
                  <textarea
                    rows={4}
                    className={styles.textareaInput}
                    value={config.storyCol1}
                    onChange={(e) => update("storyCol1", e.target.value)}
                  />
                  <label className={styles.controlLabel}>
                    Columna 2 (Enfoque actual)
                  </label>
                  <textarea
                    rows={4}
                    className={styles.textareaInput}
                    value={config.storyCol2}
                    onChange={(e) => update("storyCol2", e.target.value)}
                  />
                </div>

                <div className={styles.groupCard}>
                  <div className={styles.groupHeader}>
                    <span className={styles.groupTitle}>
                      Cierre (Directo...)
                    </span>
                  </div>
                  {config.closingLines.map((line, idx) => (
                    <input
                      key={idx}
                      className={styles.textInput}
                      value={line}
                      onChange={(e) => {
                        const next: [string, string, string] = [
                          ...config.closingLines,
                        ] as [string, string, string];
                        next[idx] = e.target.value;
                        update("closingLines", next);
                      }}
                    />
                  ))}
                </div>
              </>
            )}
          </div>

          <div className={styles.drawerFooter}>
            {__dbgCopyStatus === "fallback" && __dbgFallbackText && (
              <textarea
                readOnly
                className={styles.fallbackJson}
                value={__dbgFallbackText}
                onFocus={(e) => e.currentTarget.select()}
              />
            )}
            <div className={styles.footerBtnRow}>
              <button
                type="button"
                className={styles.resetBtn}
                onClick={() => {
                  __setDbgComparingA(false);
                  onReset();
                }}
              >
                Reset
              </button>
              <button
                type="button"
                className={styles.copyBtn}
                onClick={handleCopyConfig}
              >
                {__dbgCopyStatus === "copied"
                  ? "✓ Copiado"
                  : __dbgCopyStatus === "fallback"
                    ? "Copia manual ↑"
                    : "Copiar configuración"}
              </button>
            </div>
          </div>
        </aside>
      )}
    </>
  );
}

// ==========================================
// 🛑 TERMINA: TEMPORARY DEBUG UI PANEL
// ==========================================
