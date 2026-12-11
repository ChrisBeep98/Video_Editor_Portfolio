# Portfolio Taste Ledger

## Confirmed & Approved (`2026-12-11`)
- Top-left persistent header renders full name **`Christian / Sandoval / Moná`** in 3 enlarged lines on a completely transparent, borderless header bar (`backdrop-filter: none`, `border-bottom: none`), contracting smoothly on scroll down to single-line **`Christian`** by collapsing **Moná** then **Sandoval** cleanly underneath without overlap (`scale(0.54)` desktop, clamped `0.84` mobile).
- Zero-dead-scroll Hero theater-curtain reveal (`1:1` upward lift starting at pixel `1` of scroll) into solid `#131a29` Section 2 backdrop, fading the Hero timecode row early (`p: 0 -> 0.14`) so numerals never collide with the shrinking header wordmark.
- Both Hero lateral copy blocks (`HeroServices` list and `HeroDescription` editorial paragraph) step up on desktop to `--typography-scale-body-lg-font-size` (`1.125rem`) with `overline` (`0.6875rem`) stamps on the left, while dropping to `body-sm` (`0.875rem`) under `< 640px` to preserve single-screen `100svh` fit on mobile.

## Confirmed & Approved (`2026-12-10`)
- This is a video editor portfolio (`Christian Sandoval` / `Sandoval™`, Editor & Colorista); the editor's actual craft and imagery lead.
- Preserve reusable design methods while adapting project-specific direction.
- Keep a broad semantic color inventory and paired Light/Dark themes, with near-black Dark (`#090C12`) and warm ivory (`#F3E9CC`) as the primary hero canvas/ink direction.
- Typography pair: **Harmera** Regular 400 (`display-6xl` `FRAME A FRAME` with compact `0.82` leading, subtle positive tracking `0.01em`, and extra vertical padding inside track wrappers so Harmera top curves never clip) paired with **Poppins** (`300` light reading copy, `400`/`500` restrained labels & nav).
- Hero composition: full-bleed `100svh` edge-to-edge minimalist 35mm film-grain still (`hero-cinema-still.jpg`, pulled-back multi-person studio void with deep navy shadow + directional amber key light, zero clutter), 5 vertical timecode rails starting strictly underneath `00:00 — 00:30 — 01:00 — 01:30 — 02:00` + `REC 00:14:08:00`, indexed top nav (`01–04`), `--gradient-mask-capsule` primary header pill (`Agendar llamada`), lower-left `(01) — SERVICIOS` stack with `(EST. 2026 — REEL V1.0)`, lower-right **tall vertical glass intro card** (`188×210` animated GIF window + `Hola, soy Christian / Editor & Colorista` + modal play) and two-tone highlighted Spanish bio copy.
- Layout & Gutters: Full-width desktop grid (`max-width: none`, no `1600px` outer squeeze on `1920px+` displays) using **`gutter-sm`** (`clamp(1.125rem, 3.2vw, 2.75rem)` -> `18px–44px`) and live-adjustable debug/editor inspector during composition tuning.

## Rejected Directions (`2026-12-11`)
- Frosted dark header background or visible `border-bottom` rule beneath the sticky header (must stay seamless/transparent over the scene).
- Instant boolean state flip (`scrollY > N`) for the header name contraction, or collapsing lines across the target word (lines below `Christian` collapse cleanly down/away via `maxHeight` + `opacity` scrub without crossing over `Christian`).
- Dead-scroll spacer slack before or after the Hero curtain lift, or modifying/replacing the monumental `FRAME A FRAME` display title during header wordmark changes.

## Rejected Directions (`2026-12-10`)
- Boxed horizontal-strip hero media frame sitting below header/services (rejected in favor of full-bleed `100svh` backdrop).
- Extreme single-subject close-up or cluttered warehouse/machinery studio backgrounds for the main hero backdrop (clean minimalist two-person empty studio void preferred; animated glitch storyboard GIF retained specifically inside the tall vertical intro card).
- Horizontal slim intro pill card (rejected in favor of tall vertical portrait card layout).
- Hard `1600px` max-width cap forcing artificial side margins on `1920px+` screens, or extreme tight `16px` desktop gutter (`gutter-xs` felt too small; calibrated `gutter-sm` `18px–44px` preferred).
- Oversized/cutoff or off-tone hero titles (`EN ESCENA`, `CINE EN MOVIMIENTO`, `PULSO VISUAL`) and experimental gradient/lava-lamp/soundwave masks inside `FRAME A FRAME` (plain crisp solid Harmera `#F3E9CC` ink approved).

## Provisional / Pending Review
- Commercial Harmera license acquisition from Pian45 Studio before launch.
- Downstream portfolio sections (`#work`, `#reels`, `#services`, `#about`, `#contact`) on the `#131a29` canvas below the Hero and final client video assets.

The active brief is `project-context/context.md`; do not reuse old palette or font proposals from other projects.
