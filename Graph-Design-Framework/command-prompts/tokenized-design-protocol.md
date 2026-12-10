# Protocol: Tokenized Design

Use the design-system tokens from the first implementation step. While working in `portfolio-app`, map CSS custom properties and Tailwind utilities from `portfolio-app/src/app/globals.css` (generated from `design-system/*.tokens.json`) and verify token fidelity against `/design-system`.

## Token sources

- Theme colors: `design-system/Light.tokens.json` and `design-system/Dark.tokens.json`.
- Shared foundations: `design-system/Foundations.tokens.json`.
- Visual inspection: the app's `/design-system` route, which reads the shared JSON inventory in Light and Dark modes.
- Direction and proposal status: `project-context/sections/design-system/Design-System.md` and `project-context/context.md`.

## Quick reference

- **Color:** semantic surface, text, border, action, accent, status, and overlay tokens from the matching theme JSON.
- **Typography:** Harmera display (`--font-display`, unicase condensed), Poppins reading/UI (`--font-reading`, weights `300`/`400`/`500`/`600`), provisional system monospace for data; use `typography.scale.*` and utilities like `.text-display-6xl` or `--typography-scale-*`.
- **Gradient:** named values under `gradient.*`; use for restrained brand moments or media reveals.
- **Spacing:** `spacing.static.*` for component rhythm and `spacing.fluid.*` for gutters, sections, and layout gaps.
- **Layout:** `layout.section-width.*`, `layout.breakpoint.*`, and `layout.grid.*`.
- **Shape/elevation:** `shape.radius.*`, `shape.border-width.*`, and `elevation.*`.
- **Motion:** `motion.duration.*`, `motion.easing.*`, `motion.stagger.*`, and `motion.scroll.*`; honor reduced motion.
- **Components/accessibility:** `components.*` and `accessibility.*` are initial proposals; review against actual content before migration.

## When editing the app

Follow `design-system/README.md` (`:root` for Light + Foundations, `[data-theme="dark"]` for Dark) and `portfolio-app/src/app/globals.css`. Reuse shared primitives such as `portfolio-app/src/components/ui/PortfolioButton.tsx` and `portfolio-app/src/lib/motion.ts`. Avoid raw color, size, spacing, shadow, gradient, and motion values when a token covers the need. A genuinely unique value may be used when it improves the design, but report it and propose a token if it becomes a pattern.

## Preview changes

Do not duplicate token values in app components. `/design-system` imports the JSON sources directly and renders CSS variables defined in `globals.css`. Whenever tokens change in JSON, update `portfolio-app/src/app/globals.css` (and `src/lib/motion.ts` if motion tokens change) alongside the JSON files.
