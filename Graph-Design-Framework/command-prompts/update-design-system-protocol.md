# Protocol: Update the Design System

Use this before adding or changing a foundational visual value. The Next.js app scaffold exists in `portfolio-app/`; the `/design-system` route is not designed yet. Its implementation must wait until the owner gives its visual direction.

## Token source and updates

1. Read `project-context/context.md`, `project-context/sections/design-system/Design-System.md`, and `design-system/README.md`.
2. Add shared foundations to `design-system/Foundations.tokens.json`; add theme-specific colors to `Light.tokens.json` and `Dark.tokens.json` with matching semantic paths.
3. Keep Light and Dark semantically mapped. Mark unapproved decisions as proposals. Do not revive the inherited logo/dark tokens as portfolio identity.
4. Update `Design-System.md` and `context.md` with the new value and its approval status.
5. Do not create a standalone HTML preview or design the app route as a workaround. The owner will provide the route's visual direction before that page is built.

## App integration

When the owner approves the design-system page direction:

1. Export tokens from the JSON source to CSS custom properties in `portfolio-app/src/app/globals.css`, following `design-system/README.md`.
2. Map the same semantic color properties in Light and Dark; expose only tokens that exist through Tailwind v4 theme utilities.
3. Build `portfolio-app/src/app/design-system/page.tsx` to display the JSON-backed tokens without duplicating their values.
4. Update `Tokenizer.md` and other app references to match the real generated CSS names.
5. Check both themes, responsive layouts, contrast, keyboard focus, and reduced motion; run the app's production build.

Do not commit or run Git commands unless the owner explicitly asks.
