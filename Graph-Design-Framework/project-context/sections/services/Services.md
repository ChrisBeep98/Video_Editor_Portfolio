# Video Editor Portfolio — Services Section (`#services`)

## Status (`2026-12-12`)
Implemented in `portfolio-app/src/components/services/` (`ServicesSection.tsx`, `ServicesSection.module.css`, `services-content.ts`, `index.ts`) and mounted on `/` directly beneath `WorkSection`.

## Concept & Narrative Act («Capacidades en Banda»)
- **Concepto**: Póster tipográfico cinético de **5 bandas horizontales a ancho completo (`100vw`)** con el diseño de bloques de color contrastados (`paper`, `cobalt`, `amber`, `obsidian`, `paper`) en escala monumental `display-4xl` (`display-3xl` en móvil), en español, mostrando cada capacidad y qué comunica directamente dentro de su banda:
  1. `01` (`paper`, centrado): **`EDICIÓN DE VIDEO`** — *Montaje, ritmo y estructura narrativa*.
  2. `02` (`cobalt`, centro-izquierda `22vw`): **`EDICIÓN DINÁMICA`** — *Animación gráfica y elementos visuales*.
  3. `03` (`amber`, centro-derecha `14vw`): **`ETALONAJE Y COLOR`** — *Tratamiento y coherencia cromática*.
  4. `04` (`obsidian`, centro-izquierda `13vw`): **`DISEÑO SONORO`** — *Diseño sonoro y construcción de atmósfera*.
  5. `05` (`paper`, centrado): **`DIRECCIÓN CREATIVA`** — *Dirección visual y concepto creativo*.
- **Actos & Motion (`AWWWARDS-RUBRIC`)**:
  - **Planteamiento**: Cabecera de despeje (`sectionLeadBar`) con punto indicador latente pausado fuera de viewport + cada banda abre con **Curtain Reveal** alternado y palabras/explicación con **Text-Birth** (`yPercent: 120 -> 0`).
  - **Scroll Parallax (2 velocidades, 0 pins)**: En desktop/tablet (`>= 768px`), las frases derivan sutilmente en horizontal mientras los metadatos lo hacen en vertical (`SCRUB.smooth` / `SCRUB.heavy`, `PARALLAX.bg`). En móvil (`< 768px`), `0` pins.
  - **Interacción**: Hover/focus (`<= 200ms`, `EASE.snap`) desplaza la frase agrupada y enciende el filo lateral (`bandCutEdge`); click/tap abre un cajón inline con formatos aplicables y enlace directo (`#work` / `#contact`).
