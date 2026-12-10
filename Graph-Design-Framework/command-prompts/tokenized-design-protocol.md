# Protocol: Tokenized Design

Use the design-system tokens from the first implementation step. The portfolio application is not present yet; while working in this framework, use the JSON inventory and its preview. Do not assume Next.js, Tailwind, GSAP, or app file paths until the real project is supplied.

## Token sources

- Theme colors: `design-system/Light.tokens.json` and `design-system/Dark.tokens.json`.
- Shared foundations: `design-system/Foundations.tokens.json`.
- Visual inspection: the app's future `/design-system` route. The owner has asked to provide its visual direction before implementation.
- Direction and proposal status: `project-context/sections/design-system/Design-System.md` and `project-context/context.md`.

## Quick reference

- **Color:** semantic surface, text, border, action, accent, status, and overlay tokens from the matching theme JSON.
- **Typography:** Gondens display, Poppins reading/UI, provisional system monospace for data; use `typography.scale.*`.
- **Gradient:** named values under `gradient.*`; use for restrained brand moments or media reveals.
- **Spacing:** `spacing.static.*` for component rhythm and `spacing.fluid.*` for gutters, sections, and layout gaps.
- **Layout:** `layout.section-width.*`, `layout.breakpoint.*`, and `layout.grid.*`.
- **Shape/elevation:** `shape.radius.*`, `shape.border-width.*`, and `elevation.*`.
- **Motion:** `motion.duration.*`, `motion.easing.*`, `motion.stagger.*`, and `motion.scroll.*`; honor reduced motion.
- **Components/accessibility:** `components.*` and `accessibility.*` are initial proposals; review against actual content before migration.

## When editing the app later

After the app and stack are confirmed, map token paths to CSS custom properties using `design-system/README.md`. Avoid raw color, size, spacing, shadow, gradient, and motion values when a token covers the need. A genuinely unique value may be used when it improves the design, but report it and propose a token if it becomes a pattern.

## Preview changes

Do not duplicate token values in the future React page. After the owner supplies its visual direction, have `/design-system` consume the JSON source through the app's token integration. Until then, update the JSON and docs only.
