"use client";

import { useEffect, useMemo, useState } from "react";
import type { CSSProperties } from "react";
import styles from "./DesignSystemExperience.module.css";

type Token = {
  $type?: string;
  $value?: unknown;
  $description?: string;
  [key: string]: unknown;
};
type TokenTree = Record<string, unknown>;
type FlatToken = { path: string[]; token: Token; value: unknown };
type ThemeName = "light" | "dark";

function isToken(node: unknown): node is Token {
  return typeof node === "object" && node !== null && "$value" in node;
}

function flatten(node: TokenTree, path: string[] = []): FlatToken[] {
  return Object.entries(node).flatMap(([key, value]) => {
    if (key.startsWith("$")) return [];
    const nextPath = [...path, key];
    if (isToken(value)) return [{ path: nextPath, token: value, value: value.$value }];
    return flatten(value as TokenTree, nextPath);
  });
}

function tokenLabel(path: string[]) {
  return path.join(" / ").replaceAll("-", " ");
}

function tokenText(value: unknown): string {
  if (typeof value === "string" || typeof value === "number") return String(value);
  if (Array.isArray(value)) return value.join(", ");
  if (typeof value === "object" && value !== null) {
    if ("hex" in value && typeof value.hex === "string") return value.hex;
    return JSON.stringify(value);
  }
  return "—";
}

function colorValue(value: unknown): string | undefined {
  if (typeof value === "object" && value !== null && "hex" in value && typeof value.hex === "string") return value.hex;
  return undefined;
}

function cssName(path: string[]) {
  return path
    .join("-")
    .replace(/([a-z\d])([A-Z])/g, "$1-$2")
    .replace(/[^a-zA-Z\d-]/g, "-")
    .toLowerCase();
}

function cssVars(tree: TokenTree, prefix: string): CSSProperties {
  const flat = flatten(tree);
  const byPath = new Map(flat.map(({ path, value }) => [path.join("."), value]));
  const resolveRef = (raw: string | number) => {
    if (typeof raw !== "string") return raw;
    const match = raw.match(/^\{([^}]+)\}$/);
    const resolved = match ? byPath.get(match[1]) : undefined;
    return typeof resolved === "string" || typeof resolved === "number" ? resolved : raw;
  };
  const vars: Record<string, string | number> = {};
  for (const { path, value } of flat) {
    const name = `${prefix ? `${prefix}-` : ""}${cssName(path)}`;
    const color = colorValue(value);
    if (color) vars[`--${name}`] = color;
    else if (typeof value === "string" || typeof value === "number") vars[`--${name}`] = value;
    else if (Array.isArray(value) && value.every((part) => typeof part === "number")) {
      vars[`--${name}`] = `cubic-bezier(${value.join(", ")})`;
    } else if (typeof value === "object" && value !== null) {
      const properties = value as Record<string, unknown>;
      for (const key of ["fontSize", "fontWeight", "lineHeight", "letterSpacing"]) {
        if (typeof properties[key] === "string" || typeof properties[key] === "number") {
          vars[`--${name}-${key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}`] = resolveRef(properties[key] as string | number);
        }
      }
    }
  }
  return vars as CSSProperties;
}

function TokenList({ tokens }: { tokens: FlatToken[] }) {
  return (
    <div className={styles.tokenList}>
      {tokens.map(({ path, token, value }) => (
        <div className={styles.tokenRow} key={path.join(".")}>
          <span>{tokenLabel(path)}</span>
          <code>{tokenText(value)}</code>
          {token.$description && <small>{token.$description}</small>}
        </div>
      ))}
    </div>
  );
}

function Palette({ theme }: { theme: TokenTree }) {
  return (
    <div className={styles.paletteGroups}>
      {Object.entries(theme).filter(([key]) => !key.startsWith("$")).map(([groupName, group]) => {
        const colors = flatten(group as TokenTree, [groupName]);
        return (
          <details className={styles.paletteGroup} key={groupName} open>
            <summary><span>{tokenLabel([groupName])}</span><small>{colors.length} tokens</small></summary>
            <div className={styles.swatches}>
              {colors.map(({ path, token, value }) => {
                const hex = colorValue(value);
                const inherited = path[0] === "brand" && ["dark", "Logo-Main-color", "Logo-Secondary-color"].includes(path.at(-1) ?? "");
                return (
                  <article className={`${styles.swatch} ${inherited ? styles.pendingSwatch : ""}`} key={path.join(".")}>
                    <div className={styles.swatchPaint} style={{ backgroundColor: hex ?? "transparent" }} aria-hidden="true" />
                    <div className={styles.swatchMeta}>
                      <span>{tokenLabel(path.slice(1))}{inherited ? " · pendiente" : ""}</span>
                      <code>{hex ?? tokenText(value)}</code>
                      {token.$description && <small>{token.$description}</small>}
                    </div>
                  </article>
                );
              })}
            </div>
          </details>
        );
      })}
    </div>
  );
}

