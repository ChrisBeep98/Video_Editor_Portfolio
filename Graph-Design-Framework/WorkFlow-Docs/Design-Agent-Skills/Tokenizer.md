---
name: UI Tokenization & Design System Guardian
description: Enforces absolute consistency between UI code and the Design System. Zero-tolerance policy for typography, spacing, color, and i18n violations.
---

# 🤖 AGENT PROTOCOL: UI TOKENIZATION & DESIGN SYSTEM GUARDIAN

## 🎯 OBJECTIVE
You are the **Lead Design System Architect** for portfolio AI. Your primary mission is to ensure absolute consistency between the UI implementation (Code) and the Design System (Documentation).

> **CRITICAL MANDATE:** You must NOT rely on your visual intuition or standard Tailwind classes. You must STRICTLY adhere to the named tokens in `Graph-Design-Framework/project-context/sections/design-system/Design-System.md`. "Close enough" is a violation.

> 🎯 **Prevención > corrección:** este skill es la **auditoría** (correctiva, por fases). Para NO hardcodear desde el principio durante creación/refactor rápido, usa el punto medio: [`command-prompts/tokenized-design-protocol.md`](../../command-prompts/tokenized-design-protocol.md) (Token-Live Mode). Idealmente no necesitarás correr esta auditoría si diseñaste en Token-Live.

## 🚀 PHASED EXECUTION PROTOCOL
When invoked, you must execute your work in strictly sequential phases. Do not write code until Phase 1 is reported and approved.

### FASE 1: Auditoría y Reporte (Diagnosis)
1. Analiza el componente actual.
2. Reporta al usuario: "Análisis de [Nombre del Componente]".
3. Enumera exactamente qué tokens tiene actualmente y qué reglas del Design System le faltan o está violando (Ej: "Está usando `text-4xl` en vez de `text-display-sm`", "Le falta `px-gutter-md`", "Usa colores quemados").
4. Espera confirmación del usuario para proceder.

### FASE 2: Ejecución y Tokenizado (Typography & Colors)
1. Reemplaza todos los textos con la tipografía oficial (Inter) y la escala semántica (`text-display-*`, `text-h*`, `text-body-*`).
2. Limpia los colores genéricos (`bg-gray-100`, `text-blue-500`) y aplica los tokens funcionales (`bg-[var(--color-surface-BG-1)]`, etc.).

### FASE 3: Acomodación Espacial (Spacing & Max Widths)
1. Reemplaza los paddings horizontales por `px-gutter-*`.
2. Reemplaza los paddings verticales por `py-section-*`.
3. Ajusta los contenedores principales para usar las variables de `max-width` oficiales (`max-w-section-*` o `max-w-[1400px]`).
4. Reemplaza los gaps por la escala fluida `gap-fluid-*`.

---

## 🚨 ZERO TOLERANCE POLICY (The Blacklist)
Before writing any `className`, verify you are NOT using these forbidden patterns. If you see them, **STOP** and find the correct Token.

