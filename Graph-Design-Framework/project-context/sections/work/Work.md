# Video Editor Portfolio — Work Section (`#work`)

## Status (`2026-12-12`)
Implemented in `portfolio-app/src/components/work/` (`WorkSection`, `WorkSection.module.css`, `work-content.ts`, `index.ts`) and mounted on `/` directly beneath `HeroSection`'s lifting curtain (`margin-top: -100svh`, sticky `100svh` projection stage).

## Concept & Narrative Act («La Rueda de Proyección»)
- **Concepto**: Sala de proyección atmosférica donde cada pieza proyectada baña el fondo entero con su propia paleta difuminada mientras la rueda circular de títulos gira debajo del monitor de referencia 16:9.
- **Actos**:
  - **Planteamiento**: Al elevarse el telón del Hero (`0 -> 100svh`), `WorkSection` emerge ya montada detrás con `Text-Birth` en metadatos/títulos y `Curtain` (`clip-path` + counter-zoom) en el visor central.
  - **Giro (Rueda circular por scroll en desktop/tablet)**: Entre `100svh` y `400svh`, el scroll rota una rueda circular cerrada de `15` ranuras (`3 × 5` proyectos, `24°` por paso) con el anillo orbital pasando por el centro vertical de cada palabra, iluminando cada título al alcanzar el ápice `0°` mientras el cuadro/video entrante asciende sutil y suavizado desde abajo dentro del visor `16:9` y el fondo difuminado de pantalla completa se funde con la paleta de la pieza activa.
  - **Móvil (`< 768px`, Tarjetas 3D apiladas verticalmente a ancho completo)**:
    - Cada pieza es una tarjeta `100vw × 100dvh` (`position: sticky; top: 0;`) con fondo desenfocado luminoso (`blur(34px) brightness(0.78)`), etiqueta única resumida alineada a la izquierda del borde del video (`01/05 · DISCIPLINA` directamente encima del visor) y escenario central simétrico con el visor (**4 esquinas L-bracket**, videos verticales `63:100` hasta `62svh` y horizontales `16:10` hasta `96vw`) + marquee infinito GPU `TITLE + TITLE + ...` pausado en tarjetas inactivas/offscreen.
    - Al scrollear verticalmente, cada tarjeta entrante sube sobre la anterior mientras la tarjeta saliente retrocede en 3D (`scale: 1 -> 0.915`, `rotateX`, `translate3d` + velo oscuro opaco sin transparencias), reproduciendo únicamente el video activo visible.
  - **`prefers-reduced-motion`**: `0` pins, transición instantánea y loops/marquee detenidos.
- **Firma**: Fondo de contenedor 100% difuminado (`blur(76px)` desktop / `blur(34px)` móvil) con textura analógica `/media/Textures/NOise_TExture.png` aplicada exclusivamente sobre el fondo difuminado (`ambientNoiseOverlay` dentro de `.ambientBackdrop` y `.mobileCardBackdrop`, `z-index: 2`, `mix-blend-mode: screen`), sin superponerse al monitor de video ni a la rueda circular inclinada tangencialmente.

## Content & Media
- Connected to the 5 supplied test videos in `portfolio-app/public/media/Portfolio Videos/`:
  - `01` (`Podcast`): `Mente_Podcast_01.mp4` (`1080×1920`, `9:16` vertical).
  - `02` (`Arquitectura`): `Nodo_Arquitecture_01.mp4` (`1920×1080`, `16:9` desktop).
  - `03` (`Reel 01`): `Reel_01_Long-part.mp4` (`1181×1920`, vertical).
  - `04` (`Reel 02`): `Reel_02_Second-part.mp4` (`1181×1920`, vertical).
  - `05` (`Montaje`): `VID-20261117-WA0004.mp4` (`1080×1920`, `9:16` vertical).
- **Dynamic Aspect-Ratio Viewfinder & Live Ambient Canvas**: Measures `Row 2` via `ResizeObserver` and morphs `.viewfinderBox` (`760ms`) + `WorkScreeningOverlay` cleanly between `9:16` vertical mobile and `16:9` desktop using `onLoadedMetadata` (`videoWidth / videoHeight`). Replaces text badges with an icon-only dock inside the frame (Sound toggle + Expand icon), pairs the compact horizontal amber scroll progress bar directly beneath the format ratio label (`bottomCenterGroup`), and mirrors active video luminance via a low-res (`64×36`, ~12fps) `<canvas>` into the blurred backdrop. Video compression (`optimize-video-prompt.md`) remains pending for production launch.
- **Minimalist Full-Viewport Screening Overlay (`WorkScreeningOverlay.tsx`, `2026-12-15`)**: Portaled to `document.body` (`z-index: 400`) so it renders above the fixed site header (`html[data-screening-open="true"]` hides `.siteHeaderFixed`), stops root `Lenis` and locks `html`/`body` overflow to eliminate background vertical scroll, navigates in-place (`←`/`→`) without scrolling the page, maximizes video dimensions on desktop within clean edge margins, expands to full `100vw × 100dvh` (`object-fit: contain`) on mobile `< 768px`, and tracks live playback via a `2px` bottom amber progress hairline.
