# Video Editor Portfolio — Hero Section

## Status (`2026-12-11`)
Implemented in `portfolio-app/src/components/hero/` (`HeroSection`, `HeroHeader`, `HeroTimeline`, `HeroGridOverlay`, `HeroServices`, `HeroDescription`, `HeroHeadline`, `HeroMedia`, and `hero-content.ts`) and rendered on `/` with pure static DS tokens (`LiveEditor` debug panel purged cleanly in Phase 2).

## Layout, Scroll Curtain & Grid
- Shared CSS Grid: `12` columns on desktop/laptop (`>= 1024px`), `6` columns on tablet (`640px–1023px`), `4` columns on mobile (`< 640px`).
- Full-width canvas (`max-width: none` by default) with lateral margins driven by `gutter-sm` (`--spacing-fluid-gutter-sm`: `clamp(1.125rem, 3.2vw, 2.75rem)` = `18px–44px`), `16px` column gaps, and `min-height: 100svh`.
- Background media (`HeroMedia`) renders edge-to-edge behind the entire grid (`hero-cinema-still.jpg`, swappable to `<video>` cleanly).
- Vertical technical rails measure `[data-hero-ticks]` via `ResizeObserver` so vertical lines start `6px` strictly below `00:00 — 00:30 — 01:00 — 01:30 — 02:00` and never cross above the numerals.
- Sticky theater curtain track (`curtainTrack` at `200svh`, disabled under `prefers-reduced-motion`): Hero lifts `1:1` upward from pixel `1` of scroll (`0px` dead scroll) to reveal the solid `#131a29` Section 2 backdrop underneath (`#work` anchor).

## Content & Visual Highlights
- **Header (`HeroHeader`)**: Persistent transparent/borderless fixed bar with 3-line wordmark **`Christian / Sandoval / Moná`** (`maxHeight`/`opacity` continuous `rAF` scroll contraction dropping `Moná` then `Sandoval` cleanly beneath `Christian`, scaling `Christian` compactly to `0.54` on desktop / `0.84` on mobile), indexed nav links (`Trabajo 01`, `Reels 02`, `Servicios 03`, `Sobre mí 04`) with vertical text-roll hover, and `<PortfolioButton variant="capsule-primary">` (`Agendar llamada`) using `--gradient-mask-capsule`.
- **Services (`HeroServices`)**: `(01) — SERVICIOS` left block (`overline` `0.6875rem`) with 5 editing specialties (`body-lg` `1.125rem` desktop, `body-sm` `0.875rem` `<640px`) and `(EST. 2026 — REEL V1.0)` beneath.
- **Intro & Copy (`HeroDescription`)**: Vertical glass portrait card (`188×210` animated `hero-reel.gif`, `Hola, soy Christian / Editor & Colorista`, modal play trigger) paired with two-tone Spanish copy (`body-lg` `1.125rem` desktop, `body-sm` `0.875rem` `<640px`) highlighting primary editorial ink (`#F3E9CC`) against muted secondary ink (`#969EAA`).
- **Monumental Title (`HeroHeadline`)**: **`FRAME A FRAME`** rendered in Harmera `display-6xl` (`clamp(8rem, 28vw, 28rem)`, up to `448px` at `1920px`), whole-phrase `Text-Birth` clip entrance after the vertical rails, crisp plain `#F3E9CC` ink.

## Pending cleanup
- Populate Section 2 (`#work`) and downstream `#reels`, `#services`, `#about`, and `#contact` sections.
- Replace temporary still/GIF placeholders with final reel footage once supplied.
