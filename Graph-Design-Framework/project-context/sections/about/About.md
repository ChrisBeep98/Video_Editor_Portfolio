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
  - `Background.png` abre con **Curtain Reveal** + counter-zoom (`scale: 1.1 -> 1`), textos con **Text-Birth** (`yPercent: 120 -> 0`) y retrato con máscara ascendente (`clipPath: inset(100% 0 0 0)`).
  - Parallax en 3 planos (`SCRUB.heavy`, `SCRUB.smooth`, `SCRUB.crisp`, `0` pins) + separación `gsap.quickTo` en punteros finos desktop.
  - Pulso sutil de `+` pausado fuera de viewport vía `IntersectionObserver`.