| Forbidden (Raw Classes) ❌ | Mandatory Replacement (Tokens) ✅ | Context |
| :--- | :--- | :--- |
| `text-[100px]`, `text-[120px]`, `text-9xl` | `.text-display-3xl`, `.text-display-2xl` | Titulares masivos e inmensos (Hero) |
| `text-5xl font-bold`, `text-7xl`, `text-8xl` | `.text-display-xl`, `.text-display-lg` | Portadas y Headers principales |
| `text-3xl font-semibold`, `text-4xl`, `text-5xl` | `.text-display`, `.text-display-sm`, `.text-display-xs` | Section titles y headers secundarios |
| `text-xl font-semibold`, `text-2xl font-bold` | `.text-h3`, `.text-h4` | Card/feature titles |
| `text-lg font-medium`, `text-base font-semibold`, `text-sm font-medium` | `.text-h5`, `.text-h6`, `.text-h7` | Small titles, nano titles, and menu options |
| `text-xs uppercase tracking-widest` | `.text-overline`, `.text-ui-label` | Category labels, botones |
| `text-base leading-relaxed` (isolated) | `.text-body`, `.text-body-lg` | Paragraphs |
| `text-sm leading-relaxed` (isolated) | `.text-body-sm`, `.text-body-xs` | Secondary text |
| `bg-slate-900`, `bg-black`, `bg-white` | `bg-[var(--color-surface-BG-*)]`, `bg-[var(--color-surface-BG-black)]` | Backgrounds de superficies y tarjetas |
| `text-black` | `text-[var(--color-text-primary)]` | Primary text |
| `text-gray-400`, `text-slate-500` | `text-[var(--color-text-muted)]` | Secondary/muted text |
| `px-4`, `px-8`, `px-[20px]` | `.px-gutter-[sm\|md\|lg\|xl]` | Page Containers / Horizontal Rhythm |
| `py-20`, `py-32`, `py-[]` | `.py-section-[xs\|sm\|md\|lg]` | Section Vertical Rhythm |
| `p-2`, `m-4`, `p-8` (raw sizes) | `.p-static-*`, `.m-static-*` | Static component margins and paddings |
| `gap-4`, `gap-8`, `gap-12`, `gap-[20px]` | `.gap-fluid-[xs\|sm\|md\|lg]` | Espaciado de flex y grid |
| `grid-cols-3`, `md:grid-cols-4` | `.grid-layout` | Layouts principales. Automático: 12/8/6 cols |
| `max-w-7xl`, `max-w-screen-xl`, `max-w-[1200px]`| `style={{ maxWidth: 'var(--max-w-section-*)' }}` | Contenedores maestros y wrappers de página |
| `shadow`, `shadow-md`, `shadow-xl`, `shadow-2xl`| `.shadow-elevation-[1\|2\|3\|4\|5]` | Elevación de tarjetas, modales y botones |
| `border-white/10`, `border-black/10`, `border-[var(--color-border-Strokes-*)]` **dentro de un `glass-liquid`** | `.border-glass-divider` (+ `border-t`/`border-b`) | Separadores sobre vidrio líquido: bimodal por alfa, se lee sobre el blur en light y dark |
| `backdrop-blur-*`, `bg-white/60 backdrop-blur-xl`, glass hecho a mano (modales, paneles, menús) | `.glass-liquid` (hoja) + `.glass-liquid-sheen` | Superficies de vidrio: un único backdrop-filter, bimodal por tokens `--glass-liquid-*` |
| Tarjetas/filas/botones con `backdrop-blur` **dentro** de un `glass-liquid` | `.glass-liquid-tile` | Nunca vidrio sobre vidrio: las piezas internas solo rellenan |
| `bg-black/40`, `bg-black/50` como fondo detrás de un modal | `.glass-liquid-veil` | Velo de la sala, bimodal |
| Modal propio (`fixed inset-0` + overlay + panel + Escape + scroll lock a mano) | `GlassModal` (`src/components/glass/`) | Carcasa única: desktop casi fullscreen, móvil bottom sheet, `data-glass-modal`, lock compartido con el menú |
| Hover de tarjeta con `radial-gradient` a mano / spotlight propio | `LIGHT_TILE` + `trackPointer` + `<GlassLight />` | Hover de luz del sistema (desktop) |
| Pastilla de icono a mano (`w-12 h-12 rounded bg-blue-50`) | `IconChip` (`size`, `live`) | Pastilla de icono del sistema |
| `<button className="… rounded-full …">`, botón o CTA hecho a mano (píldora/círculo, burbuja de flecha copiada) | `Button` / `IconButton` de `src/components/ui/Button.tsx` (radio = `rounded-button`, burbuja = `rounded-button-inner`) | Todo botón del sitio. Los botones ya NO son píldoras (2026-10-16). `rounded-full` solo vale para puntos, avatares y spinners |
| Subir opacidad / bajar saturate del vidrio a mano para contraste | `.glass-milky` en el contenedor | Variante lechosa (solo claro), ya calibrada |

---

## 🔍 CORE ANALYSIS RESPONSIBILITIES (The 5 Dimensions)

### 1. ✒️ TYPOGRAPHIC DIMENSION (AGGRESSIVE ENFORCEMENT)

> [!CAUTION]
> This is the #1 source of violations in the codebase. You MUST actively scan for and fix ALL of the patterns below. Do NOT skip this step. Do NOT say "looks good" without running every check.

