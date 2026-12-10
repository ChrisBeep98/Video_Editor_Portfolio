---
name: CTA System
description: Sistema de CTAs del portfolio — componente PortfolioButton (6 variantes aprobadas), reglas de label (≤3 palabras, un verbo por CTA), estrategia de colocación por sección y reglas de motion. Cargar al añadir, mover o renombrar cualquier botón.
---

# 🎯 CTA SYSTEM

Código vivo: `portfolio-app/src/components/ui/PortfolioButton.tsx` (+ `PortfolioButton.module.css`), visualizado en `/design-system` (`06 — Botones`). Usa directamente los tokens de `globals.css` (`--motion-duration-micro`, `--motion-easing-snap`, `--gradient-mask-capsule`, `--components-button-*`, `--accessibility-focus-outline-width`).

> **Forma aprobada:** los botones principales y la serie blanca usan cápsula (`--shape-radius-pill`) con text-roll, sheen o expansión de orbe; `secondary-curtain` usa `--components-button-radius` (`10px`) con cortina cobalt por `clip-path`, y `editorial-rule` usa trazo editorial sin caja. Nunca estilos de botón sueltos en una sección: se importa `PortfolioButton`.

## 1 · Variantes de `PortfolioButton` (no inventar variantes paralelas)

| Variante | Aspecto & Motion | Uso recomendado |
|:--|:--|:--|
| `capsule-primary` | Píldora con `--gradient-mask-capsule` (o `--active-btn-gradient`), sheen, text-roll e icono en orbe oscuro (`↗`) | CTA principal: Hero reel, cierre de conversión |
| `capsule-ring` | Borde vivo en gradiente sobre superficie del tema + cortina inferior al hover | CTA primario alternativo / explorar proyectos |
| `white-ivory` | Píldora blanca `white-100 / black-100` con expansión de punto a azul cobalt | Sobre fondos oscuros de proyección o video |
| `white-glass` | Píldora blanca translúcida con blur, sheen especular y flecha (`↓`) | Acciones sobre media / descargas |
| `secondary-curtain` | Contorno `10px` (`--components-button-radius`), índice numérico e infill cobalt horizontal | Navegación secundaria, fichas técnicas |
| `editorial-rule` | Enlace con subrayado ámbar que rota a azul (`scaleX`) + text-roll | Créditos, equipo, enlaces editoriales |

Soporta `size="standard"` (`44px` mín.) y `size="hero"` (`3.5rem`), `gradient`, `indexTag`, `arrow` y `focusRingPreview` (contorno `3px`).

## 2 · Reglas de label (el usuario las corrigió en vivo)

1. **Máximo 3 palabras.** "Bring every conversation together" fue rechazado: *"un label de botón no puede ser tan largo por dios"*. (Excepción aprobada: el del Hero.)
2. **Un verbo distinto por CTA** en la página — ninguno repite verbo con otro visible cerca (Abre / Conecta / Ordena / Centraliza / Ve / Entra).
3. Nada de "Iniciar sesión" / "Log in" (rechazado: se pidió "otro label que no sea iniciar sesión").
4. Nunca la palabra **"oportunidad/opportunity"** en marketing.
5. ES e EN con la misma intención, cada uno natural en su idioma.

Set de especímenes en `/design-system` (`06 — Botones`, placeholders visuales; reemplazar por copy real aprobado del portfolio al construir secciones):
| Variante | Label de muestra | Uso visual |
|:--|:--|:--|
| `capsule-primary` | Ver reel completo | Hero / acción principal |
| `capsule-ring` | Explorar proyectos | Acción principal secundaria |
| `white-ivory` | Agendar edición | Contraste luminoso sobre teatro oscuro |
| `white-glass` | Descargar dossier | Acción secundaria sobre media |
| `secondary-curtain` | Ver ficha técnica | Navegación contextual con índice |
| `editorial-rule` | Créditos & equipo | Enlace editorial / metadatos |

## 3 · Estrategia de colocación

- **Bajo el titular** de las secciones que muestran valor (el usuario movió los CTAs de dentro de los pasos a debajo del titular y los hizo primarios).
- **Sin CTA** en secciones de tensión/problema y en recapitulaciones (El problema, Journey): interrumpen la historia.
- **Cierre = CTA primario final.** Si el producto ya está disponible, nada de formularios de waitlist ("en construcción" contradecía los CTAs de login → se reemplazó).
- Varios primarios seguidos es aceptable si cada uno responde a su sección; si se siente repetitivo, degradar uno a secundario.
- En móvil el CTA va alineado a la izquierda con su titular y con aire respecto al contenido siguiente (`mb-static-md md:mb-0` cuando lo sigue un slider).

## 4 · Motion

- Entrada: fade-up `CARD_FROM/TO` con `delay: STAGGER.wave * 2` tras el text-birth del titular, **fuera** de `overflow-hidden`.
- Hover: `-translate-y-0.5 scale-[1.02]` + sombra `elevation-3/4` (ya en el componente). GSAP anima `transform`; el hover usa `translate`/`scale` (propiedades separadas en Tailwind v4) → no chocan.
