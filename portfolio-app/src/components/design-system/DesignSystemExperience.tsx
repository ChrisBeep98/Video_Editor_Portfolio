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
  const vars: Record<string, string | number> = {};
  for (const { path, value } of flatten(tree)) {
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
          vars[`--${name}-${key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}`] = properties[key] as string | number;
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
          const sample = colossal ? "Corte\nfinal." : display ? "Edición,\ncon intención." : "El ritmo también\ncuenta la historia.";
          return (
            <article className={`${styles.scaleRow} ${display ? styles.displayScaleRow : styles.readingScaleRow} ${colossal ? styles.colossalScaleRow : ""}`} key={path.join(".")}>
              <div className={styles.scaleMeta}><strong>{tokenLabel(path.slice(-1))}</strong><code>{String(data.fontSize)}</code></div>
              <p className={styles.scaleSample} style={{ fontFamily: family, fontSize: String(data.fontSize), fontWeight: weight, lineHeight: String(data.lineHeight), letterSpacing: String(data.letterSpacing), wordSpacing: display ? "0.06em" : undefined }}>{sample}</p>
              <span className={styles.scaleMeasure}>interlineado <strong>{String(data.lineHeight)}</strong>{display ? <> · tracking <strong>{String(data.letterSpacing)}</strong></> : null}</span>
              {token.$description && <small className={styles.scaleDescription}>{token.$description}</small>}
            </article>
          );
        })}
      </div>

      <div className={styles.specimenHeading}><span>03 / PESOS</span><p>Los tres pesos Poppins también se muestran en contexto.</p></div>
      <div className={styles.weightRows}>
        {weights.map(({ path, value, token }) => (
          <article className={styles.weightRow} key={path.join(".")}>
            <span>{tokenLabel(path.slice(-1))}</span><p style={{ fontWeight: Number(value) }}>Poppins 500 — edición con ritmo propio</p><code>{tokenText(value)}</code>{token.$description && <small>{token.$description}</small>}
          </article>
        ))}
      </div>
    </div>
  );
}

function GradientLab({ tokens }: { tokens: FlatToken[] }) {
  return (
    <div className={styles.gradientGrid}>
      {tokens.map(({ path, token, value }, index) => (
        <article className={`${styles.gradientCard} ${index === 1 ? styles.gradientTall : ""}`} key={path.join(".")}>
          <div className={styles.gradientCanvas} style={{ background: String(value) }}>
            {index === 4 && <span className={styles.gradientCaption}>A cut can change the mood.</span>}
            {index === 1 && <span className={styles.gradientOrb} aria-hidden="true" />}
          </div>
          <div className={styles.gradientInfo}><strong>{tokenLabel(path.slice(-1))}</strong><code>{tokenText(value)}</code>{token.$description && <small>{token.$description}</small>}</div>
        </article>
      ))}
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
  const spacing = foundationTokens.filter(({ path }) => path[0] === "spacing" || path[0] === "layout");
  const shape = foundationTokens.filter(({ path }) => path[0] === "shape" || path[0] === "elevation");
  const motion = foundationTokens.filter(({ path }) => path[0] === "motion");
  const components = foundationTokens.filter(({ path }) => path[0] === "components" || path[0] === "accessibility");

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
        <nav className={styles.topNav} aria-label="Secciones principales"><a href="#color">Color</a><a href="#type">Tipo</a><a href="#foundations">Foundations</a></nav>
        <button className={styles.themeSwitch} type="button" onClick={() => setThemeName((current) => current === "dark" ? "light" : "dark")} aria-pressed={themeName === "light"} aria-label={`Cambiar a modo ${themeName === "dark" ? "claro" : "oscuro"}`}>
          <span className={styles.themeLed} aria-hidden="true" />{themeName === "dark" ? "LIGHT" : "DARK"}<span className={styles.switchGlyph} aria-hidden="true">↗</span>
        </button>
      </header>

      <div id="top" className={styles.pageGrid}>
        <aside className={styles.sideRail} aria-label="Índice de contenidos"><span>CONTENIDO</span><a href="#color">01 — Color</a><a href="#type">02 — Tipografía</a><a href="#gradients">03 — Gradientes</a><a href="#foundations">04 — Foundations</a><a href="#motion">05 — Motion</a></aside>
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
            <SectionIntro index="02" eyebrow="TYPOGRAPHY / VOICE & RHYTHM" title="El tono empieza aquí." description="Harmera abre el plano. Poppins mantiene la lectura clara. Las muestras y tamaños salen de Foundations.tokens.json." />
            <TypeSpecimens tokens={foundationTokens} />
          </section>

          <section className={styles.section} id="gradients">
            <SectionIntro index="03" eyebrow="GRADIENTS / LIGHT & DEPTH" title="Luz con intención." description="Gradientes pensados como iluminación de escena: sirven al foco, acompañan al metraje y dejan respirar al contenido." />
            <GradientLab tokens={gradients} />
          </section>

          <section className={styles.section} id="foundations">
            <SectionIntro index="04" eyebrow="FOUNDATIONS / THE GRID BENEATH" title="Todo tiene medida." description="Espacio, retícula, forma y elevación mantienen el mismo ritmo desde el primer frame hasta el último." />
            <div className={styles.foundationSplit}>
              <article className={styles.measurePanel}><div className={styles.panelHeading}><span>SPACING + LAYOUT</span><code>{spacing.length} tokens</code></div><TokenList tokens={spacing} /></article>
              <article className={styles.shapePanel}><div className={styles.panelHeading}><span>SHAPE + ELEVATION</span><code>{shape.length} tokens</code></div><div className={styles.radiusShowcase}>{shape.filter(({ path }) => path[0] === "shape" && path[1] === "radius").map(({ path, value }) => <div key={path.join(".")} style={{ borderRadius: String(value) }}><span>{path.at(-1)}</span></div>)}</div><TokenList tokens={shape} /></article>
            </div>
          </section>

          <section className={styles.section} id="motion">
            <SectionIntro index="05" eyebrow="MOTION / A MEASURED PULSE" title="La pausa también vive." description="Los reveals usan cortina y nacimiento tipográfico. El led de fase respira solo mientras está en pantalla; los fondos derivan a otra velocidad que el contenido." />
            <div className={styles.motionFeature}><div className={styles.motionPoster}><span className={styles.motionOrbits} aria-hidden="true" /><span className={styles.motionPosterLabel}>MOTION STUDY / 01</span><div className={styles.motionWord}>SLOW<br />CUT<span>.</span></div><div className={styles.motionPosterFoot}><span className={styles.phaseLine} data-latent-motion /><span>SCROLL TO REVEAL</span><span>— {themeName.toUpperCase()}</span></div></div><div className={styles.motionTokens}><div className={styles.panelHeading}><span>MOTION TOKENS</span><code>{motion.length} tokens</code></div><TokenList tokens={motion} /></div></div>
          </section>

          <section className={`${styles.section} ${styles.componentsSection}`} id="components">
            <SectionIntro index="06" eyebrow="COMPONENTS / ACCESSIBILITY" title="Cada detalle responde." description="Dimensiones de controles, relación de aspecto, enfoque visible, contraste y movimiento reducido están definidos como tokens." />
            <div className={styles.componentGrid}><div className={styles.buttonSpecimen}><span>BUTTON / PRIMARY</span><a href="#color">Ver sistema <span>↗</span></a><small>Hover: leve ascenso · focus: ring semántico</small></div><div className={styles.componentTokens}><div className={styles.panelHeading}><span>COMPONENTS + ACCESSIBILITY</span><code>{components.length} tokens</code></div><TokenList tokens={components} /></div></div>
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
