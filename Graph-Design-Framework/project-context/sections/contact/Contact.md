# Section 6: Footer & Cinematic Credits (`#contact`)

## Architectural Overview
Pure black (`#050505`) closing stage featuring a black-and-white 35mm `KODAK 400TX` diagonal analog film strip across the upper area, fading organically into `#050505` with zero contact form, zero cards, and generous negative space.

- **Component files**:
  - `portfolio-app/src/components/contact/ContactSection.tsx`
  - `portfolio-app/src/components/contact/ContactSection.module.css`
  - `portfolio-app/src/components/contact/contact-content.ts`
  - `portfolio-app/src/components/contact/index.ts`
- **Visual Assets**:
  - `portfolio-app/public/media/contact-film-strip.jpg`: Cleaned monochromatic 3:2 plate isolated from the approved visual blueprint (`KODAK 400TX`, sprocket perforations, grain, directional light, pure black periphery).
  - `portfolio-app/public/media/Textures/NOise_TExture.png`: Full-section analog noise texture layered cleanly on top (`z-index: 3`, `pointer-events: none`, `mix-blend-mode: screen`) across the entire footer.
- **Global Font Pairing (`portfolio-app/src/app/layout.tsx`)**:
  - `--font-credits`: Google Font `Six_Caps` (`400`) — ultra-condensed display typography for `INQUIRIES`, `LINKS`, and `CHRISTIAN SANDOVAL` credits.
  - `--font-clean`: Google Font `Inter` (`300`, `400`, `500`) — discrete tracked uppercase navigation, labels, email, social codes, and legal bar.

## Two Section Layers
1. **A. Center Stage + 35mm Analog Film Visual (`.centerStage` + `.filmBackdrop`)**: Full-bleed diagonal `KODAK 400TX` monochrome 35mm film strip plate fading cleanly into `#050505` (no footer top header/starburst icon). Global `.siteHeaderFixed` retracts whenever `html[data-in-contact="true"]`.
   - **Dual Contact Hubs (`.infoGrid`)**: `CONSULTAS / PROYECTOS` (`hola@christiansandoval.art` rounded pill button `.emailPill` with diagonal `↗` SVG arrow) and `REDES / SOCIALES` (Instagram, WhatsApp y Facebook colorized SVG icons with text labels inside 3 rounded pill buttons `.socialPill`), side-by-side on desktop/tablet and stacked vertically on mobile.
   - **Cinematic Credits (`.creditsStage`)**: Single-line tracked `HISTORIAS VISUALES A TRAVÉS DE EDICIÓN Y COLOR` over continuous 2-row theatrical credits (`Row 1`: `EDITADO POR`, `COLOR POR`, `DISEÑO DE MOTION` — `CHRISTIAN SANDOVAL`; `Row 2`: `POST PRODUCCIÓN`, `DIRECCIÓN CREATIVA` — `CHRISTIAN SANDOVAL`) preserved horizontally in `3 + 2` rows across both desktop/tablet and `< 640px` mobile with balanced typographic hierarchy.
2. **B. Minimal Bottom Footer (`.bottomFooter`)**: `VER PORTAFOLIO` (`#work`) left, `© 2026 CHRISTIAN SANDOVAL. TODOS LOS DERECHOS RESERVADOS.` centered, and `VOLVER ARRIBA ↑` right.

## Pending Source Material
- Replace `CONTACT_CONTENT.social.links` `href` targets (Instagram, WhatsApp, Facebook) with final production URLs/WhatsApp link before launch.
