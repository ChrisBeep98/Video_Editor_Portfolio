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
  - **Scroll Parallax (2 velocidades, 0 pins)**: Misma coreografía de entrada (Curtain Reveal alternado inmediato `DUR.slow` + `EASE.dramatic` al entrar `top 88%`, Text-Birth en oleadas con rotación `±4°`, `yPercent: 135`, `y: 28` y `DUR.birth` con `stagger: 0.12`, más `ResizeObserver` en el documento para recalcular `ScrollTrigger` ante cambios dinámicos de altura y Parallax de 2 velocidades sin pins) unificada en desktop y móvil con altura mínima `21svh` por banda. En móvil (`<= 767px`), se ocultan los índices numéricos (`bandIndexGroup`, `bandSeamTab`) y los subtítulos (`bandCommunicatesRow`), y las bandas `split` (`EDICIÓN DE VIDEO` y `DIRECCIÓN CREATIVA`) se alinean a la derecha tanto en título como en cajón desplegable.
  - **Interacción y Textura**: Hover/focus (`<= 200ms`, `EASE.snap`) desplaza la frase agrupada y enciende el filo lateral (`bandCutEdge`); cada banda incluye la textura analógica `/media/Textures/NOise_TExture.png` encima (`bandNoiseOverlay`, `z-index: 3`, `mix-blend-mode: screen`, `pointer-events: none`) revelada junto con su cortina. Cada banda conserva únicamente su índice numérico (`01`..`05`) y badge de formato (sin etiquetas `CAPACIDAD 01..05`). Al hacer click/tap se despliega un cajón limpio (sin borde separador superior ni pie adicional en la última banda) con la descripción (~3 líneas, palabras clave destacadas en **semibold**) y chips más altos debajo, heredando la alineación exacta de la frase principal y subtítulo de cada banda (`split`, `indent-left`, `offset-right`, `split-stagger`).
