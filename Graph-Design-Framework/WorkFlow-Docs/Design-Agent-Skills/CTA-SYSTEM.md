---
name: CTA System
description: Sistema de CTAs de las páginas de producto de portfolio — componentes PrimaryCta/SecondaryCta, reglas de label (≤3 palabras, un verbo por CTA), estrategia de colocación por sección y reglas de motion. Cargar al añadir, mover o renombrar cualquier botón.
---

# 🎯 CTA SYSTEM

Código vivo: `portfolio app/src/components/ui/Button.tsx` (fuente única: `Button` + `IconButton`) y, encima, `project-page/cta/{PrimaryCta,SecondaryCta}.tsx` (envoltorios finos que abren el modal de login: lo que cambia es el label).

> **Forma (2026-10-16):** los botones ya NO son píldoras: son rectángulos de **10px** (`rounded-button`) con la burbuja interior de 6px (`rounded-button-inner`). Ambos son tokens de `globals.css`. Nunca `rounded-full` en un botón; se importa el componente.

## 1 · Los dos componentes (no inventar un tercero)

| | `PrimaryCta` | `SecondaryCta` |
|:--|:--|:--|
| Aspecto | rectángulo azul `brand-blue` + flecha en burbuja blanca con swap diagonal al hover | rectángulo con borde + flecha en burbuja |
| Tonos | uno | `tone="dark"` (cristal blanco sobre imagen/oscuro) · `tone="light"` (superficie DS bimodal, burbuja azul) · `lite` = sin backdrop-filter (capas que se escalan en móvil) |
| Uso | momentos grandes: Hero, titulares de secciones de valor, cierre | contextual, dentro de un visual (ej. sobre la imagen de Contactos) |

Nunca estilos de botón sueltos en una sección: se importa el componente. El Hero usa el mismo `PrimaryCta` (extraído de él, apariencia idéntica).

## 2 · Reglas de label (el usuario las corrigió en vivo)

1. **Máximo 3 palabras.** "Bring every conversation together" fue rechazado: *"un label de botón no puede ser tan largo por dios"*. (Excepción aprobada: el del Hero.)
2. **Un verbo distinto por CTA** en la página — ninguno repite verbo con otro visible cerca (Abre / Conecta / Ordena / Centraliza / Ve / Entra).
3. Nada de "Iniciar sesión" / "Log in" (rechazado: se pidió "otro label que no sea iniciar sesión").
4. Nunca la palabra **"oportunidad/opportunity"** en marketing.
5. ES e EN con la misma intención, cada uno natural en su idioma.

Set vigente en `/project-page`:
| Sección | ES | EN | Tipo |
|:--|:--|:--|:--|
| Hero | Abre tu centro de control | Open your control center | Primario |
| Contactos | Conecta tus fuentes | Connect your sources | Secundario (dark) |
| Seguimiento | Ordena tu seguimiento | Organize follow-ups | Primario, bajo el titular |
| Conversaciones | Centraliza todo | Centralize it all | Primario, bajo el titular |
| Métricas | Ve tus números | See live numbers | Primario, bajo titular + rayita azul |
| Cierre | Entra a GO CRM | Open GO CRM | Primario final |

## 3 · Estrategia de colocación

- **Bajo el titular** de las secciones que muestran valor (el usuario movió los CTAs de dentro de los pasos a debajo del titular y los hizo primarios).
- **Sin CTA** en secciones de tensión/problema y en recapitulaciones (El problema, Journey): interrumpen la historia.
- **Cierre = CTA primario final.** Si el producto ya está disponible, nada de formularios de waitlist ("en construcción" contradecía los CTAs de login → se reemplazó).
- Varios primarios seguidos es aceptable si cada uno responde a su sección; si se siente repetitivo, degradar uno a secundario.
- En móvil el CTA va alineado a la izquierda con su titular y con aire respecto al contenido siguiente (`mb-static-md md:mb-0` cuando lo sigue un slider).

## 4 · Motion

- Entrada: fade-up `CARD_FROM/TO` con `delay: STAGGER.wave * 2` tras el text-birth del titular, **fuera** de `overflow-hidden`.
- Hover: `-translate-y-0.5 scale-[1.02]` + sombra `elevation-3/4` (ya en el componente). GSAP anima `transform`; el hover usa `translate`/`scale` (propiedades separadas en Tailwind v4) → no chocan.
