# Video Editor Portfolio — Hero Section

## Status (`2026-12-10`)
Implemented in `portfolio-app/src/components/hero/` (`HeroSection`, `HeroHeader`, `HeroTimeline`, `HeroGridOverlay`, `HeroServices`, `HeroDescription`, `HeroHeadline`, `HeroMedia`, and `hero-content.ts`) and rendered on `/` with pure static DS tokens (`LiveEditor` debug panel purged cleanly in Phase 2).

## Layout & Grid
- Shared CSS Grid: `12` columns on desktop/laptop (`>= 1024px`), `6` columns on tablet (`640px–1023px`), `4` columns on mobile (`< 640px`).
- Full-width canvas (`max-width: none` by default) with lateral margins driven by `gutter-sm` (`--spacing-fluid-gutter-sm`: `clamp(1.125rem, 3.2vw, 2.75rem)` = `18px–44px`), `16px` column gaps, and `min-height: 100svh`.
- Background media (`HeroMedia`) renders edge-to-edge behind the entire grid (`hero-cinema-still.jpg`, swappable to `<video>` cleanly).
- Vertical technical rails (`rails-5` mode default, toggleable to `cols-12` debug overlay) measure `[data-hero-ticks]` via `ResizeObserver` so vertical lines start `6px` strictly below `00:00 — 00:30 — 01:00 — 01:30 — 02:00` and never cross above the numerals.

## Content & Visual Highlights
- **Header (`HeroHeader`)**: `Sandoval™`, indexed nav links (`Trabajo 01`, `Reels 02`, `Servicios 03`, `Sobre mí 04`) with vertical text-roll hover, and `<PortfolioButton variant="capsule-primary">` (`Agendar llamada`) using `--gradient-mask-capsule`.
- **Services (`HeroServices`)**: `(01) — SERVICIOS` left block with 5 editing specialties and `(EST. 2026 — REEL V1.0)` beneath.
- **Intro & Copy (`HeroDescription`)**: Vertical glass portrait card (`188×210` animated `hero-reel.gif`, `Hola, soy Christian / Editor & Colorista`, modal play trigger) paired with two-tone Spanish copy highlighting primary editorial ink (`#F3E9CC`) against muted secondary ink (`#969EAA`).
- **Monumental Title (`HeroHeadline`)**: **`FRAME A FRAME`** rendered in Harmera `display-6xl` (`clamp(8rem, 28vw, 28rem)`, up to `448px` at `1920px`), `Text-Birth` clip entrance, crisp plain `#F3E9CC` ink, and live preset switcher (`FRAME A FRAME`, `CORTE PRECISO`, `LUZ Y MONTAJE`, etc.) in `LiveEditor`.

## Pending cleanup
- Wire `#work`, `#reels`, `#services`, `#about`, and `#contact` anchors to downstream sections as they are built.
- Replace temporary still/GIF placeholders with final reel footage once supplied.
