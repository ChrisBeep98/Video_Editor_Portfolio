# Project Context: Video Editor Portfolio

## Current status
The workspace contains `Graph-Design-Framework/` and the Next.js App Router app at `portfolio-app/` (Next.js 16, React 19, TypeScript, Tailwind CSS v4, Lenis).
- **Design System (`/design-system`)**: Renders `Foundations.tokens.json`, `Light.tokens.json`, and `Dark.tokens.json` with a live Light/Dark switch, visual spacing/grid/margin/radii inspectors, gradient previews, and the reusable `PortfolioButton` showcase.
- **Global Integration (`portfolio-app/src/`)**: All design tokens export cleanly into `src/app/globals.css`, motion presets live in `src/lib/motion.ts`, and reusable CTAs live in `src/components/ui/PortfolioButton.tsx`.
- **Landing Hero (`/`, `src/components/hero/`)**: Full-bleed `100svh` Dark screening-room hero built on a shared 12/6/4-column CSS Grid (`HeroSection`, `HeroHeader`, `HeroServices`, `HeroMedia`, `HeroHeadline`, `HeroDescription`, `HeroGridOverlay`, `HeroTimeline`), purged to clean static DS tokens (`LiveEditor` removed from `/` per `live-editing-protocol.md` Phase 2) and choreographed with deterministic, staggered CSS `@keyframes` entrance waves (`animation-fill-mode: both` + `--enter-delay` across every element) plus `IntersectionObserver`-paused latent loops (`recBlink`, `heroCardFloat`).

## Goal and visual direction
Create a top-tier visual portfolio for **Christian Sandoval** (`Sandoval™`, Editor & Colorista), led by cinematic dark atmospheric framing, Harmera monumental display typography paired with Poppins Light (`300`/`400`/`500`), cool blue-white Light & near-black `#090C12` Dark themes, cobalt blue (`#91AEFF`/`#315FCB`) and amber yellow (`#F2CC5C`/`#D9A928`) accents, and capsule gradients (`mask-capsule`). Film references guide interface structure only; footage preserves its original grade.

## Guardrails
- Do not carry over Epicare/GO AMS brand or content.
- Preserve reusable design skills and general protocols.
- Never invent clients, awards, metrics, credits, biography, or project descriptions.
- Keep the broad color-token count and semantic status ramps (`Light.tokens.json` / `Dark.tokens.json`).
- Keep token values synchronized with `design-system/Foundations.tokens.json` -> `portfolio-app/src/app/globals.css`.

## Confirmed in application (`2026-12-10`)
- **Identity & Copy (Hero)**: Borderless persistent header with 3-line wordmark (`Christian / Sandoval / Moná`, continuously scroll-scrubbed down to `Christian` as the Hero lifts upward 1:1 as a theater curtain to reveal the solid `#131a29` Section 2 backdrop without dead scroll), Spanish navigation (`Trabajo 01`, `Reels 02`, `Servicios 03`, `Sobre mí 04`), capsule CTA (`Agendar llamada`), `(01) — SERVICIOS` list (`Films Corporativos`, `Contenido de Marca`, `Reels Cortos`, `Videos de Producto`, `Entrevistas`), vertical intro preview card (`Hola, soy Christian / Editor & Colorista` with animated `hero-reel.gif` + preview modal), two-tone supporting copy, and monumental `display-6xl` baseline title (`FRAME A FRAME`).
- **Hero Visuals**: Full-bleed minimalist 35mm film-grain still (`public/media/hero-cinema-still.jpg`, two pulled-back figures in moody navy-blue shadow & diagonal tungsten light with empty dark negative space), 5 vertical technical timeline rails starting cleanly below `00:00 — 00:30 — 01:00 — 01:30 — 02:00` + top-left `REC 00:14:08:00`.
- **Hero Grid & Gutter**: Full-width container (`max-width: none`) using `gutter-sm` (`clamp(1.125rem, 3.2vw, 2.75rem)` -> `18px` mobile to `44px` desktop) across `12` desktop columns, `6` tablet columns, and `4` mobile columns.

## Unresolved / Pending source material & next steps
- Final reel video source to replace temporary GIF/still placeholders, actual project case studies (`#work`, `#reels`), client list/credits, contact endpoint/calendar link (`#contact`), and commercial Harmera font license before launch.
- Additional portfolio sections below the Hero (`#work`, `#reels`, `#services`, `#about`, `#contact`).
- Production deployment / media hosting target; see `command-prompts/codebase-architecture-protocol.md`.

## Decisions log
- `2026-12-10` (Motion): Refactored Hero entrance choreography from JS/GSAP mount timelines to deterministic, zero-hydration-delay CSS `@keyframes` (`animation-fill-mode: both`) with explicit per-element `--enter-delay` timings across `HeroMedia` (curtain gate + counter-zoom), `HeroGridOverlay` (sequential vertical rail draw + `+` calibration snap), `HeroTimeline` (staggered timestamps + `REC`), `HeroHeader` (wordmark + indexed nav + capsule CTA), `HeroServices` (line-by-line service cascade), `HeroDescription` (weighted card rise, inner GIF curtain/zoom, card titles, play button pop, word-by-word copy wave, and `heroCardFloat` paused outside viewport), and `HeroHeadline` (word-by-word `FRAME` · `A` · `FRAME` text-birth), preserving `prefers-reduced-motion` support and the exact Hero visual layout. Kept `gsap` `3.15.1` and `src/lib/motion.ts` ready for scroll-driven sections below the Hero.
- `2026-12-10`: Migrated Hero out of boxed strip layout into full-bleed `100svh` Anamorph-inspired layout adapted to DS tokens; switched monumental title from `STORIES IN MOTION` / `EN ESCENA` / `CINE EN MOVIMIENTO` / `PULSO VISUAL` to clean **`FRAME A FRAME`** at `display-6xl` in plain `#F3E9CC` Harmera with extra glyph padding to prevent top clipping; added `gutter-xs` (`clamp(0.75rem, 1vw, 1rem)`) and calibrated `gutter-sm` to `clamp(1.125rem, 3.2vw, 2.75rem)` (`18px–44px`) with full-width (`max-width: none`) hero grid.
- Earlier baseline: Adopted Harmera (replacing Gondens for full Spanish diacritics/numerals), Poppins `300`/`400`/`500`/`600`, restored 9 gradients in `Foundations.tokens.json`, exported global tokens to `globals.css`, extracted `PortfolioButton.tsx` and `src/lib/motion.ts`.
