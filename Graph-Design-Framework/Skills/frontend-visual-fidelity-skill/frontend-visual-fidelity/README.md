# Frontend Visual Fidelity

A portable Agent Skill for frontend coding agents. It turns UI references into real React/Tailwind/CSS components while preserving the visual details that are often lost in implementation: bevels, inner light, specular reflections, layered edges, inset shadows, material variation, floating media, and responsive composition.

## Included

- `SKILL.md` — activation metadata and implementation workflow.
- `references/visual-reference-atlas.webp` — six-part visual language atlas supplied for this project.
- `references/import-card-reference.png` — high-resolution Import card approved as a concrete implementation reference.
- `references/qa-and-css-techniques.md` — short CSS material recipes and screenshot QA practices.

## How to use

1. Copy the whole `frontend-visual-fidelity` folder into the skill directory supported by your coding agent.
2. Keep the `references/` folder beside `SKILL.md`; do not move only the SKILL.md file.
3. Invoke `frontend-visual-fidelity` when asking the agent to recreate or adapt a UI from a screenshot.
4. Attach any new task-specific screenshot as well. The new screenshot defines the requested composition; the bundled atlas defines the shared visual language unless the user says otherwise.

## Example invocation

> Use the `frontend-visual-fidelity` skill. Recreate the attached card in the existing React/Tailwind project. Preserve the composition and pay close attention to the bevels, upper-edge reflections, inner highlights, material-specific shadows, overlap, and responsive behavior. Render a screenshot at the reference dimensions and refine until the visual differences are small.

## Compatibility

The skill uses the common Agent Skills directory structure (`SKILL.md` plus optional `references/` assets). Specific install locations vary by coding agent. See the official skill-building documentation: https://learn.chatgpt.com/docs/build-skills