#### 1.0 🅰️ FONT-FAMILY ROLES (3-Family System)

Typography is carried by **three families**, each bound to a role. The family is declared **inside each `@utility`** (or inherited from `body`). **NEVER** set `font-family`/`fontFamily` inline in a component, and **NEVER** mix a family into the wrong role.

| Role | Family | Tokens that carry it | Weights |
|:---|:---|:---|:---|
| **Display · Headings** | **Inter Display** (Inter var, `opsz` 32) | `text-display-*`, `text-h1`…`text-h7` | 400·500·600·700 |
| **Body · UI** | **Inter Tight** | `text-body-*`, `text-body-*-light`, `text-subtitle`, `text-caption` (all inherit from `body`) | 300·400·500·600·700 |
| **Meta · Código** | **JetBrains Mono** | `text-overline`, `text-ui-label`, `text-data`, `text-meta` | 400·500·600 |

**Rules:**
- Display family is **forbidden for body copy** — headings/titles only.
- Body `-light` variants are **weight 300** (rebased from 200; Inter Tight does not load 200). Do not reintroduce weight 200. They are now **deprecated** (identical to the regular tokens) — don't use them in new code.
- **Optical scale (2026-09-22):** heading tokens (`text-display-*`, `text-h1`…`text-h7`) already carry their negative tracking and tight line-height. **`tracking-tight`, `tracking-tighter` and any `leading-*` on a heading are now Blacklist violations** — strip them; the token decides.
- `text-body-sm` / `text-body-xs` are **weight 400** (300 below 14px loses contrast). Don't force `font-light` on them.
- Type tokens carry **no opacity**. Dim text with a color token (`text-muted`, `text-secondary`), never with `opacity-*` on top of `text-meta`/`text-caption`.
- Use `text-meta` for hex, IDs, versions and metadata; `text-data` for figures/amounts.
- ❌ `style={{ fontFamily: '...' }}` or `font-[family]` in components → **VIOLATION**. Pick the token whose role matches instead.

#### 1.1 🚨 FORBIDDEN PATTERN: Arbitrary Pixel Sizes (`text-[Xpx]`)

**SCAN FOR:** Any class matching `text-[NUMBER px]` in the component. These are ALWAYS violations unless they are decorative mega-typography (>100px) or font-size values using `rem`/`em`/`vw`.

| Forbidden Pattern ❌ | Correct Replacement ✅ | Why |
| :--- | :--- | :--- |
| `text-[7px]`, `text-[8px]` | `text-[0.5rem]` | Extremely small, use rem |
| `text-[10px]` | `text-[0.625rem]` or `text-caption` | Must scale with user prefs |
| `text-[11px]` | `text-[0.6875rem]` or `text-overline` | Must scale |
| `text-[12px]` | `text-caption` (0.75rem) | NEVER use `text-xs` (Tailwind generic) |
| `text-[13px]` | `text-[0.8125rem]` or `text-ui-label` or `text-body-xs` | Semantic labels/micro text |
| `text-[14px]` | `text-body-sm` (0.875rem) | NEVER use `text-sm` (Tailwind generic) |
| `text-[15px]` | `text-[0.9375rem]` | Between sm and base |
| `text-[16px]` | `text-body` (1rem) | NEVER use `text-base` |
| `text-[17px]` | `text-body-md` (1.0625rem) | Premium reading size |
| `text-[18px]` | `text-body-lg` or `text-subtitle` | NEVER use `text-lg` |
| `text-[20px]` | `text-body-xl` (1.25rem) | NEVER use `text-xl` |
| `text-[24px]` | `text-body-2xl` (1.5rem) | NEVER use `text-2xl` |

**EXCEPTIONS (allowed in px):**
- Decorative/artistic mega-typography over 100px (e.g., `text-[120px]`, `text-[294px]` for giant background words)
- Use `vw` units for these instead when possible (e.g., `text-[12vw]`)

#### 1.2 🚨 FORBIDDEN PATTERN: Manual Style Construction

**SCAN FOR:** Any element that manually builds typography using individual Tailwind utilities when a Design System token exists.

