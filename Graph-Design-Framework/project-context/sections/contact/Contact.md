# Section 6: Footer & Cinematic Credits (`#contact`)

## Architectural Overview
Pure black (`#050505`) closing stage featuring a black-and-white 35mm `KODAK 400TX` diagonal analog film strip across the upper area, fading organically into `#050505` with zero contact form, zero cards, and generous negative space.

- **Component files**:
  - `portfolio-app/src/components/contact/ContactSection.tsx`
  - `portfolio-app/src/components/contact/ContactSection.module.css`
  - `portfolio-app/src/components/contact/contact-content.ts`
  - `portfolio-app/src/components/contact/index.ts`
- **Visual Asset**:
  - `portfolio-app/public/media/contact-film-strip.jpg`: Cleaned monochromatic 3:2 plate isolated from the approved visual blueprint (`KODAK 400TX`, sprocket perforations, grain, directional light, pure black periphery).
- **Global Font Pairing (`portfolio-app/src/app/layout.tsx`)**:
  - `--font-credits`: Google Font `Six_Caps` (`400`) — ultra-condensed display typography for `INQUIRIES`, `LINKS`, and `CHRISTIAN SANDOVAL` credits.
  - `--font-clean`: Google Font `Inter` (`300`, `400`, `500`) — discrete tracked uppercase navigation, labels, email, social codes, and legal bar.

## Three Section Layers
1. **A. Minimal Header + 35mm Analog Film Visual (`.topHeader` + `.filmBackdrop`)**: 16-ray SVG starburst (`STARBURST_RAYS`, latently rotating via `starburstDrift` only when `#contact` intersects the viewport) on the left + `PORTAFOLIO` (`#work`) and `ARCHIVO` (`#process`) links on the right, over the diagonal 35mm film strip plate. Global fixed `.siteHeaderFixed` retracts gracefully whenever `html[data-in-contact="true"]`.
2. **B. Center Stage (`.centerStage`)**:
   - **Dual Contact Hubs (`.infoGrid`)**: `CONSULTAS / PROYECTOS` (`hola@christiansandoval.art`) and `REDES / SOCIALES` (Instagram, WhatsApp y Facebook colorized SVG icons inside 3 circular links), centered below the upper negative space.
   - **Cinematic Credits (`.creditsStage`)**: Tracked `HISTORIAS VISUALES A TRAVÉS DE EDICIÓN Y COLOR` over continuous 2-row theatrical credits (`Row 1`: `EDITADO POR`, `COLOR POR`, `DISEÑO DE MOTION` — `CHRISTIAN SANDOVAL`; `Row 2`: `POST PRODUCCIÓN`, `DIRECCIÓN CREATIVA` — `CHRISTIAN SANDOVAL`). Mobile stacks credits in aligned `5.15rem auto` 2-column rows.
3. **C. Minimal Bottom Footer (`.bottomFooter`)**: `PRIVACIDAD` left, `© 2026 CHRISTIAN SANDOVAL. TODOS LOS DERECHOS RESERVADOS.` centered, `TÉRMINOS` right, with toggleable legal notice bar (`Escape`-dismissible).

## Pending Source Material
- Replace `CONTACT_CONTENT.social.links` `href` targets (Instagram, WhatsApp, Facebook) and `PRIVACIDAD` / `TÉRMINOS` summary copy with final production URLs/WhatsApp link before launch.
