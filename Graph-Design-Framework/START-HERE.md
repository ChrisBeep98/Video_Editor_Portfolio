# START HERE â€” Video Editor Portfolio

Single entry point for design work in this repository. This framework is adapted for a premium visual portfolio for a video editor. The repository currently contains only this framework. Target stack is Next.js App Router, React, TypeScript, Tailwind CSS v4, and one global Lenis provider; inspect the scaffold before assuming installed packages or inventing project details.

## Direction
The portfolio should feel like a considered screening room and an editorâ€™s reel: image and motion lead, typography supports the work, and every transition has an editorial purpose. Preserve cinematic pacing, strong contrast, precise composition, fast loading, accessible controls, responsive behavior, and reduced-motion support. Use real footage and identity when supplied. No assumed name, client list, specialty, palette, typeface, or biography is canonical yet.

## Start each session
1. Read `master-framework-command/VIDEO-PORTFOLIO-DESIGN-DIRECTOR.md`.
2. Read `project-context/context.md` and relevant section notes.
3. Read `project-context/sections/design-system/Design-System.md` before changing visual tokens.
4. Load only the workflow skill or command needed for the task.

## Framework map
- `project-context/`: active portfolio brief, decisions, and section contexts.
- `WorkFlow-Docs/Design-Agent-Skills/`: reusable design and motion methods. Preserve these skills; adapt project-specific application through context and the director.
- `command-prompts/`: reusable workflows.
- `design-system/`: Light/Dark color exports plus shared foundation tokens; proposals remain provisional until approved and checked against the eventual app.
- `portfolio-app/`: Next.js/React app with Tailwind v4 and global Lenis. Its `/design-system` route reads the shared token JSON and presents Light/Dark foundations.
- `_archive/`: historical source material only. Do not treat old portfolio/portfolio artifacts as portfolio direction.

## Portfolio principles
1. The reel and selected work are the evidence; avoid decorative UI that competes with them.
2. Motion follows edit logic: establish, reveal, hold, transition. Respect user control and reduced motion.
3. Performance is part of the visual result: optimize media, defer offscreen footage, avoid autoplay with sound, and provide poster/fallback states.
4. Do not invent project facts or claim client results. Mark unknown content as pending source material.
5. Keep the system coherent while allowing each projectâ€™s footage to retain its own grade and character.

Use `command-prompts/README.md` for workflows. For cinematic sections, use `AWWWARDS-CINEMATIC-ACTS.md`; for motion, `MOTION-BIBLE.md` and `Motion-Tokenizer.md`; for responsive work, the mobile director and library; for visual checks, `VISUAL-QA-HARNESS.md`.

