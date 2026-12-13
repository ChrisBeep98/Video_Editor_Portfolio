# Video Editor Portfolio — Process Section (`#process`)

## Status (`2026-12-13`)
Implemented in `portfolio-app/src/components/process/` (`ProcessSection.tsx`, `ProcessSection.module.css`, `process-content.ts`, `index.ts`) and mounted on `/` directly beneath `AboutSection` in normal sequential document flow (sin superposición sobre `#about`).

## Visual Composition & Token Alignment
- **Tema**: Exclusivamente **Dark** (`data-theme="dark"`, `#090C12` canvas base).
- **Transición con `#about` (Gradiente oscuro continuo)**: `.aboutSection::after` (`18svh`) y `.topSeamGradient` (`30svh`) funden ambas secciones secuenciales hacia/desde `var(--color-surface-bg-base)` (`#090C12`) sin superposición entre secciones ni cortes duros.
- **Composición centrada y scroll vertical interno (`360svh` en `>= 768px`, `height: auto` en `< 768px`)**:
  - **Cabecera superior centrada**: Titular **`MI PROCESO`** en Harmera ámbar (`--color-brand-yellow` `#F2CC5C`) acompañado de selector interactivo (`01`–`05`) con salto suave vía `Lenis`.
  - **Tambor vertical centrado**: Las 5 etapas (**01 DISCOVER**, **02 STORY**, **03 EDIT**, **04 REFINE**, **05 DELIVER**) se desplazan verticalmente 1:1 con el scroll dentro de `.phaseViewport` (máscara plumada vertical), centrando la fase activa en Harmera (`clamp(3.75rem, 8.2vw, 7.25rem)`) y mostrando suavemente la anterior/siguiente arriba y abajo. En móvil (`< 768px`) y `prefers-reduced-motion` las 5 fases se apilan centradas sin pins.
  - **Pie centrado**: Barra de progreso horizontal + disparador **`EXPLORAR PROYECTOS ↗`** enlazado a `#work`.
- **Motion (`src/lib/motion.ts`)**: Cortina + counter-zoom en `/media/process-bts-still.jpg`, Text-Birth en `MI PROCESO`, cortinas en controles (`0` fade-ins planos), parallax de fondo (`SCRUB.heavy`) y deriva latente pausada fuera de viewport vía `IntersectionObserver`.
