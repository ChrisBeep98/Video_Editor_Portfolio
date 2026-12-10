# Video Editor Portfolio — Design System

## Status

The system's token source is the JSON inventory in `Graph-Design-Framework/design-system/`. Tokens in `Foundations.tokens.json` are proposals pending explicit approval. The Light and Dark color files preserve the existing semantic color exports. The app scaffold now lives in `portfolio-app/`; its `/design-system` route is intentionally waiting for the owner's design direction.

## Visual direction

An editorial screening room: cinematic near-black for Dark, cool blue-white for Light, Gondens for display, Poppins for reading/UI, and controlled cobalt/amber accents. Film references guide interface color only; each project keeps its original grade. Do not invent portfolio facts or imply the design proposals are approved.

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

- **Display:** Gondens Regular 400. Condensed headlines use neutral tracking and generous line height.
- **Reading/UI:** Poppins 400/500/600. Body sizes run from 0.875rem to 1.125rem; line height is 1.7–1.75.
- **Data:** a system monospace fallback is provisional; choose a final family before migration.
- **Scale:** fluid display sizes, body L/M/S, label, and caption are named tokens in the JSON.

The Gondens demo font is present in `Fonts/gondens-demo/`; confirm its license/use rights before shipping it in the portfolio.

## Gradients

Named CSS gradient values are in the shared JSON under `gradient.*`: `brand-capsule`, `screening-room`, `blue-hour`, `warm-cut`, and `media-vignette`. Use them for small brand moments, media masks, or image reveals. Avoid broad gradient fills behind long reading copy. The media vignette supports legibility and must not recolor footage.

## Other foundations

The shared token inventory also defines:

- Static and fluid spacing, page gutters, section rhythm, and layout gaps.
- Section widths, responsive breakpoints, and 4/8/12-column grid guidance.
- Shape radii, border widths, and five elevation levels.
- Motion durations, CSS easings, stagger values, scroll scrub values, and a reduced-motion value.
- Initial button and media-card dimensions, focus treatment, and contrast targets.

These values are a migration proposal. Tune them against supplied footage, actual page content, responsive layouts, and accessibility review before treating them as final.

## Source-of-truth and workflow

1. Edit shared values in `design-system/Foundations.tokens.json`.
2. Edit theme colors in `design-system/Light.tokens.json` and `Dark.tokens.json` using matching semantic paths.
3. Keep decisions and proposal/approval status synchronized here and in `project-context/context.md`.
4. When the owner supplies the visual direction for `/design-system`, connect this JSON inventory to that route. Do not create a second token source in TSX/CSS.
5. Export the approved tokens to CSS custom properties and Tailwind v4 aliases through the app's documented token integration.

See `design-system/README.md` for the CSS variable naming convention and preview instructions.
