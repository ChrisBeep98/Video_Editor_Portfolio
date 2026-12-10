# Protocolo de arquitectura — Video Editor Portfolio

## Propósito

Define la arquitectura y guía la evolución de la app del portfolio. El scaffold Next.js ya vive en `portfolio-app/`; todavía no hay contenido ni medios de portfolio. La ruta `/design-system` está pendiente del diseño que indique el usuario. Inspecciona el código real antes de cada integración y registra cambios de arquitectura.

Úsalo antes de scaffolding y al cambiar rutas, providers, tokens, contenido, medios o rendimiento.

## 1. Stack objetivo

| Capa | Decisión del proyecto |
|---|---|
| UI | Next.js 16.5.1 App Router + React 19.3.1 |
| Lenguaje | TypeScript 5 |
| Estilos | Tailwind CSS 4.3.3 y CSS variables semánticas |
| Smooth scroll | Lenis 1.3.30, una única instancia global |
| Motion de escenas | GSAP + ScrollTrigger solo cuando una secuencia lo necesite; aún no instalados |
| Package manager | pnpm 12.26.0, lockfile incluido |
| Tokens | JSON del framework → CSS variables → utilidades/componentes |

Esta arquitectura está confirmada por el usuario. No reemplazarla por Vite u otro framework. Mantén sin asumir las decisiones aún abiertas: destino de despliegue, export estático o runtime de servidor, idioma(s), host de medios y rutas de detalle de proyectos. Esas decisiones afectan URLs, metadata, video e imágenes y deben registrarse antes de configurar la salida de producción.

Las versiones iniciales están fijadas en `portfolio-app/package.json` y `pnpm-lock.yaml`. No las actualices ni heredes dependencias del sitio anterior sin revisar compatibilidad.

## 2. Principios de arquitectura

- App Router: usa Server Components por defecto. Añade `"use client"` solo a la frontera que realmente necesita estado, eventos del browser, Lenis, GSAP o una API del cliente.
- Mantén `page.tsx` como composición de secciones, no como contenedor de toda la lógica.
- Providers globales en un único módulo bajo `src/components/providers/`; Lenis se inicializa una vez, no dentro de cada sección.
- Separa contenido, presentación y comportamiento. No dupliques objetos de proyecto entre componentes.
- No crees rutas ni UI vacía por anticipado. Una ruta `/work/[slug]` se crea cuando existan proyectos y contenido aprobados para esas páginas.
- No inventes nombre, clientes, créditos, premios, métricas, resultados, servicios ni biografía.
- Este es un proyecto nuevo: no se congela el diseño ni se compara contra la landing vieja. La identidad y los tokens de este portfolio son los de `project-context/` y `design-system/`.

## 3. Estructura inicial sugerida

Adáptala al scaffolding real de Next sin crear carpetas vacías:

```text
src/
├── app/
│   ├── layout.tsx             Fuentes, metadata global, html lang y providers
│   ├── page.tsx               Composición de la página principal
│   └── globals.css             Tailwind v4, tokens CSS y estilos globales
├── components/
│   ├── providers/              Lenis y otros providers globales
│   ├── sections/               Secciones de la landing
│   └── ui/                     Controles reutilizables
├── data/                       Contenido estructurado y aprobado
├── hooks/                      Hooks compartidos cuando reduzcan complejidad
└── lib/
    ├── media.ts                Helpers de media, solo si hay reglas compartidas
    └── motion.ts               Tokens/helpers GSAP, si GSAP se instala
public/
└── media/                      Posters, imágenes y otros assets locales aprobados
```

Reglas de ubicación:

1. Una sección de landing vive en su archivo dentro de `src/components/sections/`; `src/app/page.tsx` la ordena.
2. UI reutilizable va en `components/ui/`; no extraigas un componente solo por anticipar una segunda aparición.
3. Datos de proyectos viven fuera del JSX. Conserva créditos, roles, descripciones y enlaces como contenido aprobado.
4. Si i18n se confirma, crea diccionarios con paridad estricta y usa el mecanismo de Next elegido para las rutas/locales. Hasta entonces no instales una librería ni dupliques textos sin decisión de idioma.
5. Mantén componentes enfocados. Extrae hook/configuración cuando separarlos mejore legibilidad o permita reuso; el número de líneas por sí solo no decide.

## 4. Tailwind v4 y design tokens

Tailwind v4 es la capa de utilidades del proyecto; los valores del sistema siguen teniendo una única fuente: los JSON de `Graph-Design-Framework/design-system/`.

- `Foundations.tokens.json`: tipografía, gradientes, spacing, layout, shape, elevation, motion, componentes y objetivos de accesibilidad.
- `Light.tokens.json` / `Dark.tokens.json`: roles semánticos por tema.
- `portfolio-app/src/app/design-system/page.tsx`: ruta pendiente de implementación hasta que el usuario indique cómo diseñarla.

Al integrar:

1. Lee cada `$value` según su tipo. Los colores exportados tienen forma Figma (`$value.hex` más metadatos); no supongas que son strings simples.
2. Crea un exportador repetible a CSS variables. Usa la convención de nombres de `design-system/README.md`; no copies colores ni medidas a JSX o a varias hojas CSS.
3. Declara en `globals.css` las variables Light y Dark con los mismos nombres semánticos, y registra los aliases que Tailwind v4 deba exponer como utilities.
4. Comprueba que cada utilidad existe en el CSS compilado y que sus variantes funcionan antes de usar combinaciones responsivas o de estado.
5. Conserva valores fluidos `clamp()` y documenta cómo se exportan tokens string como gradientes y sombras.
6. Los tokens `brand.dark` y `brand.Logo-*` están heredados y marcados como pendientes: no se usan como marca activa.
7. Tras modificar JSON, actualiza el export de CSS según la integración documentada. La página de showcase permanece pendiente de la dirección visual del usuario.

