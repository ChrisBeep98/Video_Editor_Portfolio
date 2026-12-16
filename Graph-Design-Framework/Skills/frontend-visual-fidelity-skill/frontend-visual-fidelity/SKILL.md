---
name: frontend-visual-fidelity
description: Implement high-fidelity frontend interfaces from supplied UI screenshots and visual references. Use when recreating cards, product panels, media interfaces, glossy or glass-like surfaces, beveled 3D tiles, internal lighting, layered borders, shadows, gradients, or responsive visual compositions in React, Tailwind CSS, or plain CSS.
---

# Frontend Visual Fidelity

## Purpose

Turn a supplied visual reference into real, maintainable frontend UI without losing the small design decisions that make it feel art-directed: bevels, inner light, edge reflections, layered borders, material depth, soft occlusion, overlapping media, precise spacing, and typography.

The goal is **high visual fidelity with functioning, responsive HTML/CSS components**—not a flattened approximation, a generic dashboard, or a screenshot pasted into the page.

## When to use

Use this skill whenever the task includes phrases such as:
- “Recreate this UI”, “make this card”, “match this reference”, “build this section”.
- “Keep the glossy look”, “3D bevel”, “inner glow”, “highlight”, “glass”, “soft shadow”, “raised control”.
- A user-provided screenshot, mockup, reference atlas, or generated UI image that must be implemented in code.

Do not use it to redesign an interface when the user only asks for a bug fix, content change, or unrelated code task.

## Bundled references

Read these assets before implementing a visual task when they are relevant:

1. `references/visual-reference-atlas.webp` — the persistent style library. It shows the recurring language: glossy material/color modules, compact timeline UI, black media canvases, editorial feature panels, chrome/3D material study, the Import card, and Motion card.
2. `references/import-card-reference.png` — the high-resolution Import card. Use it as a concrete example of the cream outer shell, inset black canvas, layered/overlapping media tiles, segmented source selector, waveform capsule, raised add control, and editorial text hierarchy.

The user may provide new references in any task. **New user references take priority for the requested component** while the bundled atlas remains the baseline for shared visual language. Never ignore a newly supplied image because a bundled reference exists.

## Non-negotiable principles

1. **Inspect before coding.** Open every supplied reference and the relevant bundled reference assets. Do not infer the design from a filename or text description alone.
2. **Build the thing, not a picture of the thing.** Implement the UI with semantic HTML and the project’s framework. Use supplied images for media content, not as a flattened screenshot of the entire UI.
3. **Preserve material cues.** A bevel, inner highlight, reflected edge, soft gradient, shadow falloff, and overlap are structural design details—not optional decoration.
4. **Do not flatten glossy surfaces.** A single `background-color`, a thin generic border, or one outer `box-shadow` is not an adequate substitute when the reference shows layered material.
5. **Do not over-style.** Reproduce the actual strength, direction, and location of light. Do not add neon glows, glass blur, gradients, extra shadows, or extra decoration unless visible in the reference or explicitly requested.
6. **Follow the project's stack.** Inspect the repository, package scripts, components, tokens, and CSS conventions first. Reuse what exists. Do not migrate frameworks or install libraries for visual polish alone.
7. **Match geometry before micro-detail.** Get silhouette, proportions, placement, overlaps, spacing, and type scale right before tuning highlights and icon details.
8. **Verify with screenshots.** Never claim a close match without rendering the page at a matching viewport and inspecting the result.

## Workflow

### 1. Inspect the project and references

- Identify the app framework, entry point, route, component boundaries, styling method, fonts, icon library, and asset conventions.
- Find existing design tokens and reusable primitives before creating new ones.
- Open the user’s reference image(s) and the bundled atlas. If the request concerns the Import card or its material system, inspect `import-card-reference.png` at full resolution.
- Determine whether the user wants a faithful recreation, a new variant in the same language, or a redesign. Do not assume these are interchangeable.

### 2. Write a visual decomposition before implementation

Create a compact private implementation map with:

