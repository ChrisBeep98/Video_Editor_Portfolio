# Video Editor Portfolio

Next.js App Router, React, TypeScript, Tailwind CSS v4, and a global Lenis provider. The scaffold lives in `portfolio-app/`; project-specific content and media have not been supplied yet.

## Local development

```sh
pnpm install
pnpm dev
```

## Checks and production

```sh
pnpm typecheck
pnpm lint
pnpm build
pnpm start
```

The production rendering mode and hosting target are still undecided. Do not enable static export or set a `basePath` until that target is confirmed.

## Design system

Token sources live in `../Graph-Design-Framework/design-system/`: `Foundations.tokens.json`, `Light.tokens.json`, and `Dark.tokens.json`. The `/design-system` route reads those JSON files directly and exposes the full color palettes, typography, gradients, layout, shape, elevation, motion, component, and accessibility tokens. Keep the JSON files as the single source of truth.

Gondens is loaded locally through `next/font/local` from `src/app/fonts/GondensDemo.otf`; its original personal-use license is included beside it. Poppins is bundled locally through `@fontsource/poppins`. Neither font makes a browser request to a third-party host. Gondens is being used for this personal portfolio, as requested.

## Smooth scroll

Lenis is mounted once at the root through `src/components/providers/smooth-scroll-provider.tsx`. Its React integration honors `prefers-reduced-motion`. The design-system page uses CSS scroll-driven animation with a reduced-motion fallback.
