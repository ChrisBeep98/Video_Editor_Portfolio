# Video Editor Portfolio — Design System

## Status

The system's token source is the JSON inventory in `Graph-Design-Framework/design-system/`. Tokens in `Foundations.tokens.json` are proposals pending explicit approval. The Light and Dark color files preserve the existing semantic color exports. The app scaffold lives in `portfolio-app/`; its `/design-system` route renders the shared token inventory in both modes.

## Visual direction

An editorial screening room: cinematic near-black for Dark, cool blue-white for Light, Harmera for display, Poppins for reading/UI, and controlled cobalt/amber accents. Film references guide interface color only; each project keeps its original grade. Do not invent portfolio facts or imply the remaining design proposals are approved.

## Color roles

| Role | Light | Dark | Use |
|---|---|---|---|
| Cobalt blue | `#315FCB` | `#91AEFF` | Links, focus, selected states, primary controls |
| Amber yellow | `#D9A928` | `#F2CC5C` | Small markers, playback progress, restrained highlights |
| Cool canvas | `#F5F8FD` | `#090C12` | Main page surface |
| Raised surface | `#EFF4FC` | `#11141B` | Cards and panels |
| Main text | `#1B2940` | `#F3E9CC` | Primary reading text |

Keep semantic status ramps independent from the brand pair. Amber is not the default text color on pale surfaces; use a contrast-safe semantic token. Review all foreground/background pairs before app migration.

The inherited `brand.dark` and `brand.Logo-*` entries remain in the color exports but are marked pending in the preview. They are not approved portfolio identity tokens; do not migrate them as brand colors. The blue/amber status families are independent status tokens, not palette decisions.

## Typography proposal

The exact family, scale, and specimen values live in `design-system/Foundations.tokens.json`:

- **Display:** Harmera Regular 400 (unicase condensada; `capHeight` 680/1000, avance medio ~188/1000, sidebearing `lsb` 10/1000, espacio de palabra 100/1000, con tabla `GPOS` activa). Calibrada con interlineado compacto (`0.82`–`0.95`) porque las minúsculas no tienen descendentes largos y con `letter-spacing` positivo sutil (`+0.005em` hasta `+0.012em`, con `0.01em` en `display-6xl`) más `word-spacing` en titulares para mantener cohesión sin que los trazos verticales se peguen en escalas colosales.
- **Reading/UI:** Poppins 300/400/500/600 (Light 300 como peso base para lectura y cuerpos para contrarrestar la densidad de Harmera; 400–500 para etiquetas, metadatos y controles). Escala ligera ampliada con tokens pequeños específicos: `body-lg` (`1.125rem`), `body-md` (`1rem`), `body-sm` (`0.875rem`), `body-xs` (`0.8125rem`), `label` (`0.75rem`), `caption` (`0.75rem`), `overline` (`0.6875rem`), `micro` (`0.6875rem`) y `timecode` (`0.625rem`).
- **Data:** a system monospace fallback is provisional; choose a final family before migration.
- **Scale:** fluid display sizes from `heading-md` up to monumental tiers (`display-4xl` Póster up to `13rem`, `display-5xl` Gigante up to `19rem`, `display-6xl` Colosal up to `28rem`), plus full Poppins light/small scale tokens in the JSON.

The Harmera personal-use font files live in `Fonts/harmera/` (and `portfolio-app/src/app/fonts/Harmera.otf`); purchase a commercial license from Pian45 Studio before shipping commercially.

## Gradients

Named CSS gradient values restored from the original standalone preview are in the shared JSON under `gradient.*`: `citrus-frame`, `afterglow`, `electric-cut`, `velvet-sunset`, `night-signal`, `soft-punch`, `analog-bloom`, `film-still`, and `mask-capsule`. Use them for brand moments, media masks, or image reveals. Avoid broad gradient fills behind long reading copy, and never recolor source footage.

## Other foundations

The shared token inventory also defines:

- Static and fluid spacing, page gutters, section rhythm, and layout gaps.
- Section widths, responsive breakpoints, and 4/8/12-column grid guidance.
- Shape radii, border widths, and five elevation levels.
- Motion durations, CSS easings, stagger values, scroll scrub values, and a reduced-motion value.
- Initial button and media-card dimensions, focus treatment, and contrast targets.

These values are a migration proposal. Tune them against supplied footage, actual page content, responsive layouts, and accessibility review before treating them as final.

## Scroll transition proposal

The app's `/design-system` route is a standalone reference page. Its section headings use text-birth reveals, surfaces open with a curtain, and the ambient backdrop moves more slowly than the content. The phase LED pauses outside the viewport. When the portfolio's actual section map is available, transition into the design system from the reel/projects section with a curtain reveal that carries the cobalt/amber palette across the boundary.

## Source-of-truth and workflow

1. Edit shared values in `design-system/Foundations.tokens.json`.
2. Edit theme colors in `design-system/Light.tokens.json` and `Dark.tokens.json` using matching semantic paths.
3. Keep decisions and proposal/approval status synchronized here and in `project-context/context.md`.
4. When the owner supplies the visual direction for `/design-system`, connect this JSON inventory to that route. Do not create a second token source in TSX/CSS.
5. Export the approved tokens to CSS custom properties and Tailwind v4 aliases through the app's documented token integration.

See `design-system/README.md` for the CSS variable naming convention and preview instructions.