| Layer | Record |
|---|---|
| Canvas | Overall background, card silhouette, outer margin, aspect ratio |
| Shell | Outer surface, radius, edge treatment, ambient shadow |
| Main panel | Inset dark canvas, vignette, border, inner edge light |
| Media | Image/video crops, aspect ratios, overlap order, focal point |
| Controls | Tabs, toggles, playback, sliders, buttons, waveform |
| Typography | Typeface, size hierarchy, weight, tracking, line-height, exact copy |
| Lighting | Light direction, brightest edge, reflected color, shadow direction |
| Responsive | Which relationships must survive at smaller widths |

Also record approximate positions and sizes as percentages of the reference frame where possible. Identify the stacking order (front/back) of overlapping objects.

### 3. Establish design tokens

Use existing project tokens where possible. Otherwise define local variables for the component rather than scattering arbitrary values.

Recommended semantic tokens (adjust to match the actual reference):

```css
:root {
  --surface-paper: #f3f0ed;
  --surface-ink: #08090b;
  --surface-raised: #17191d;
  --surface-control: #22252a;
  --text-primary: #101114;
  --text-inverse: #f5f5f3;
  --text-muted: #85878c;
  --edge-light: rgb(255 255 255 / 0.20);
  --edge-dim: rgb(255 255 255 / 0.08);
  --radius-card: 34px;
  --radius-panel: 28px;
  --radius-tile: 24px;
  --radius-control: 999px;
}
```

Do not use these values blindly. Sample or estimate the reference’s actual palette and corner radii.

### 4. Build the material system explicitly

Treat each surface as a material with a front face, edge, light response, and shadow response. Use layered CSS backgrounds, borders, pseudo-elements, and multiple inset/outset shadows as needed.

#### A. Beveled glossy tile

A glossy tile usually needs several coordinated layers:

1. **Body/fill:** subtle dark or tinted gradient; avoid a flat fill.
2. **Outer rim:** a fine translucent border, sometimes with a brighter upper-left side.
3. **Top-edge highlight:** a narrow inset light line that suggests a rounded bevel.
4. **Specular reflection:** a soft, broad highlight near the light source; it should fade naturally across the face.
5. **Internal shading:** a darker lower or opposite edge to create curvature and thickness.
6. **Contact/ambient shadow:** soft external shadow to lift the tile from the panel.
7. **Image treatment:** preserve image detail; place reflections as a subtle overlay, not an opaque wash.

Reference implementation pattern:

```css
.glossy-tile {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  border: 1px solid rgb(255 255 255 / 0.20);
  border-radius: var(--radius-tile);
  background:
    radial-gradient(120% 80% at 22% 4%, rgb(255 255 255 / 0.24), transparent 48%),
    linear-gradient(145deg, #303943 0%, #151a20 48%, #090b0e 100%);
  box-shadow:
    inset 0 1px 1px rgb(255 255 255 / 0.32),
    inset 0 -10px 18px rgb(0 0 0 / 0.34),
    0 12px 28px rgb(0 0 0 / 0.24);
}

.glossy-tile::before {
  content: "";
  position: absolute;
  inset: 1px;
  z-index: 1;
  border-radius: inherit;
  pointer-events: none;
  background: linear-gradient(
    135deg,
    rgb(255 255 255 / 0.28) 0%,
    rgb(255 255 255 / 0.06) 14%,
    transparent 34%,
    transparent 74%,
    rgb(0 0 0 / 0.20) 100%
  );
}

.glossy-tile::after {
  content: "";
  position: absolute;
  inset: 0;
  z-index: 2;
  border-radius: inherit;
  pointer-events: none;
  opacity: 0.7;
  background: radial-gradient(70% 38% at 18% 0%, rgb(255 255 255 / 0.22), transparent 72%);
}

.glossy-tile > * {
  position: relative;
  z-index: 3;
}
```

Use this as a starting construction, not as a universal preset. Tune the highlight location, opacity, hue, radius, and shadow to the image. Do not add the same strong bevel to every element; distinguish tiles, controls, media cards, and the main canvas.

#### B. Double-edge and glass-like panels

For panels with a visible rim, layer a gradient border with an inner face. Prefer a wrapper/inner-element construction when a border-gradient technique would complicate clipping:

