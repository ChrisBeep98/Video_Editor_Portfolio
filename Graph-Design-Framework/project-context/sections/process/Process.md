# Video Editor Portfolio — Process Section (`#process`)

## Status (`2026-12-13`)
Implemented in `portfolio-app/src/components/process/` (`ProcessSection.tsx`, `ProcessSection.module.css`, `process-content.ts`, `index.ts`) and mounted on `/` directly beneath `AboutSection` in normal sequential document flow (sin superposición sobre `#about`).

## Visual Composition & Token Alignment
- **Tema**: Exclusivamente **Dark** (`data-theme="dark"`, `#090C12` canvas base).
- **Transición con `#about` (Gradiente oscuro continuo)**: `.aboutSection::after` (`18svh`) y `.topSeamGradient` (`30svh`) funden ambas secciones secuenciales hacia/desde `var(--color-surface-bg-base)` (`#090C12`) sin superposición entre secciones ni cortes duros.
- **Composición centrada con scroll vertical continuo**:
  - **Fondo sticky (`100svh`)**: `/media/process-bts-still.jpg` permanece anclado visualmente con scrim radial/vertical mientras el contenido fluye por encima en scroll vertical.
  - **Columna centrada en flujo (`scrollTrack`)**: **`MI PROCESO`** (Harmera ámbar `#F2CC5C` + línea vertical degradada) abre arriba y viaja naturalmente hacia arriba con el scroll, seguido de las 5 etapas centradas (**01 DISCOVER**, **02 STORY**, **03 EDIT**, **04 REFINE**, **05 DELIVER**) que escalan e iluminan al cruzar el centro del viewport (`scale 0.88 -> 1`, `opacity 0.24 -> 1`), cerrando con **`EXPLORAR PROYECTOS ↗`** (`#work`).
- **Motion (`src/lib/motion.ts`)**: Cortina + counter-zoom en el fondo, Text-Birth en `MI PROCESO`, cortina horizontal en CTA (`0` fade-ins planos), parallax de fondo (`SCRUB.heavy`) y deriva latente pausada fuera de viewport vía `IntersectionObserver`.
