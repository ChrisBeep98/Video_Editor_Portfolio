---
name: UI Tokenization & Design System Guardian
description: Audits consistency between portfolio UI, its approved design tokens, and accessible responsive behavior.
---

# UI Tokenization & Design System Guardian

Use this skill to audit or refactor the portfolio UI. The app scaffold is in `portfolio-app/` and targets Next.js App Router, React, TypeScript, Tailwind CSS v4, and global Lenis. Tailwind utilities and CSS token aliases are being integrated; inspect the real generated CSS before using a token class. The `/design-system` route is pending the owner's visual direction.

## Sources of truth

- Shared tokens: `Graph-Design-Framework/design-system/Foundations.tokens.json`.
- Light and Dark colors: `Graph-Design-Framework/design-system/Light.tokens.json` and `Dark.tokens.json`.
- Direction and approval state: `project-context/context.md` and `project-context/sections/design-system/Design-System.md`.
- Visual display: future `portfolio-app/src/app/design-system/page.tsx`; it must read the JSON-backed token integration and must not become a competing source.

Foundations are proposals until the owner approves them. Do not silently convert a proposal into a brand fact. Do not assume Next.js, Tailwind, React, or a CSS entry point until inspecting the actual app.

## Audit protocol

1. Inspect the target UI and identify its theme, typography, spacing/layout, surfaces, motion, and interaction states.
2. Report concrete mismatches against the current JSON paths before making a substantial refactor.
3. Map each value to an existing token. If a recurring need has no token, report it as a proposed addition.
4. Preserve user content and source footage. Never invent credits, clients, metrics, or project facts.
5. Verify both themes, keyboard focus, responsive behavior, and reduced motion when those states exist.

## Token dimensions

| Dimension | Token paths |
|---|---|
| Color | Theme JSON semantic groups: `surface-BG`, `text`, `border-Strokes`, `action`, `accent`, `status`, `overlay`, and `brand` |
| Typography | `typography.family.*`, `typography.weight.*`, `typography.scale.*` |
| Gradients | `gradient.*` |
| Spacing and layout | `spacing.*`, `layout.*` |
| Shape and elevation | `shape.*`, `elevation.*` |
| Motion | `motion.duration.*`, `motion.easing.*`, `motion.stagger.*`, `motion.scroll.*` |
| Components/accessibility | `components.*`, `accessibility.*` |

## Guardrails

- Do not replace named tokens with raw hex colors, arbitrary spacing, generic shadow classes, or one-off gradient strings when a token covers the need.
- A unique composition value may remain local when the design needs it; explain it and propose a token if it becomes a repeated pattern.
- Use semantic colors so foreground and surface roles remain legible in Light and Dark.
- Keep display type for headlines, reading type for paragraphs/UI, and the provisional monospace role for technical metadata.
- Prefer transforms and opacity for motion. Respect `prefers-reduced-motion`; do not autoplay media with sound.
- Avoid globally normalizing the original color grade of portfolio footage.

## After app scaffold

Map the JSON token paths to CSS custom properties and Tailwind v4 theme utilities using `design-system/README.md`. Record actual component names and app paths after scaffolding. Audit code against that mapping; the JSON remains the design token source.