```css
.panel-frame {
  padding: 1px;
  border-radius: 30px;
  background: linear-gradient(145deg,
    rgb(255 255 255 / 0.24),
    rgb(255 255 255 / 0.05) 35%,
    rgb(255 255 255 / 0.10) 70%,
    rgb(0 0 0 / 0.35));
  box-shadow: 0 24px 60px rgb(0 0 0 / 0.18);
}
.panel-frame__inner {
  height: 100%;
  border-radius: inherit;
  background: #090a0c;
  box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.12);
}
```

Use `backdrop-filter` only when the reference genuinely shows background blur through a translucent surface. A dark glossy panel is not automatically glassmorphism.

#### C. Raised/inset controls

- Raised control: fine outer rim + top inset highlight + short soft outer shadow.
- Inset control: darker face + inner top/bottom shadows + subdued edge.
- Active segmented tab: slightly lighter raised face, not a saturated pill unless the reference shows one.
- Focus state: visible and accessible, but visually compatible with the system.

#### D. Lighting rules

- Identify one dominant light direction from the reference, usually upper-left or top-center in this visual library.
- Keep the light direction consistent across all surfaces in the same scene.
- Place the brightest specular highlight near the light-facing edge; let it decay across the surface.
- Add darker occlusion on the opposite/lower edge to describe volume.
- Let colored media cast subtle reflected color into nearby glass or glossy surfaces only when it is visually justified.
- Avoid uniform white outlines: a bevel has varying brightness around its perimeter.
- Avoid large blurred neon halos as a shortcut for dimensionality.

### 5. Recreate layout and depth

- Implement the exact outer-to-inner hierarchy: page canvas → card shell → main panel → media/control modules → typography.
- Use CSS Grid/Flexbox for primary layout and absolute positioning only for intentional overlays.
- Preserve overlaps with explicit stacking contexts and documented `z-index` values.
- Use `overflow: hidden` only on the layer that actually clips content. Do not accidentally clip floating media or shadows.
- Set `aspect-ratio` on media modules where the reference establishes a stable shape.
- Use `object-fit` and `object-position` deliberately; match the crop and focal subject, not just the source image.
- Do not replace image assets with gradients or abstract blobs when photography/artwork is part of the reference.

### 6. Typography and microcopy

- Match hierarchy, width, line breaks, weight, tracking, and contrast—not only nominal font size.
- Use the project’s existing font when available. Do not invent a font identity.
- Keep UI labels short, consistent, and aligned to a clear naming system.
- Preserve user-provided copy exactly unless asked to edit it.
- Use consistent casing: do not mix Title Case, sentence case, and uppercase labels randomly.
- Ensure small metadata remains legible at the target render size.

### 7. Implement real interactions

- Use semantic buttons, tabs, range inputs, and media controls where represented.
- Make every visible control either functional or clearly non-interactive by design; never make a decorative element look clickable accidentally.
- Provide keyboard interaction, visible focus state, useful accessible names, and appropriate `aria-*` attributes.
- Use the project's icon library if present. Avoid emoji and text glyphs as substitutes for polished interface icons.
- Respect `prefers-reduced-motion`; keep motion restrained and purposeful.

### 8. Responsive behavior

- Match the supplied reference at its intended desktop/card aspect ratio first.
- At smaller widths, preserve the same material language, hierarchy, image focal points, and overlap intent.
- Reflow deliberately: do not simply shrink all text and controls until they fit.
- Maintain usable touch targets and readable metadata.
- Check for horizontal overflow, clipped shadows, broken overlaps, and media crop drift.

### 9. Screenshot QA and iteration

Render the implementation at the reference’s dimensions/aspect ratio and at representative smaller viewports. Inspect the actual screenshot, not only the DOM or CSS.

Compare in this order:

1. Silhouette and overall proportions.
2. Major alignment, spacing, and overlap.
3. Media crop and image focal point.
4. Material quality: bevel thickness, edge brightness, specular highlight, internal shading, outer shadow.
5. Typography and exact labels.
6. Control sizing, icon alignment, and micro-spacing.
7. Responsive behavior and accessibility.

If Playwright is available, use screenshot comparison (for example `toHaveScreenshot`) with a stable viewport and environment. Update baselines only when the intended design has changed—not merely to make a failed comparison pass. Use browser screenshots for visual inspection and compare against the supplied reference at the same scale. See `references/qa-and-css-techniques.md`.