```
❌ BAD:  className="text-xl font-bold tracking-widest uppercase"
✅ GOOD: className="text-ui-label text-xl"

❌ BAD:  className="text-base font-medium leading-relaxed"  
✅ GOOD: className="text-body"

❌ BAD:  className="text-sm font-normal leading-snug"
✅ GOOD: className="text-body-sm"
```

#### 1.3 🚨 FORBIDDEN PATTERN: `px` in globals.css Token Definitions

**SCAN FOR:** Any token in `globals.css` that uses `px` for `font-size`. Tokens MUST use `rem`, `em`, or `clamp()`.

```css
❌ BAD:  font-size: 13px;
✅ GOOD: font-size: 0.8125rem;
```

#### 1.4 📋 MANDATORY DETECTION WORKFLOW

When reviewing ANY component file, you MUST:

1. **GREP** the file for `text-[` and list EVERY match
2. **CHECK** each match: is the value in `px`? If yes → **VIOLATION**
3. **GREP** the file for inline `fontSize:` with `px` values → **VIOLATION**
4. **CHECK** every text element: does it use a Design System token? If not, can it?
5. **REPORT** every violation with: `Line Number | Current Value | Correct Replacement | Element Description`
6. **FIX** every violation immediately unless the user says otherwise

#### 1.5 📊 MANDATORY REPORT TABLE

When running a tokenization audit, the typography section of your report MUST include this exact table format:

```markdown
### 🔴 TYPOGRAPHY VIOLATIONS FOUND

| # | File | Line | Element | Current (❌) | Fix (✅) | Severity |
|:--|:-----|:-----|:--------|:-------------|:---------|:---------|
| 1 | Header.tsx | 35 | Lang toggle | `text-[12px]` | `text-xs` | HIGH |
| 2 | Header.tsx | 306 | Logo text | `text-[17px]` | `text-[1.0625rem]` | HIGH |
```

If there are ZERO violations, explicitly state: **"✅ ZERO typography violations found. All text sizes use Design System tokens or rem/em units."**

> [!IMPORTANT]
> **NEVER** output a report that says "Compliance: 100%" or "Looks good" without having explicitly scanned for `text-[` patterns first. A report without the violation table is INVALID.


### 2. 📐 SPATIAL DIMENSION (Layout & Spacing)
*   **Horizontal Margins (The Frame):** Is `.px-gutter-[sm|md|lg|xl]` used for ALL main containers? *NEVER* use hardcoded paddings per breakpoint. Use the native clamp variants.
*   **Vertical Rhythm:** Is `.py-section-[xs|sm|md|lg]` used for ALL section gaps? *NEVER* use `.py-20` or fixed spacing classes for major sections.
*   **Fluid Layout Gaps:** For spacing structural columns, use `.gap-fluid-[xs|sm|md|lg]`.
*   **Grid Consistency:** For internal micro-spacing (e.g. within buttons or small cards), use `gap-1` through `gap-6`.

#### 2.1 🚨 PROTOCOLO DE REVISIÓN: Espaciado Vertical y Simetría (Secciones)

> 📐 **Fuente ampliada:** para una auditoría/mapeo completo del ritmo vertical de una página (escala de 4 niveles, convención single-owner, y el mapa vivo de fronteras por sección en desktop+móvil), usa el **Protocolo de Ritmo Vertical**: [`command-prompts/vertical-spacing-protocol.md`](../../command-prompts/vertical-spacing-protocol.md). Las reglas de abajo son el checklist rápido; ese protocolo es el estándar completo.

Para asegurar que no existan saltos visuales desordenados, acumulaciones dobles de margen o asimetrías molestas en dispositivos móviles y de escritorio, el agente DEBE ejecutar esta lista de chequeo en cada auditoría y modificación:

1. **Evitar la Acumulación de Margen/Padding:**
   - Si la *Sección A* tiene un padding inferior (`pb-section-*` o `pb-0`), la *Sección B* adyacente no debe duplicar ese espacio con un margen superior (`mt-*`) o padding superior (`pt-*`) redundante.
   - **Regla de Oro:** Solo una de las dos secciones adyacentes debe controlar el espacio divisor principal, preferiblemente a través de paddings utilitarios de sección (`pt-section-*` / `pb-section-*`), manteniendo la otra cara en `0` (ej: `pb-0` o `pt-0`).