No vuelvas a introducir la antigua paleta cyan/naranja, Inter como familia obligatoria ni estilos de marca de proyectos previos. La propuesta actual está en `Design-System.md`; los tokens siguen pendientes de aprobación final.

## 5. Next.js, rutas y renderizado

- `src/app/layout.tsx` define metadata global, fuentes, `lang` y providers compartidos. Añade metadata de página mediante las APIs de Next en cada ruta real.
- Mantén contenido estable en Server Components. Encierra interactividad, estado de reproductor y animaciones en componentes cliente pequeños.
- No leas `window`, `document`, `localStorage` o `navigator` durante el render del servidor ni en module scope.
- No fijes `output: "export"`, `basePath`, redirects ni hosting hasta conocer el destino de despliegue.
- Usa `next/image` para imágenes cuando el modo de despliegue soporte su optimización; si se elige export estático o CDN, define la configuración acorde antes de implementar el componente de imagen.
- Video y `source` no pasan por `next/image`. Construye URLs de medios según el host real y comprueba rutas en producción, no solo en local.
- No añadas Server Actions, Route Handlers, middleware o APIs hasta que el producto requiera ejecución de servidor.

## 6. Lenis, GSAP y ciclo de vida

- Monta un solo provider de Lenis en el límite de cliente más alto que lo necesite. Respeta la opción `prefers-reduced-motion`; en ese caso prioriza scroll nativo y desactiva la suavización si reduce control o accesibilidad.
- No combines `scrollIntoView({behavior:"smooth"})`, `window.scrollTo` y Lenis sin un helper común y una razón clara.
- GSAP/ScrollTrigger es para coreografía significativa, no para transiciones triviales. Si GSAP está instalado, registra plugins una vez y encapsula cada timeline en `gsap.context()` con `ctx.revert()` al desmontar.
- Si Lenis y GSAP se sincronizan, establece un único puente de ticker en el provider global y límpialo al desmontar. No lo repitas en secciones.
- Usa valores de `motion.*` como propuestas hasta que el movimiento se apruebe y migre. No animes layout cuando `transform` u `opacity` comuniquen lo mismo.
- Nada esencial aparece solo por animación, scrub o hover. El estado final del contenido debe ser legible sin motion.

## 7. Medios y rendimiento

- No inicies todos los videos al montar la página. Carga poster primero, difiere el video fuera de pantalla y limita simultaneidad, resolución y tamaño según el host acordado.
- No autoplay con sonido. El video hero puede reproducirse silenciado si la decisión visual y el rendimiento lo justifican; ofrece poster y controles/fallback.
- Usa `preload="none"` o carga diferida para videos no críticos y `loading="lazy"`/`decoding="async"` para imágenes bajo el primer viewport cuando corresponda.
- Evita descargar a la vez variantes desktop/mobile o Light/Dark que estén ocultas.
- Assets remotos requieren host permitido y dimensiones/formatos definidos. No cambies el grade del footage para ajustarlo a la paleta UI.
- Registra tamaño y estrategia de carga de assets representativos; no fijes un presupuesto antes de conocer reel, hosting y objetivo de carga.

## 8. Accesibilidad y responsive

- Usa HTML semántico y controles nativos; todo lo interactivo funciona con teclado y tiene foco visible.
- Comprueba contraste en Light y Dark. Los valores `accessibility.*` son objetivos, no sustituyen medir las parejas de color reales.
- Mantén lectura, controles de video, pausas y destinos utilizables en móvil, táctil y teclado.
- No comuniques estado únicamente por color, sonido, hover o movimiento.
- Revisa `prefers-reduced-motion`, zoom y reflow en viewport estrecho antes de entregar.

## 9. Validación y operaciones

Define scripts de dev, typecheck, lint y build según el `package.json` real; no presupongas gestor de paquetes ni copies comandos del repo viejo. En el cambio adecuado, valida:

- build de producción y diagnósticos de tipos/lint disponibles;
- rutas, metadata, fuentes, imágenes y video en el modo de despliegue elegido;
- ambos temas, breakpoints, navegación de teclado y foco;
- reduced motion y controles/fallback de media;
- rendimiento con assets representativos.

Una huella visual solo se crea después de que este portfolio tenga un diseño aprobado. No uses baseline, fingerprints, componentes o deuda de la landing anterior.

El usuario indicó que no se use Git salvo petición explícita. No ejecutes status, diff, add, commit, branch, checkout, reset ni otras operaciones Git sin que lo pida. Tampoco publiques ni despliegues sin instrucción expresa.

## PROMPT PARA EJECUTAR

```text
Vas a crear o modificar la app del Video Editor Portfolio con Next.js App Router,
React, TypeScript, Tailwind CSS v4 y Lenis global. GSAP + ScrollTrigger se usan
solo para escenas que lo necesiten.

ANTES de escribir código:
1. Lee este protocolo, START-HERE.md, project-context/context.md y el Design-System.md.
2. Inspecciona el código real y sus scripts; no heredes rutas ni deudas del sitio viejo.
3. Confirma el destino de deploy/renderizado, idiomas, rutas de proyectos y host de
   medios si la tarea los requiere. No fijes output estático ni basePath sin eso.
4. Usa los JSON como fuente de tokens; convierte colores Figma leyendo `$value.hex`.
5. No inventes contenido, créditos o clientes.

Implementa dentro del alcance solicitado. Mantén Server Components por defecto,
client boundaries pequeños, un solo Lenis provider y motion reducido accesible.
Adapta la validación a los scripts existentes. No ejecutes Git ni publiques sin
petición explícita.

Al terminar, resume cambios, verificaciones y pendientes.
```