After inspecting, make targeted corrections. Do not rewrite working sections or redesign the entire card to fix one small mismatch.

## Specific reference pattern: Import card

When implementing the bundled Import card, preserve these relationships:

- Warm ivory/off-white tall outer shell with generous inset padding, a fine pale edge, and a soft diffuse shadow.
- Small index and letter-spaced section label near the upper-left.
- Large black rounded canvas inset within the shell.
- Wide video tile positioned left-of-center, with a centered raised play control.
- Tall architectural/image tile overlapping from the upper-right and extending beyond the black panel’s top boundary.
- Centered segmented source selector for video, images, and audio.
- Bottom audio waveform in a raised glossy capsule and a separate square add control.
- Large black title and muted supporting copy below the canvas.

The overlapping image is a defining compositional move. Do not turn the media into a regular two-column grid, stack every asset, or flatten the floating tile into the black panel.

## Anti-patterns: do not do these

- One flat `background-color` + one generic `shadow-lg` for a surface that is visibly beveled.
- Pure white borders around every dark element.
- Random glows added to every component.
- Excessive `backdrop-filter: blur()` used to make every panel “premium”.
- Replacing real media with generic gradients, blobs, or placeholder rectangles.
- Making every thumbnail, button, and panel use identical radius, shadow, and border treatment.
- Using text glyphs/emoji instead of the project’s icon system.
- Using an entire generated screenshot as a background to fake the UI.
- Overwriting project-wide tokens or styles to solve a single card.
- Calling the implementation “pixel perfect” without screenshot inspection.

## Troubleshooting: symptom → likely cause → fix

| Symptom | Likely cause | Fix |
|---|---|---|
| UI looks flat | Missing inner edge light, specular gradient, or inset shading | Add separate rim, highlight, internal shade, and ambient shadow layers |
| Tile looks like a plain rounded rectangle | No directional reflection or material-specific fill | Add a restrained top-facing reflection and darker opposing edge |
| White outline looks cheap | Uniform border brightness | Use a low-opacity border plus directional edge highlight |
| Glow looks neon | Large blur used instead of material reflection | Reduce blur; move highlight onto the surface and shape it with gradients |
| Overlapping tile is clipped | `overflow: hidden` on wrong ancestor | Move clipping to media viewport; allow outer composition to overflow |
| Images look unrelated | Inconsistent crop, focal position, or color temperature | Normalize aspect ratio and `object-position`; select coherent media |
| UI feels generic | Unexamined spacing/type/control hierarchy | Re-measure the reference and tune layout before decoration |
| Responsive layout loses the composition | Desktop coordinates were only scaled down | Define explicit breakpoint reflow while preserving overlap and hierarchy |

## Efficiency and output contract

- Inspect the smallest relevant set of files; do not scan or refactor the whole repository without reason.
- Reuse existing dependencies and tokens. Do not install packages unless the current project cannot meet a necessary requirement.
- Keep complex material CSS in a named component stylesheet or reusable class instead of an unreadable chain of arbitrary utilities.
- Prefer a small set of semantic material classes (`surface-shell`, `surface-inset`, `surface-gloss`, `control-raised`, `media-float`) over duplicated one-off declarations.
- Before finishing, report: files/components changed, interactions implemented, viewport(s) checked, visual differences still known, and any asset assumptions.
- If unable to run the app or capture screenshots, state that limitation explicitly and do not claim visual verification.

## Definition of done

- [ ] The rendered card has the same overall silhouette and hierarchy as the reference.
- [ ] Main positions, proportions, overlaps, and image crops are visually aligned.
- [ ] Glossy surfaces include convincing directional bevels, inner highlights, internal shading, and contact shadows where the reference requires them.
- [ ] Material treatments vary appropriately between shell, dark panel, media tile, glass capsule, and controls.
- [ ] Borders are nuanced, not uniformly white.
- [ ] Labels, typography, and spacing are consistent and readable.
- [ ] Visible controls work and are accessible.
- [ ] Desktop and responsive screenshots have been inspected.
- [ ] No generic redesign, flattening, or unnecessary embellishment was introduced.