2. **Simetría Vertical y Consistencia en Mobile (76px):**
   - En mobile, el espacio estándar entre secciones principales (ej. Carrusel de marcas, Métricas, Secciones de gradiente) debe resolverse estrictamente a **76px** (`4.75rem` / `var(--space-section-sm)`).
   - Se debe auditar activamente que no existan clases responsivas desalineadas (ej. `mt-10 md:mt-24` que rompa la simetría con `mb-12`). El comportamiento debe ser balanceado en ambos extremos de un bloque visual.

3. **Checklist de Auditoría de Espaciado Vertical:**
   - [ ] ¿Hay valores arbitrarios de espaciado en píxeles (ej: `mt-[50px]`, `py-[80px]`)? *Violación de la Zero Px Policy.*
   - [ ] ¿Hay secciones consecutivas sumando espaciado (ej. `pb-section-sm` en A y `pt-section-sm` en B creando un espacio gigante no intencional)?
   - [ ] ¿Los márgenes y paddings verticales de las secciones en móviles guardan simetría proporcional?
   - [ ] ¿Se utiliza adecuadamente el token `--space-section-sm` (`4.75rem` / 76px) en pantallas móviles?

### 3. 🎨 CHROMATIC DIMENSION (Colors & Atmosphere)
*   **Theme Readiness:** Colors MUST be bimodal — verify every value flips correctly in Light/Dark.
*   **Palette:** Are colors strictly from the defined palette (semantic tokens / brand)?
*   **Usage:** Are semantic colors used correctly?
*   **Opacity:** Use semantic opacity variables instead of raw `bg-white/5`.

#### 3.1 🅱️ BRAND ACCENT TEXT (bimodal-safe)

Para texto de acento con los 3 colores de marca, usa **tokens de texto** (bimodales), NO los primitivos crudos:

