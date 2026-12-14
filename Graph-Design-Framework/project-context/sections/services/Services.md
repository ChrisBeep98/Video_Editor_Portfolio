# Video Editor Portfolio — Services Section (`#services`)

## Status (`2026-12-12`)
Implemented in `portfolio-app/src/components/services/` (`ServicesSection.tsx`, `ServicesSection.module.css`, `services-content.ts`, `index.ts`) and mounted on `/` directly beneath `WorkSection`.

## Concept & Narrative Act («Capacidades en Banda»)
- **Concepto**: Póster tipográfico cinético de **5 bandas horizontales a ancho completo (`100vw`)** con el diseño de bloques de color contrastados (`paper`, `cobalt`, `amber`, `obsidian`, `paper`) en escala monumental `display-4xl` (`display-3xl` en móvil), en español, mostrando cada capacidad y qué comunica directamente dentro de su banda:
  1. `01` (`paper`, título centrado en desktop con subtítulo y cajón alineados a la izquierda; alineado a la derecha en móvil): **`EDICIÓN DE VIDEO`** — *Montaje, ritmo y estructura narrativa*.
  2. `02` (`cobalt`, centro-izquierda `22vw`): **`EDICIÓN DINÁMICA`** — *Animación gráfica y elementos visuales*.
  3. `03` (`amber`, centro-derecha `14vw`): **`ETALONAJE Y COLOR`** — *Tratamiento y coherencia cromática*.
  4. `04` (`obsidian`, centro-izquierda `13vw`): **`DISEÑO SONORO`** — *Diseño sonoro y construcción de atmósfera*.
  5. `05` (`paper`, título centrado en desktop con subtítulo y cajón alineados a la izquierda; alineado a la derecha en móvil): **`DIRECCIÓN CREATIVA`** — *Dirección visual y concepto creativo*.
- **Actos & Motion (`AWWWARDS-RUBRIC` + `HARDWARE-SYMPHONY`)**:
  - **Planteamiento**: Cabecera de despeje (`sectionLeadBar`) con punto indicador latente pausado fuera de viewport (`Smart Shutdown` con `rootMargin: 200px 0px`) + overlay granular suspendido offscreen (`data-latent-active="false"`).
  - **Scroll Parallax (2 velocidades, 0 pins)**: Misma coreografía de entrada (Curtain Reveal alternado inmediato `DUR.slow` + `EASE.dramatic` al entrar `top 88%` con disparo `once: true` para no contraerse al volver arriba, Text-Birth en oleadas con rotación `±4°`, `yPercent: 135`, `y: 28` y `DUR.birth` con `stagger: 0.12`, `willChange` transitorio liberado vía `clearProps`, parallax horizontal sutil suavizado `±0.85%` con `scrub: 0.45` y `ResizeObserver` restringido al desplazamiento superior de `#services`) unificada en desktop y móvil con altura mínima `22svh` por banda. En móvil (`<= 767px`), se ocultan los índices numéricos (`bandIndexGroup`, `bandSeamTab`) y los subtítulos (`bandCommunicatesRow`).
  - **Interacción y Textura**: Hover/focus (`<= 200ms`, `EASE.snap`) desplaza la frase agrupada hacia el interior y enciende el filo lateral (`bandCutEdge`); cada banda incluye la textura `/media/Textures/NOise_TExture.png` (`bandNoiseOverlay`, `z-index: 3`, apagada cuando `#services` sale de pantalla). Cada banda conserva únicamente su índice numérico (`01`..`05`) en desktop y badge de formato (sin etiquetas `CAPACIDAD 01..05`). Al hacer click/tap se despliega un cajón limpio (sin borde separador superior ni pie adicional en la última banda) con la descripción (~3 líneas, palabras clave destacadas en **semibold**) y chips más altos debajo, heredando la alineación exacta de cada banda (`split`, `indent-left`, `offset-right`, `split-stagger`).