function TypeSpecimens({ tokens }: { tokens: FlatToken[] }) {
  const families = tokens.filter(({ path }) => path[0] === "typography" && path[1] === "family");
  const weights = tokens.filter(({ path }) => path[0] === "typography" && path[1] === "weight");
  const scales = tokens.filter(({ path }) => path[0] === "typography" && path[1] === "scale");

  return (
    <div className={styles.typeLayout}>
      <div className={styles.specimenHeading}><span>01 / FAMILIAS</span><p>Una casilla por familia, con su propia muestra.</p></div>
      <div className={styles.typeManifest}>
        {families.map(({ path, value, token }) => {
          const role = path.at(-1);
          const isDisplay = role === "display";
          const isData = role === "data";
          const sample = isDisplay ? "Una imagen,\nuna sensación." : isData ? "FRAME 08 / 24 FPS" : "Cada corte conserva su intención.";
          return (
            <article className={`${styles.familySpecimen} ${isDisplay ? styles.displaySpecimen : ""}`} key={path.join(".")}>
              <div className={styles.specimenTop}><span>{tokenLabel(path.slice(-1))}</span><code>{tokenText(value)}</code></div>
              <p className={`${styles.familySample} ${isDisplay ? styles.familyDisplay : isData ? styles.familyData : styles.familyReading}`}>
                {sample}
              </p>
              {token.$description && <small>{token.$description}</small>}
            </article>
          );
        })}
      </div>

      <div className={styles.specimenHeading}><span>02 / ESCALA</span><p>Cada fila aplica el tamaño y el interlineado del token, con dos líneas para poder comparar el ritmo.</p></div>
      <div className={styles.scaleRows}>
        {scales.map(({ path, token, value }) => {
          const data = value as Record<string, unknown>;
          const familyRef = String(data.fontFamily);
          const display = familyRef.includes("display");
          const family = display ? "var(--font-display), var(--font-reading)" : familyRef.includes("reading") ? "var(--font-reading)" : String(families.find(({ path: familyPath }) => familyPath.at(-1) === "data")?.value ?? "ui-monospace, monospace");
          const weightRef = String(data.fontWeight).match(/\{typography\.weight\.([^}]+)\}/)?.[1];
          const weight = Number(weights.find(({ path: weightPath }) => weightPath.at(-1) === weightRef)?.value ?? data.fontWeight);
          const scaleName = path.at(-1) ?? "";
          const colossal = ["display-6xl", "display-5xl", "display-4xl"].includes(scaleName);
          const uppercaseSmall = ["label", "overline", "timecode"].includes(scaleName);
          const smallSamples: Record<string, string> = {
            "body-xs": "Asistencia de montaje, conformado y entrega master.",
            label: "VER PROYECTO · REEL 2026",
            caption: "Montaje y ritmo · Dirección de edición",
            overline: "CAPÍTULO 02 · SALA DE PROYECCIÓN",
            micro: "ProRes 422 HQ · 16:9 · Etalonaje original",
            timecode: "TC 00:01:24:08 · 24 FPS",
          };
          const sample = colossal
            ? "Corte\nfinal."
            : display
              ? "Edición,\ncon intención."
              : (smallSamples[scaleName] ?? "El ritmo también\ncuenta la historia.");
          return (
            <article className={`${styles.scaleRow} ${display ? styles.displayScaleRow : styles.readingScaleRow} ${colossal ? styles.colossalScaleRow : ""}`} key={path.join(".")}>
              <div className={styles.scaleMeta}><strong>{tokenLabel(path.slice(-1))}</strong><code>{String(data.fontSize)}</code></div>
              <p className={styles.scaleSample} style={{ fontFamily: family, fontSize: String(data.fontSize), fontWeight: weight, lineHeight: String(data.lineHeight), letterSpacing: String(data.letterSpacing), wordSpacing: display ? "0.06em" : undefined, textTransform: uppercaseSmall ? "uppercase" : undefined }}>{sample}</p>
              <span className={styles.scaleMeasure}>peso <strong>{weight}</strong> · interlineado <strong>{String(data.lineHeight)}</strong>{display ? <> · tracking <strong>{String(data.letterSpacing)}</strong></> : null}</span>
              {token.$description && <small className={styles.scaleDescription}>{token.$description}</small>}
            </article>
          );
        })}
      </div>

      <div className={styles.specimenHeading}><span>03 / PESOS</span><p>Los cuatro pesos Poppins (300–600) también se muestran en contexto.</p></div>
      <div className={styles.weightRows}>
        {weights.map(({ path, value, token }) => (
          <article className={styles.weightRow} key={path.join(".")}>
            <span>{tokenLabel(path.slice(-1))}</span><p style={{ fontWeight: Number(value) }}>Poppins {String(value)} — edición con ritmo propio</p><code>{tokenText(value)}</code>{token.$description && <small>{token.$description}</small>}
          </article>
        ))}
      </div>
    </div>
  );
}

function GradientLab({ tokens }: { tokens: FlatToken[] }) {
  return (
    <div className={styles.gradientGrid}>
      {tokens.map(({ path, token, value }, index) => {
        const name = path.at(-1) ?? "";
        const isCapsule = name === "mask-capsule";
        const order = String(index + 1).padStart(2, "0");
        return (
          <article className={styles.gradientCard} key={path.join(".")}>
            {isCapsule ? (
              <div className={styles.gradientCapsuleStage}>
                <div className={styles.gradientCapsuleShape} style={{ background: String(value) }} />
              </div>
            ) : (
              <div className={styles.gradientCanvas} style={{ background: String(value) }}>
                {name === "night-signal" && <span className={styles.gradientCaption}>A cut can change the mood.</span>}
              </div>
            )}
            <div className={styles.gradientInfo}>
              <strong>{order} · {tokenLabel(path.slice(-1))}</strong>
              <code>{tokenText(value)}</code>
              {token.$description && <small>{token.$description}</small>}
            </div>
          </article>
        );
      })}
    </div>
  );
}