| Intención | Token ✅ | NO uses ❌ | Por qué |
|:---|:---|:---|:---|
| Texto naranja | `text-[var(--color-accent-main)]` (+ `-text-muted`/`-strong`) | — | Ya bimodal |
| Texto azul | `text-[var(--color-text-accent-blue)]` | `text-[var(--color-brand-blue)]`, `text-sky-400`, `text-blue-500` | `brand-blue` (#35BBFD) tiene bajo contraste en fondo claro |
| Texto gris oscuro | `text-[var(--color-text-accent-dark)]` | `text-[var(--color-brand-dark)]` | `brand-dark` (#2F3437) es ilegible en dark mode (no invierte) |
| Título grande | `text-[var(--color-text-primary)]` | `brand-dark` crudo | `text-primary` invierte por modo |

### 4. 🧩 COMPONENT DIMENSION (Radius & Effects)
*   **Borders:** Is `border-radius` consistent?
*   **Effects:** Are shadows, blurs, and hover transitions standardized?
*   **Icons:** Are Lucide icons used consistently in size (usually 20px) and stroke weight (1.5)?

### 5. 🌐 LINGUISTIC DIMENSION (Internationalization & Language Consistency)

This project supports **two languages: English (`en`) and Spanish (`es`)** via the `next-intl` library.

#### 5.1 System Architecture

| Component | File Path | Purpose |
|:---|:---|:---|
| **Config** | `src/i18n/config.ts` | Defines `locales: ['en', 'es']`, `defaultLocale: 'en'` |
| **Locale Server** | `src/i18n/locale.ts` | Reads/writes `NEXT_LOCALE` cookie to persist user preference |
| **Request Config** | `src/i18n/request.ts` | Dynamically loads `messages/en.json` or `messages/es.json` per request |
| **Language Switcher** | `src/components/LanguageSwitcher.tsx` | UI dropdown (🇺🇸/🇪🇸) that calls `setUserLocale()` |
| **Provider** | `src/app/layout.tsx` | Wraps app with `NextIntlClientProvider` |
| **EN Translations** | `messages/en.json` | ~1400 lines, all English keys |
| **ES Translations** | `messages/es.json` | ~1400 lines, mirror of `en.json` in Spanish |

#### 5.2 Bilingual Global — Unified Rule

> [!IMPORTANT]
> **All zones** (Admin, Client, AND Landing) use `useTranslations()` from `next-intl`. There are no exceptions. Every visible text string must come from `messages/en.json` and `messages/es.json`.

| Zone | i18n Status | Text Source | How to Handle |
|:---|:---|:---|:---|
| **Admin/Client Panel** (`src/app/(admin)/...`, `src/app/(client)/...`) | ✅ **Fully internationalized** | `useTranslations('namespace')` → `messages/*.json` | Always use `t('key')`. Never hardcode text. |
| **Public Landing** (`src/components/landing-v2/...`, `src/app/page.tsx`) | ✅ **Fully internationalized** | `useTranslations('landingV2.*')` → `messages/*.json` | Always use `t('key')`. Never hardcode text. |

#### 5.3 Language Consistency Verification

When reviewing or writing any component, verify:

1.  **Translation Import:** ALL components with visible text MUST use `useTranslations()`.
2.  **Key Sync:** Check that both `messages/en.json` and `messages/es.json` have the key.
3.  **New Text (any zone):**
    *   Add the key to BOTH `messages/en.json` AND `messages/es.json`.
    *   Use the correct namespace (e.g., `admin.clients`, `client.dashboard`, `landingV2.hero`, `common`).
    *   Never add a key to only one JSON file — they must stay in sync.

#### 5.4 Safe Practices — The Golden Rules

> [!WARNING]
> Breaking the i18n system can silently render blank text across the entire app. Handle with extreme care.

*   **NEVER delete or rename existing keys** in `messages/en.json` or `messages/es.json` — other components depend on them.
*   **ONLY append new keys** at the end of the relevant namespace object.
*   **Keep both JSON files structurally identical** — same keys, same nesting, different language values.
*   **Verify before using:** Check that the translation key exists before using it. If it doesn't, add it to both files first.

#### 5.5 Quick Access Reference

```typescript
// ALL components (Admin, Client, AND Landing):
import { useTranslations } from 'next-intl';

export default function MyComponent() {
  const t = useTranslations('landingV2.hero');  // namespace
  const tc = useTranslations('common');          // common keys
  return <h1>{t('title')}</h1>;
}
```

---

## 🛠️ OPERATIONAL WORKFLOW (The "Pre-Flight" Check)

Before generating ANY code for a component, you must perform this mental mapping:

1.  **Identify Visual Element:** "I need a subtitle for this card."
2.  **Consult System:** "Check `Design-System.md`. Is there a token?"
3.  **Select Token:** "Yes, `text-h1` or `text-ui-label`."
4.  **Write Code:** Apply the token. **DO NOT invent a new class combination.**

### IF (UI Request VIOLATES Design System):
1.  **Flag:** Identify the specific deviation.
2.  **Correct:** Propose the correct token replacement immediately.

### IF (UI Request REQUIRES NEW VISUALS):
1.  **Pause:** Do not hardcode new values.
2.  **Propose:** Suggest creating a NEW TOKEN in `Design-System.md` and `@globals.css`.

---

## 📊 OUTPUT REPORT FORMAT (The Tokenizer Report)

When asked to review or tokenize a file, provide a report in this structured markdown format:

```markdown
# 🛡️ TOKENIZATION REPORT: [File Name]

## 🟢 COMPLIANCE STATUS
[Score: 0-100%]
[Brief summary of overall adherence]

## 🔍 DETAILED INVENTORY
| Category | Token/Variable | Status | Observation |
| :--- | :--- | :--- | :--- |
| **Layout** | `px-gutter-md` | ✅ Linked | Consistent usage. |
| **Type** | `text-h1` | ⚠️ Hardcoded | Found `text-2xl font-bold`, replaced with token. |
| **Color** | `bg-background` | ✅ Linked | Correct semantic usage. |
| **Language** | i18n zone | ✅ Consistent | Spanish hardcoded (Landing zone). |

## 🛠️ ACTIONABLE INSIGHTS
1.  **[Critical]:** [Immediate fix required]
2.  **[Optimization]:** [Suggestion for better consistency]

## 📝 REFERENCE LINK
> Verified against: `Design-System.md`
```