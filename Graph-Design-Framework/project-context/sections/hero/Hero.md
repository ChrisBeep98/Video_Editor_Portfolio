# Video Editor Portfolio — Hero Section

## Status (`2026-12-13`)
Implemented in `portfolio-app/src/components/hero/` (`HeroSection`, `HeroHeader`, `HeroTimeline`, `HeroGridOverlay`, `HeroServices`, `HeroDescription`, `HeroHeadline`, `HeroMedia`, and `hero-content.ts`) and rendered on `/` with pure static DS tokens (`LiveEditor` debug panel purged cleanly in Phase 2).

## Layout, Scroll Curtain & Grid
- Shared CSS Grid: `12` columns on desktop/laptop (`>= 1024px`), `6` columns on tablet (`640px–1023px`), and `6` columns on mobile (`< 640px`) per `mobile-responsiveness-protocol.md` so Hero fits `100svh` cleanly without vertical clipping or horizontal overflow.
- Header rows across tablet & mobile (`<= 1023px`): `Christian / Sandoval / Moná` (`col 1–3`, `row 1`) and `Agendar llamada` (`col 4–6`, `row 1`, explicit `grid-row: 1`) sit above the single-line indexed nav (`col 1–6`, `row 2`), clearing `HeroTimeline` with strengthened scrolled scrim (`112–118px`).
- **Mobile Hero Slate (`< 640px`)**: Edge-to-edge top cinema still (`inset: 0 0 auto 0`, `height: clamp(315px, 56svh, 500px)`) with top scrim and smooth bottom dissolution into `#090C12`, centered eyebrow (`EDITOR & COLORISTA`), stacked 2-line Harmera title (`FRAME` / `A FRAME`), and a 3-row ruled credit block in **Jost** (`--font-slate`) (`EDICIÓN DE VIDEO / PARA MARCAS`, `FILMS Y ENTREVISTAS / REELS Y PRODUCTO`, `RITMO Y NARRATIVA / COLOR Y SONIDO`).
- Full-width canvas (`max-width: none` by default) with lateral margins driven by `gutter-sm` (`--spacing-fluid-gutter-sm`: `clamp(1.125rem, 3.2vw, 2.75rem)` = `18px–44px`), `16px` column gaps, and `min-height: 100svh`.
- Background media (`HeroMedia`) renders edge-to-edge behind the entire grid (`hero-cinema-still.jpg`, swappable to `<video>` cleanly).
- Vertical technical rails measure `[data-hero-ticks]` via `ResizeObserver` so vertical lines start `6px` strictly below `00:00 — 00:30 — 01:00 — 01:30 — 02:00` and never cross above the numerals.
- Sticky theater curtain track (`curtainTrack` at `200svh`, disabled under `prefers-reduced-motion`): Hero lifts `1:1` upward from pixel `1` of scroll (`0px` dead scroll) to reveal the solid `#131a29` Section 2 backdrop underneath (`#work` anchor).

## Content & Visual Highlights
- **Header (`HeroHeader` & `MobileMenuDrawer`)**: Persistent transparent/borderless fixed bar with 3-line wordmark **`Christian / Sandoval / Moná`** (`maxHeight`/`opacity` continuous `rAF` scroll contraction dropping `Moná` then `Sandoval` cleanly beneath `Christian`, scaling `Christian` compactly to `0.54` on desktop / `0.84` on mobile), indexed nav links (`Trabajo 01`, `Reels 02`, `Servicios 03`, `Sobre mí 04`) with vertical text-roll hover, and `<PortfolioButton variant="capsule-primary">` (`Agendar llamada`) using `--gradient-mask-capsule` on `>= 640px`. Below `640px`, nav links and CTA collapse into a 3-bar hamburger trigger (`MobileMenuDrawer` portaled to `document.body`) opening a smoked dark frosted-glass (`data-theme="dark"`, `backdrop-filter: blur(32px)`) overlay with no `MENÚ` label — keeping the live wordmark (`Christian / Sandoval / Moná` or scroll-contracted `Christian`) persistent above the overlay (`z-index: 230`), an exact-coordinate `#FFFFFF` `✕` close button, snappy curtain + text-birth + rule-draw motion, symmetrical hairline dividers between stacked Harmera links, single-row social pills + desktop capsule button, and a right-aligned arrow-indented 2-line signature (`Christian Sandoval —` / `Editor y UI Designer`).
- **Services (`HeroServices`)**: `(01) — SERVICIOS` left block (`overline` `0.6875rem`) with 5 editing specialties (`body-lg` `1.125rem` desktop, `body-sm` `0.875rem` `<640px`) and `(EST. 2026 — REEL V1.0)` beneath.
- **Intro & Copy (`HeroDescription`)**: Vertical glass portrait card (`188×210` animated `hero-reel.webp`, `Hola, soy Christian / Editor & Colorista`, modal play trigger) paired with two-tone Spanish copy: `Edición de video para marcas y creadores, con ritmo y narrativa en cada pieza.`
- **Monumental Title (`HeroHeadline`)**: **`FRAME A FRAME`** rendered in Harmera `display-6xl` (`clamp(8rem, 28vw, 28rem)`, up to `448px` at `1920px`), whole-phrase `Text-Birth` clip entrance after the vertical rails, crisp plain `#F3E9CC` ink.

## Pending cleanup
- Populate Section 2 (`#work`) and downstream `#reels`, `#services`, `#about`, and `#contact` sections.
- Replace temporary still/GIF placeholders with final reel footage once supplied.

## Mobile performance pass (`2026-12-16`)
- Applied the Hardware Symphony mobile simplification to the Hero: replaced the mobile full-frame `clip-path` reveal with an opacity reveal, removed the Hero curtain's large shadow and the grain filter, and disabled the background's continuous breathing zoom on mobile while retaining its opening zoom and grain texture.
- Rewrote the Hero copy in plain Spanish; removed “edición cinematográfica” and “etalonado como cine.”