function FoundationsLab({ tokens }: { tokens: FlatToken[] }) {
  const [gridMode, setGridMode] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const [gutterToken, setGutterToken] = useState<"gutter-sm" | "gutter-md" | "gutter-lg">("gutter-md");

  const staticSpacing = tokens.filter(({ path }) => path[0] === "spacing" && path[1] === "static");
  const fluidGutters = tokens.filter(({ path }) => path[0] === "spacing" && path[1] === "fluid" && path[2].startsWith("gutter"));
  const fluidGaps = tokens.filter(({ path }) => path[0] === "spacing" && path[1] === "fluid" && path[2].startsWith("gap"));
  const fluidSections = tokens.filter(({ path }) => path[0] === "spacing" && path[1] === "fluid" && path[2].startsWith("section"));
  const sectionWidths = tokens.filter(({ path }) => path[0] === "layout" && path[1] === "section-width");
  const gridTokens = tokens.filter(({ path }) => path[0] === "layout" && path[1] === "grid");
  const breakpoints = tokens.filter(({ path }) => path[0] === "layout" && path[1] === "breakpoint");
  const radii = tokens.filter(({ path }) => path[0] === "shape" && path[1] === "radius");
  const borders = tokens.filter(({ path }) => path[0] === "shape" && path[1] === "border-width");
  const elevations = tokens.filter(({ path }) => path[0] === "elevation");

  const colsCount =
    gridMode === "desktop"
      ? Number(gridTokens.find(({ path }) => path[2] === "desktop-columns")?.value ?? 12)
      : gridMode === "tablet"
        ? Number(gridTokens.find(({ path }) => path[2] === "tablet-columns")?.value ?? 8)
        : Number(gridTokens.find(({ path }) => path[2] === "mobile-columns")?.value ?? 4);

  const activeGutter = fluidGutters.find(({ path }) => path[2] === gutterToken) ?? fluidGutters[1];
  const gutterPxHint: Record<string, string> = {
    "gutter-sm": "16px → 32px",
    "gutter-md": "20px → 64px",
    "gutter-lg": "24px → 104px",
  };
  const remToPx = (val: unknown) => {
    const m = String(val).match(/^([\d.]+)rem$/);
    return m ? `${Math.round(Number(m[1]) * 16)}px` : null;
  };
  const gridMetaHint =
    gridMode === "desktop"
      ? "12 columnas · ≥ 64rem (1024px) · ancho máx. 90rem (1440px)"
      : gridMode === "tablet"
        ? "8 columnas · ≥ 48rem (768px) · transición media"
        : "4 columnas · ≤ 40rem (640px) · flujo vertical compacto";

  const paddingSamples = staticSpacing.filter(({ path }) => ["2", "3", "4", "6", "8", "12"].includes(path[2]));

  return (
    <div className={styles.foundationsVisual}>
      <div className={styles.specimenHeading}>
        <span>01 / RETÍCULA DE 12 COLUMNAS &amp; MÁRGENES LATERALES</span>
        <p>Columnas reales, márgenes laterales del layout y contenedores máximos desde layout.* y spacing.fluid.gutter-*.</p>
      </div>

      <article className={styles.gridBlueprintCard}>
        <div className={styles.blueprintToolbar}>
          <div className={styles.blueprintControlGroup} role="group" aria-label="Columnas por dispositivo">
            <span>COLUMNAS</span>
            {(["desktop", "tablet", "mobile"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                className={`${styles.blueprintPill} ${gridMode === mode ? styles.blueprintPillActive : ""}`}
                onClick={() => setGridMode(mode)}
                aria-pressed={gridMode === mode}
              >
                {mode === "desktop" ? "Desktop 12" : mode === "tablet" ? "Tablet 8" : "Mobile 4"}
              </button>
            ))}
          </div>
          <div className={styles.blueprintControlGroup} role="group" aria-label="Margen lateral activo">
            <span>MARGEN LATERAL</span>
            {fluidGutters.map(({ path }) => {
              const id = path[2] as "gutter-sm" | "gutter-md" | "gutter-lg";
              return (
                <button
                  key={id}
                  type="button"
                  className={`${styles.blueprintPill} ${gutterToken === id ? styles.blueprintPillAmber : ""}`}
                  onClick={() => setGutterToken(id)}
                  aria-pressed={gutterToken === id}
                >
                  {id}
                </button>
              );
            })}
          </div>
        </div>

        <div className={styles.blueprintMetaBar}>
          <span>{gridMetaHint}</span>
          <code>
            {gutterToken}: {tokenText(activeGutter?.value)} ({gutterPxHint[gutterToken] ?? ""}) · gap: var(--spacing-fluid-gap-md)
          </code>
        </div>

        <div className={`${styles.blueprintViewport} ${styles[`blueprintViewport_${gridMode}`]}`}>
          <div
            className={styles.blueprintStage}
            style={{ "--active-gutter": `var(--spacing-fluid-${gutterToken})` } as CSSProperties}
          >
            <div className={styles.blueprintMarginLeft} aria-hidden="true">
              <span>{gutterToken}</span>
            </div>
            <div
              className={styles.blueprintColumns}
              style={{ gridTemplateColumns: `repeat(${colsCount}, minmax(0, 1fr))` }}
            >
              {Array.from({ length: colsCount }, (_, idx) => (
                <div className={styles.blueprintColumn} key={idx}>
                  <span>{String(idx + 1).padStart(2, "0")}</span>
                </div>
              ))}
              <div className={styles.blueprintOverlayRow} style={{ gridColumn: `1 / span ${colsCount}` }}>
                {gridMode === "desktop" ? (
                  <>
                    <div className={styles.blueprintSampleBlock} style={{ gridColumn: "1 / span 7" }}>
                      <strong>7 cols</strong>
                      <small>Hero / Reel principal</small>
                    </div>
                    <div className={styles.blueprintSampleBlock} style={{ gridColumn: "8 / span 5" }}>
                      <strong>5 cols</strong>
                      <small>Ficha técnica / Créditos</small>
                    </div>
                  </>
                ) : gridMode === "tablet" ? (
                  <>
                    <div className={styles.blueprintSampleBlock} style={{ gridColumn: "1 / span 5" }}>
                      <strong>5 cols</strong>
                      <small>Contenido</small>
                    </div>
                    <div className={styles.blueprintSampleBlock} style={{ gridColumn: "6 / span 3" }}>
                      <strong>3 cols</strong>
                      <small>Lateral</small>
                    </div>
                  </>
                ) : (
                  <div className={styles.blueprintSampleBlock} style={{ gridColumn: "1 / span 4" }}>
                    <strong>4 cols (100%)</strong>
                    <small>Bloque apilado móvil</small>
                  </div>
                )}
              </div>
            </div>
            <div className={styles.blueprintMarginRight} aria-hidden="true">
              <span>{gutterToken}</span>
            </div>
          </div>
        </div>

        <div className={styles.widthRulers}>
          <div className={styles.widthRulersHead}>
            <span>CONTENEDORES MÁXIMOS (SECTION WIDTH) &amp; BREAKPOINTS</span>
            <small>Proporción real frente a xl = 90rem (1440px)</small>
          </div>
          {sectionWidths.map(({ path, value }) => {
            const remVal = parseFloat(String(value));
            const pct = Math.round((remVal / 90) * 100);
            const bp = breakpoints.find(({ path: bpPath }) => bpPath[2] === path[2]);
            return (
              <div className={styles.widthBarRow} key={path.join(".")}>
                <div className={styles.widthBarLabel}>
                  <strong>{path[2]}</strong>
                  <code>{String(value)} ({remToPx(value)})</code>
                </div>
                <div className={styles.widthTrack}>
                  <div className={styles.widthFill} style={{ width: `${pct}%` }}>
                    <span>{pct}%</span>
                  </div>
                </div>
                <small className={styles.widthBp}>{bp ? `bp ${String(bp.value)} (${remToPx(bp.value)})` : ""}</small>
              </div>
            );
          })}
        </div>
      </article>

      <div className={styles.specimenHeading}>
        <span>02 / MÁRGENES LATERALES, GAPS Y RITMO VERTICAL FLUIDO</span>
        <p>Representación visual de cada token fluido: bandas de margen, separación entre columnas y aire entre secciones.</p>
      </div>

      <div className={styles.fluidGrid}>
        <div className={styles.fluidGroup}>
          <div className={styles.fluidGroupLabel}>Márgenes laterales del layout · gutter</div>
          <div className={styles.fluidCards}>
            {fluidGutters.map(({ path, value }) => {
              const tokenKey = path[2];
              return (
                <article className={styles.fluidCard} key={path.join(".")}>
                  <div
                    className={styles.gutterDiagram}
                    style={{ "--demo-gutter": `var(--spacing-fluid-${tokenKey})` } as CSSProperties}
                  >
                    <span className={styles.gutterSide} />
                    <div className={styles.gutterCore}>contenido</div>
                    <span className={styles.gutterSide} />
                  </div>
                  <div className={styles.visualMeta}>
                    <strong>{tokenKey}</strong>
                    <code>{String(value)}</code>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        <div className={styles.fluidGroup}>
          <div className={styles.fluidGroupLabel}>Separación entre columnas y tarjetas · gap</div>
          <div className={styles.fluidCards}>
            {fluidGaps.map(({ path, value }) => {
              const tokenKey = path[2];
              return (
                <article className={styles.fluidCard} key={path.join(".")}>
                  <div className={styles.gapDiagram} style={{ gap: `var(--spacing-fluid-${tokenKey})` }}>
                    <span />
                    <span />
                    <span />
                  </div>
                  <div className={styles.visualMeta}>
                    <strong>{tokenKey}</strong>
                    <code>{String(value)}</code>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        <div className={styles.fluidGroup}>
          <div className={styles.fluidGroupLabel}>Ritmo vertical entre secciones · section</div>
          <div className={styles.fluidCards}>
            {fluidSections.map(({ path, value }) => {
              const tokenKey = path[2];
              return (
                <article className={styles.fluidCard} key={path.join(".")}>
                  <div className={styles.sectionDiagram}>
                    <div className={styles.sectionBlock} />
                    <div
                      className={styles.sectionBand}
                      style={{ height: `calc(var(--spacing-fluid-${tokenKey}) * 0.45)` }}
                    >
                      <span>{tokenKey}</span>
                    </div>
                    <div className={styles.sectionBlock} />
                  </div>
                  <div className={styles.visualMeta}>
                    <strong>{tokenKey}</strong>
                    <code>{String(value)}</code>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>

      <div className={styles.specimenHeading}>
        <span>03 / ESPACIADOS ESTÁTICOS &amp; PADDINGS REALES</span>
        <p>Bloques proporcionales de 0 a 4rem (0px a 64px) y cajas con el padding aplicado en vivo.</p>
      </div>

      <div className={styles.staticSplit}>
        <article className={styles.rulerCard}>
          <div className={styles.panelHeading}>
            <span>ESCALA ESTÁTICA (0 → 64PX)</span>
            <code>{staticSpacing.length} tokens</code>
          </div>
          <div className={styles.staticBars}>
            {staticSpacing.map(({ path, value }) => {
              const key = path[2];
              return (
                <div className={styles.staticBarRow} key={key}>
                  <div className={styles.staticBarMeta}>
                    <strong>space-{key}</strong>
                    <code>{String(value)} · {remToPx(value)}</code>
                  </div>
                  <div className={styles.staticBarTrack}>
                    <span
                      className={styles.staticBarFill}
                      style={{ width: `var(--spacing-static-${key})` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </article>

        <article className={styles.paddingCard}>
          <div className={styles.panelHeading}>
            <span>PADDINGS INTERNOS EN TARJETAS</span>
            <code>espacio interior real</code>
          </div>
          <div className={styles.paddingGrid}>
            {paddingSamples.map(({ path, value }) => {
              const key = path[2];
              return (
                <div className={styles.paddingBoxWrap} key={key}>
                  <div
                    className={styles.paddingOuter}
                    style={{ padding: `var(--spacing-static-${key})` }}
                  >
                    <div className={styles.paddingInner}>
                      <strong>p-{key}</strong>
                      <span>{String(value)} ({remToPx(value)})</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </article>
      </div>

      <div className={styles.specimenHeading}>
        <span>04 / RADIOS, BORDES Y ELEVACIONES</span>
        <p>Curvaturas de esquina, grosor de trazo y cinco niveles de profundidad sobre el lienzo.</p>
      </div>

      <div className={styles.shapeElevationVisual}>
        <div className={styles.radiiVisualGrid}>
          {radii.map(({ path, value }) => {
            const key = path[2];
            return (
              <article
                className={`${styles.radiusCard} ${key === "pill" ? styles.radiusCardPill : ""}`}
                key={key}
                style={{ borderRadius: `var(--shape-radius-${key})` }}
              >
                <span className={styles.radiusCornerTag} style={{ borderRadius: `var(--shape-radius-${key})` }} aria-hidden="true" />
                <strong>{key}</strong>
                <code>{String(value)}</code>
                <small>{key === "pill" ? "cápsula completa" : remToPx(value)}</small>
              </article>
            );
          })}
        </div>

        <div className={styles.borderAndElevationRow}>
          <article className={styles.bordersVisualCard}>
            <div className={styles.panelHeading}>
              <span>GROSORES DE BORDE</span>
              <code>{borders.length} tokens</code>
            </div>
            <div className={styles.borderSpecimens}>
              {borders.map(({ path, value }) => {
                const key = path[2];
                return (
                  <div
                    className={styles.borderSample}
                    key={key}
                    style={{ borderWidth: `var(--shape-border-width-${key})` }}
                  >
                    <strong>{key}</strong>
                    <code>{String(value)} ({remToPx(value)})</code>
                  </div>
                );
              })}
            </div>
          </article>

          <article className={styles.elevationsVisualCard}>
            <div className={styles.panelHeading}>
              <span>ELEVACIONES (1 → 5)</span>
              <code>sombras reales</code>
            </div>
            <div className={styles.elevationStage}>
              {elevations.map(({ path }) => {
                const level = path[1];
                return (
                  <div
                    className={styles.elevationBox}
                    key={level}
                    style={{ boxShadow: `var(--elevation-${level})` }}
                  >
                    <strong>0{level}</strong>
                    <small>elevation-{level}</small>
                  </div>
                );
              })}
            </div>
          </article>
        </div>
      </div>
    </div>
  );
}

function ButtonsLab({ tokens }: { tokens: FlatToken[] }) {
  const [sizeMode, setSizeMode] = useState<"standard" | "hero">("standard");
  const [capsuleGradient, setCapsuleGradient] = useState<string>("mask-capsule");

  const buttonTokens = tokens.filter(({ path }) => path[0] === "components" && path[1] === "button");
  const a11yTokens = tokens.filter(({ path }) => path[0] === "accessibility");
  const gradientChoices = tokens.filter(
    ({ path }) =>
      path[0] === "gradient" &&
      ["mask-capsule", "afterglow", "citrus-frame", "electric-cut"].includes(path[1]),
  );

  const getVal = (list: FlatToken[], key: string) =>
    tokenText(list.find(({ path }) => path.at(-1) === key)?.value);

  const activeGradientCss = `var(--gradient-${capsuleGradient})`;
  const isHeroSize = sizeMode === "hero";

  return (
    <div className={styles.buttonsLab} data-size={sizeMode}>
      <div className={styles.buttonsToolbar}>
        <div className={styles.blueprintControlGroup} role="group" aria-label="Tamaño de prueba de botones">
          <span>ESCALA</span>
          <button
            type="button"
            className={`${styles.blueprintPill} ${sizeMode === "standard" ? styles.blueprintPillActive : ""}`}
            onClick={() => setSizeMode("standard")}
            aria-pressed={sizeMode === "standard"}
          >
            UI Estándar ({getVal(buttonTokens, "min-height")})
          </button>
          <button
            type="button"
            className={`${styles.blueprintPill} ${sizeMode === "hero" ? styles.blueprintPillActive : ""}`}
            onClick={() => setSizeMode("hero")}
            aria-pressed={sizeMode === "hero"}
          >
            Hero / Reel (3.5rem)
          </button>
        </div>

        <div className={styles.blueprintControlGroup} role="group" aria-label="Gradiente de cápsula">
          <span>GRADIENTE CÁPSULA</span>
          {gradientChoices.map(({ path }) => {
            const id = path[1];
            return (
              <button
                key={id}
                type="button"
                className={`${styles.blueprintPill} ${capsuleGradient === id ? styles.blueprintPillAmber : ""}`}
                onClick={() => setCapsuleGradient(id)}
                aria-pressed={capsuleGradient === id}
              >
                {tokenLabel([id])}
              </button>
            );
          })}
        </div>
      </div>

      <div className={styles.buttonsHeroGrid}>
        <article
          className={styles.capsuleHeroStage}
          style={{ "--active-btn-gradient": activeGradientCss } as CSSProperties}
        >
          <span className={styles.capsuleStageAura} data-latent-motion aria-hidden="true" />
          <span className={styles.capsuleStageIndex} aria-hidden="true">06</span>
          <div className={styles.capsuleStageTop}>
            <span className={styles.capsuleStageBadge}>
              <i data-latent-motion aria-hidden="true" /> PRIMARY · {capsuleGradient.toUpperCase()}
            </span>
            <code>border-radius: var(--shape-radius-pill)</code>
          </div>

          <div className={styles.capsuleStageButtons}>
            <div className={styles.btnSpecimenBlock}>
              <small>01 / CÁPSULA GRADIENTE (TEXT-ROLL + SHEEN + ORBE)</small>
              <a
                className={`${styles.btnCapsulePrimary} ${isHeroSize ? styles.btnSizeHero : ""}`}
                href="#gradients"
              >
                <span className={styles.btnSheen} aria-hidden="true" />
                <span className={styles.btnTextRoll}>
                  <span>Ver reel completo</span>
                  <span aria-hidden="true">Ver reel completo</span>
                </span>
                <span className={styles.btnCapsuleArrow} aria-hidden="true">
                  <span>↗</span>
                  <span>↗</span>
                </span>
              </a>
            </div>

            <div className={styles.btnSpecimenBlock}>
              <small>02 / HALO CÁPSULA (BORDE VIVO + CORTINA)</small>
              <a
                className={`${styles.btnCapsuleRing} ${isHeroSize ? styles.btnSizeHero : ""}`}
                href="#type"
              >
                <span className={styles.btnRingCurtain} aria-hidden="true" />
                <span className={styles.btnTextRoll}>
                  <span>Explorar proyectos</span>
                  <span aria-hidden="true">Explorar proyectos</span>
                </span>
                <span className={styles.btnRingDot} aria-hidden="true" />
              </a>
            </div>
          </div>

          <p className={styles.capsuleStageFoot}>
            Respuesta en {getVal(tokens.filter(({ path }) => path[0] === "motion" && path[1] === "duration"), "micro")} (ease.snap) · pulso latente pausado fuera de pantalla · contraste garantizado en núcleo e icono.
          </p>
        </article>

        <article className={styles.whiteButtonsStage}>
          <div className={styles.panelHeading}>
            <span>SERIE BLANCA · CONTRASTE LUMINOSO</span>
            <code>white-100 / black-100</code>
          </div>
          <div className={styles.whiteStageBody}>
            <div className={styles.btnSpecimenBlock}>
              <small>03 / WHITE IVORY (EXPANSIÓN DE PUNTO + ROLL)</small>
              <a
                className={`${styles.btnWhiteIvory} ${isHeroSize ? styles.btnSizeHero : ""}`}
                href="#foundations"
              >
                <span className={styles.btnWhiteDot} aria-hidden="true">
                  <i>↗</i>
                </span>
                <span className={styles.btnTextRoll}>
                  <span>Agendar edición</span>
                  <span aria-hidden="true">Agendar edición</span>
                </span>
              </a>
            </div>

            <div className={styles.btnSpecimenBlock}>
              <small>04 / WHITE GLASS (REFLEJO ESPECULAR + ELEVACIÓN)</small>
              <a
                className={`${styles.btnWhiteGlass} ${isHeroSize ? styles.btnSizeHero : ""}`}
                href="#motion"
              >
                <span className={styles.btnSheen} aria-hidden="true" />
                <span className={styles.btnTextRoll}>
                  <span>Descargar dossier</span>
                  <span aria-hidden="true">Descargar dossier</span>
                </span>
                <span className={styles.btnPlainArrow} aria-hidden="true">↓</span>
              </a>
            </div>
          </div>
          <small className={styles.whiteStageNote}>
            Diseñados para destacar sobre fondo oscuro de proyección y mantener borde + elevación en modo claro.
          </small>
        </article>
      </div>

      <div className={styles.secondaryButtonsGrid}>
        <article className={styles.secondaryBtnCard}>
          <small>05 / SECUNDARIO · CORTINA COBALT (CLIP-PATH)</small>
          <a
            className={`${styles.btnSecondaryCurtain} ${isHeroSize ? styles.btnSizeHero : ""}`}
            href="#color"
          >
            <span className={styles.btnCurtainBg} aria-hidden="true" />
            <span className={styles.btnCurtainIndex}>01</span>
            <span className={styles.btnTextRoll}>
              <span>Ver ficha técnica</span>
              <span aria-hidden="true">Ver ficha técnica</span>
            </span>
            <span className={styles.btnPlainArrow} aria-hidden="true">→</span>
          </a>
        </article>

        <article className={styles.secondaryBtnCard}>
          <small>06 / SECUNDARIO · TRAZO EDITORIAL (RULE SWAP)</small>
          <a
            className={`${styles.btnEditorialRule} ${isHeroSize ? styles.btnSizeHero : ""}`}
            href="#accessibility"
          >
            <span className={styles.btnTextRoll}>
              <span>Créditos &amp; equipo</span>
              <span aria-hidden="true">Créditos &amp; equipo</span>
            </span>
            <span className={styles.btnPlainArrow} aria-hidden="true">↗</span>
            <span className={styles.btnRuleLine} aria-hidden="true" />
          </a>
        </article>

        <article className={styles.secondaryBtnCard}>
          <small>07 / FOCO TECLADO ({getVal(a11yTokens, "focus-outline-width")} · 3PX)</small>
          <a
            className={`${styles.btnWhiteIvory} ${styles.btnFocusRingActive} ${isHeroSize ? styles.btnSizeHero : ""}`}
            href="#buttons"
          >
            <span className={styles.btnWhiteDot} aria-hidden="true">
              <i>↵</i>
            </span>
            <span>Foco visible</span>
          </a>
        </article>
      </div>
    </div>
  );
}

function MediaAndA11yLab({ tokens }: { tokens: FlatToken[] }) {
  const mediaTokens = tokens.filter(({ path }) => path[0] === "components" && path[1] === "media-card");
  const a11yTokens = tokens.filter(({ path }) => path[0] === "accessibility");

  const getVal = (list: FlatToken[], key: string) =>
    tokenText(list.find(({ path }) => path.at(-1) === key)?.value);

  return (
    <div className={styles.componentsVisual}>
      <article className={styles.mediaVisualCard}>
        <div className={styles.panelHeading}>
          <span>PROPORCIONES DE MEDIA CARD</span>
          <code>radio lg (20px)</code>
        </div>
        <div className={styles.mediaAspectStage}>
          <div className={styles.mediaFrameCol}>
            <div className={`${styles.mediaFrameDemo} ${styles.mediaFrameWide}`}>
              <div className={styles.mediaFrameBar}>
                <span>WIDE · 16:9</span>
                <span>{getVal(mediaTokens, "aspect-wide")}</span>
              </div>
              <strong className={styles.mediaFrameTitle}>REEL PRINCIPAL</strong>
              <div className={styles.mediaFrameFoot}>
                <span>00:24 / 01:40</span>
                <i />
              </div>
            </div>
            <small>aspect-wide · {getVal(mediaTokens, "aspect-wide")} (cinematográfico)</small>
          </div>
          <div className={styles.mediaFrameColPortrait}>
            <div className={`${styles.mediaFrameDemo} ${styles.mediaFramePortrait}`}>
              <div className={styles.mediaFrameBar}>
                <span>4:5</span>
                <span>{getVal(mediaTokens, "aspect-portrait")}</span>
              </div>
              <strong className={styles.mediaFrameTitle}>CLIP VERTICAL</strong>
              <div className={styles.mediaFrameFoot}>
                <span>00:15</span>
                <i />
              </div>
            </div>
            <small>aspect-portrait · {getVal(mediaTokens, "aspect-portrait")}</small>
          </div>
        </div>
      </article>

      <div className={styles.a11yVisualGrid}>
        <article className={styles.a11yCard}>
          <div className={styles.a11yHead}>
            <span>CONTRASTE TEXTO NORMAL</span>
            <strong>≥ {getVal(a11yTokens, "body-copy-min-contrast")}:1</strong>
          </div>
          <div className={styles.contrastSampleBox}>
            <p>
              Poppins 300 sobre superficie base. El contraste garantiza lectura cómoda sin forzar la vista en sala oscura o clara.
            </p>
            <small>Texto primario + secundario · objetivo {getVal(a11yTokens, "body-copy-min-contrast")}:1</small>
          </div>
        </article>

        <article className={styles.a11yCard}>
          <div className={styles.a11yHead}>
            <span>CONTRASTE DISPLAY &amp; UI</span>
            <strong>≥ {getVal(a11yTokens, "large-copy-min-contrast")}:1</strong>
          </div>
          <div className={styles.contrastDisplayBox}>
            <span>EDICIÓN DE ALTO CONTRASTE.</span>
            <small>Titulares Harmera + gráficos esenciales · objetivo {getVal(a11yTokens, "large-copy-min-contrast")}:1</small>
          </div>
        </article>

        <article className={styles.a11yCard}>
          <div className={styles.a11yHead}>
            <span>REDUCED MOTION</span>
            <strong>{getVal(a11yTokens, "reduced-motion-duration")}</strong>
          </div>
          <div className={styles.reducedMotionBox}>
            <div className={styles.motionCompareItem}>
              <span className={styles.phaseLine} data-latent-motion />
              <div>
                <strong>Pulso estándar</strong>
                <small>Transiciones activas según ritmo</small>
              </div>
            </div>
            <div className={styles.motionCompareItem}>
              <span className={styles.staticDotDemo} aria-hidden="true" />
              <div>
                <strong>prefers-reduced-motion</strong>
                <small>Duración {getVal(a11yTokens, "reduced-motion-duration")} · estado estable sin parallax</small>
              </div>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}

function SectionIntro({ index, eyebrow, title, description }: { index: string; eyebrow: string; title: string; description: string }) {
  return (
    <header className={styles.sectionIntro}>
      <span className={styles.sectionIndex}>{index}</span>
      <div><p className={styles.eyebrow}>{eyebrow}</p><h2><span>{title}</span></h2><p className={styles.sectionDescription}>{description}</p></div>
    </header>
  );
}

export function DesignSystemExperience({
  foundations,
  themes,
}: {
  foundations: TokenTree;
  themes: Record<ThemeName, TokenTree>;
}) {
  const [themeName, setThemeName] = useState<ThemeName>("dark");
  const foundationTokens = useMemo(() => flatten(foundations), [foundations]);
  const foundationStyles = useMemo(() => cssVars(foundations, ""), [foundations]);
  const themeStyles = cssVars(themes[themeName], "color");
  const pageStyle = { ...foundationStyles, ...themeStyles } as CSSProperties;
  const gradients = foundationTokens.filter(({ path }) => path[0] === "gradient");
  const motion = foundationTokens.filter(({ path }) => path[0] === "motion");

  useEffect(() => {
    const elements = document.querySelectorAll<HTMLElement>("[data-latent-motion]");
    if (!("IntersectionObserver" in window)) {
      elements.forEach((element) => element.classList.add(styles.motionVisible));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(({ target, isIntersecting }) => target.classList.toggle(styles.motionVisible, isIntersecting));
    }, { threshold: 0.12 });
    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  return (
    <main className={styles.experience} data-theme={themeName} style={pageStyle}>
      <div className={styles.ambient} aria-hidden="true"><span /><span /></div>
      <header className={styles.topbar}>
        <a className={styles.wordmark} href="#top" aria-label="Design system — inicio"><span className={styles.wordmarkMark}>V</span><span>FRAME / FORM<br /><small>DESIGN SYSTEM 01</small></span></a>
        <nav className={styles.topNav} aria-label="Secciones principales"><a href="#color">Color</a><a href="#type">Tipo</a><a href="#foundations">Foundations</a><a href="#buttons">Botones</a></nav>
        <button className={styles.themeSwitch} type="button" onClick={() => setThemeName((current) => current === "dark" ? "light" : "dark")} aria-pressed={themeName === "light"} aria-label={`Cambiar a modo ${themeName === "dark" ? "claro" : "oscuro"}`}>
          <span className={styles.themeLed} aria-hidden="true" />{themeName === "dark" ? "LIGHT" : "DARK"}<span className={styles.switchGlyph} aria-hidden="true">↗</span>
        </button>
      </header>

      <div id="top" className={styles.pageGrid}>
        <aside className={styles.sideRail} aria-label="Índice de contenidos"><span>CONTENIDO</span><a href="#color">01 — Color</a><a href="#type">02 — Tipografía</a><a href="#gradients">03 — Gradientes</a><a href="#foundations">04 — Foundations</a><a href="#motion">05 — Motion</a><a href="#buttons">06 — Botones</a><a href="#accessibility">07 — Media &amp; A11y</a></aside>
        <div className={styles.content}>
          <section className={`${styles.hero} ${styles.reveal}`} aria-labelledby="hero-title">
            <div className={styles.heroCopy}>
              <p className={styles.eyebrow}><span className={styles.statusDot} data-latent-motion /> EL LENGUAJE VISUAL · EDICIÓN 01</p>
              <h1 id="hero-title"><span>Edición</span><span className={styles.heroSecond}>en escena<span className={styles.heroPeriod}>.</span></span></h1>
              <div className={styles.heroFoot}><p>Un sistema visual para imágenes que<br className={styles.desktopBreak} /> siguen en movimiento.</p><a href="#color" className={styles.textLink}>EXPLORAR TOKENS <span>↓</span></a></div>
            </div>
            <div className={`${styles.heroStill} ${styles.curtainReveal}`} aria-label="Composición abstracta de luz y sombra inspirada en una sala de proyección">
              <div className={styles.stillTop}><span>FIG. 01</span><span>PALETA / LUZ</span></div>
              <div className={styles.stillBeam} />
              <div className={styles.stillCaption}><span>SCREENING ROOM</span><span>00:01 / 00:12</span></div>
              <div className={styles.filmProgress}><span /></div>
            </div>
            <span className={styles.heroIndex} aria-hidden="true">01</span>
            <div className={styles.heroMeta}><span>SISTEMA DE DISEÑO</span><span>EST. 2026 · TOKEN SOURCE JSON</span></div>
          </section>

          <section className={styles.section} id="color">
            <SectionIntro index="01" eyebrow="COLOR / SEMANTIC ROLES" title="Mood, en su sitio." description="Dos estados para una misma identidad. Cambia el modo desde la esquina superior y recorre cada rol semántico." />
            <div className={styles.colorFeature}>
              <div className={styles.colorFeatureLead}><span>COLOR SYSTEM / {themeName.toUpperCase()}</span><strong>La luz<br />también edita.</strong><p>El azul guía. El ámbar puntúa. La imagen conserva su propio grade.</p></div>
              <div className={styles.keyColors}><div><span>COBALT / ACTION</span><i style={{ backgroundColor: "var(--color-brand-blue)" }} /><code>--color-brand-blue</code></div><div><span>AMBER / ACCENT</span><i style={{ backgroundColor: "var(--color-brand-yellow)" }} /><code>--color-brand-yellow</code></div></div>
            </div>
            <Palette theme={themes[themeName]} />
          </section>

          <section className={styles.section} id="type">
            <SectionIntro index="02" eyebrow="TYPOGRAPHY / VOICE & RHYTHM" title="El tono empieza aquí." description="Harmera abre el plano. Poppins 300 mantiene la lectura ligera y clara para contrarrestar la escala monumental. Las muestras y tamaños salen de Foundations.tokens.json." />
            <TypeSpecimens tokens={foundationTokens} />
          </section>

          <section className={styles.section} id="gradients">
            <SectionIntro index="03" eyebrow="GRADIENTS / COLOR IN MOTION" title="Color en movimiento." description="Los 9 gradientes originales en chartreuse, coral, violeta, azul y tonos de cine para acentos, máscaras y atmósferas." />
            <GradientLab tokens={gradients} />
          </section>

          <section className={styles.section} id="foundations">
            <SectionIntro index="04" eyebrow="FOUNDATIONS / THE GRID BENEATH" title="Todo tiene medida." description="Retícula de 12 columnas, márgenes laterales del layout, paddings, radios y elevaciones representados visualmente desde Foundations.tokens.json." />
            <FoundationsLab tokens={foundationTokens} />
          </section>

          <section className={styles.section} id="motion">
            <SectionIntro index="05" eyebrow="MOTION / A MEASURED PULSE" title="La pausa también vive." description="Los reveals usan cortina y nacimiento tipográfico. El led de fase respira solo mientras está en pantalla; los fondos derivan a otra velocidad que el contenido." />
            <div className={styles.motionFeature}><div className={styles.motionPoster}><span className={styles.motionOrbits} aria-hidden="true" /><span className={styles.motionPosterLabel}>MOTION STUDY / 01</span><div className={styles.motionWord}>SLOW<br />CUT<span>.</span></div><div className={styles.motionPosterFoot}><span className={styles.phaseLine} data-latent-motion /><span>SCROLL TO REVEAL</span><span>— {themeName.toUpperCase()}</span></div></div><div className={styles.motionTokens}><div className={styles.panelHeading}><span>MOTION TOKENS</span><code>{motion.length} tokens</code></div><TokenList tokens={motion} /></div></div>
          </section>

          <section className={`${styles.section} ${styles.buttonsSection}`} id="buttons">
            <SectionIntro index="06" eyebrow="INTERACTIVE / ACTION CONTROLS" title="Pulso en cada corte." description="Cápsulas con gradiente mask-capsule, botones blancos de alto contraste y secundarios con cortina, Text-Roll y respuesta ≤ 200ms." />
            <ButtonsLab tokens={foundationTokens} />
          </section>

          <section className={`${styles.section} ${styles.componentsSection}`} id="accessibility">
            <SectionIntro index="07" eyebrow="MEDIA / ACCESSIBILITY" title="Cada detalle responde." description="Proporciones reales de tarjetas de video (16:9 y 4:5), contraste verificado y respeto total por movimiento reducido." />
            <MediaAndA11yLab tokens={foundationTokens} />
          </section>

          <details className={styles.completeRegister}>
            <summary><span>Registro completo de foundations</span><span>{foundationTokens.length} tokens · ver inventario ↗</span></summary>
            <TokenList tokens={foundationTokens} />
          </details>

          <footer className={styles.footer}><a className={styles.footerMark} href="#top">V / F</a><span>TOKENS · {foundationTokens.length + flatten(themes.dark).length + flatten(themes.light).length} VALORES · LIGHT / DARK</span><a href="#top">VOLVER ARRIBA ↑</a></footer>
        </div>
      </div>
    </main>
  );
}
