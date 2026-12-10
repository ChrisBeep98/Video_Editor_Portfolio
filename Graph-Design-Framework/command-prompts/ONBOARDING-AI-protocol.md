# AI Onboarding — Video Editor Portfolio

Read this protocol when entering the project. The active brief and design director take precedence over historical project prompts. Everything in `Graph-Design-Framework/_archive/` is reference history only; do not use it as the active brand direction.

## Pre-flight

Before editing, read:

1. `Graph-Design-Framework/START-HERE.md`.
2. `Graph-Design-Framework/master-framework-command/VIDEO-PORTFOLIO-DESIGN-DIRECTOR.md`.
3. `Graph-Design-Framework/project-context/context.md`.
4. `Graph-Design-Framework/project-context/sections/design-system/Design-System.md` when changing visual tokens.
5. The relevant workflow in `Graph-Design-Framework/command-prompts/README.md`.

Read section notes only when they exist. Do not assume a session note, scrollytelling map, app, or media library exists; inspect the active files first.

## Current project direction

- Editorial screening room for a video editor. The actual work leads; motion follows edit logic and supports the footage.
- Current direction: Harmera display (commercial license pending), Poppins reading/UI, cool blue-white Light, near-black Dark, cobalt and amber accents.
- The design-system foundation values are proposals until explicitly approved.
- Do not invent a name, biography, client, award, result, service, credit, or project description.
- Target stack selected: Next.js App Router, React, TypeScript, Tailwind CSS v4, and one global Lenis provider. GSAP/ScrollTrigger are available for meaningful scenes. The app and supplied media do not exist yet; deployment/rendering mode, project routes, languages, and media host remain to be decided.

## Design-system phase

The app scaffold is in `portfolio-app/`. Tokens live in `design-system/Light.tokens.json`, `Dark.tokens.json`, and `Foundations.tokens.json`. The `/design-system` route must wait for the owner's visual direction. Follow `command-prompts/update-design-system-protocol.md` for token changes.

When an app is supplied, inspect its stack and assets first. Then map approved tokens into its actual CSS and components. Do not initialize libraries or assume routes that have not been found in the app.

## Core constraints

- Preserve reusable workflow skills; adapt their project-specific assumptions through the active context.
- Keep Light and Dark semantically paired and verify contrast.
- Respect responsive layouts, keyboard control, media fallback, and `prefers-reduced-motion`.
- Never treat archived brand rules as active direction.
- Update project context after substantial decisions or work.
