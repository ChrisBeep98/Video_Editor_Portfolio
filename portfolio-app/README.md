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

Token sources live in `../Graph-Design-Framework/design-system/`: `Foundations.tokens.json`, `Light.tokens.json`, and `Dark.tokens.json`. The `/design-system` route will display them after the owner provides its visual direction; it has not been created yet. Keep the JSON files as the token source and map approved tokens into Tailwind/CSS variables.

## Smooth scroll

Lenis is mounted once at the root through `src/components/providers/smooth-scroll-provider.tsx`. Its React integration honors `prefers-reduced-motion`. GSAP and ScrollTrigger are not installed; add them only when an approved scene needs them.
