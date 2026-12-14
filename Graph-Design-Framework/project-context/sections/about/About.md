# Video Editor Portfolio — About Section (`#about`)

## Status (`2026-12-13` — **APROBADO / FIJADO**)
Implemented in `portfolio-app/src/components/about/` (`AboutSection.tsx`, `AboutSection.module.css`, `about-content.ts`, `index.ts`) and mounted on `/` directly beneath `ServicesSection`. Debug panel purged to `portfolio-app/_quarantine/home/about-debug/` (`0` `__dbg` traces remaining).

## Concept & Narrative Act («Detrás de los Cortes»)
- **Tema**: Exclusivamente **Dark** (`data-theme="dark"` fijo, sin variante Light).
- **Composición aprobada (12 columnas × 6 filas en desktop, `100svh`, `padding-top: 10.5svh`)**:
  - **Capa 0 (Fondo)**: `/media/About christian/Background.png` con bleed vertical `-10%` y viñeta sutil.
  - **Fila 1 (`row 1`, `offsetY: -4rem`)**: Metadatos superiores (`Christian Sandoval Moná / Editor de Video y UI Designer`, `Edad / 27 años` y cruz `+`).
  - **Fila 2 (`row 2`)**: **`DETRÁS`** (`col 4 / span 1`, `center`, `display-5xl`, `z-index: 2`), historia en 2 columnas (`col 6 / span 4`, `align-self: start`, `margin-top: -0.25rem`, `body-md`, `weight: 500`, `max-width: 54ch`, `gap: 1.5rem`, alineada al tope superior de `DETRÁS` y `DE`), y **`DE`** (`col 10 / span 1`, `end`, `display-5xl`, `z-index: 2`).
  - **Fila 4 (`row 4`)**: **`LOS`** (`col 4 / span 2`, `center`, `offsetX: 8%`, `display-5xl`, `z-index: 2`) y **`CORTES`** (`col 6 / span 4`, `end`, `offsetX: -2%`, `display-5xl`, `z-index: 2`) detrás del retrato.
  - **Capa 4 (`z-index: 4`)**: `/media/About christian/christian PNG.png` (`height: 86svh`, `bottom: -1.25rem`).
  - Sin bloque de texto de cierre inferior (eliminado por decisión del propietario).
- **Actos & Motion (`AWWWARDS-RUBRIC`)**:
  - **4 Olas Jerárquicas (`entranceTl` en `TRIGGER.standard`)**:
    1. `0.00s` — Fondo `Background.png` abre en cortina anamórfica horizontal desde el centro (`clipPath: inset(0 50% 0 50%) -> inset(0 0% 0 0%)`, `DUR.slow`, `EASE.inOut`), counter-zoom (`1.16 -> 1`, `DUR.cinematic`) y velo de exposición (`opacity: 0.92 -> 0`).
    2. `0.48s` — Retrato de Christian asciende con peso y desaceleración (`yPercent: 22 -> 0`, `scale: 1.08 -> 1`, `clipPath` inferior, `DUR.slow`, `EASE.dramatic`).
    3. `0.92s` — Las 4 palabras monumentales (`DETRÁS` → `DE` → `LOS` → `CORTES`) nacen secuencialmente detrás del retrato (`yPercent: 120 -> 0`, `rotate: ±2.5 -> 0`, `DUR.birth`, `STAGGER.wave`).
    4. `1.38s -> 1.54s` — Metadatos superiores (`STAGGER.base`) y luego las 2 columnas de historia (`STAGGER.wave`) nacen con Text-Birth.
  - **Escena y Parallax**: Stage entry (`scale: 0.965 -> 1` scrub), parallax en 3 planos (`SCRUB.heavy`, `SCRUB.smooth`, `SCRUB.crisp`, `0` pins) + separación `gsap.quickTo` en punteros finos desktop.
  - **Breathing Canvas**: Deriva lenta del fondo (`DUR.ambient`), micro-respiración del retrato (`y: -5px`, `DUR.breath`) y pulso de `+`, todos en wrappers separados y pausados fuera de viewport vía `IntersectionObserver` (`rootMargin: 200px 0px`), además de suspender `.aboutNoiseOverlay` offscreen.
- **Móvil (`<= 767px`, `mobile-responsiveness-protocol.md`)**: Grilla 4 columnas (`0` pins, cero parallax JS de cursor), palabras en escala `--typography-scale-display-5xl-font-size` (`sin text-balance`) cerradas alrededor del retrato en `z-index: 4` (`width: 120%; left: -10%`) con borde inferior difuminado por `mask-image`, los dos párrafos de historia en paralelo (2 columnas en una misma fila, `body-xs`) debajo a pleno contraste `#F3E9CC` sin solaparse con el rostro/mano y transición inferior compacta `8svh` hacia `#process`.
