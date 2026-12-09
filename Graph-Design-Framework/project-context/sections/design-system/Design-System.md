# Video Editor Portfolio — Design System

## Visual direction
An editorial screening room: cinematic near-black for the dark theme, cool blue-white for the light theme, Gondens for display, Poppins for reading, and a controlled cobalt/amber palette. The film references are a starting point for the interface palette, not a grade to impose on portfolio footage. Let each project keep its own color treatment.

## Brand color pair

| Role | Light theme | Dark theme | Use |
|---|---|---|---|
| Cobalt blue | `#315FCB` | `#91AEFF` | Links, focus, selected states, primary controls |
| Amber yellow | `#D9A928` | `#F2CC5C` | Small markers, highlights, playback progress, warm type accents |
| Cool canvas | `#F5F8FD` | `#090C12` | Main page surface |
| Raised surface | `#EFF4FC` | `#11141B` | Cards and panels |
| Main text | `#1B2940` | `#F3E9CC` | Primary reading text |

Yellow is not the default text color on a pale canvas; use the cobalt or deep amber semantic text tokens for contrast. Keep status colors (blue, amber, green, purple, red) independent from the brand pair.

## Film color reference

Tarantino’s films use scene-specific color shifts rather than a single fixed grade. *Kill Bill* is the clearest reference for saturated yellow, blue and red relationships; the House of Blue Leaves sequence shifts into monochrome and blue. *Once Upon a Time in Hollywood* leans warmer and golden. The UI translates that contrast into cobalt + amber; do not recolor portfolio footage to force this palette.

## Typography tokens

**Display:** Gondens Regular 400. Start with neutral tracking (0em; at most +0.01em after optical review). It is condensed, so avoid automatic positive tracking on every heading. Give display lines their own block and gap; start line height at 1.25–1.35 for large display and 1.4–1.5 for smaller headings.

**Reading/UI:** Poppins 400/500/600. Body L 18px/1.75, Body M 16px/1.75, Body S 14px/1.7, Label 12px/1.55 with +0.08em, Caption 12px/1.65 with +0.01em. Keep paragraphs at 55–68 characters per line.

## Gradient language

Gradients pair amber/yellow with cobalt/deep blue, with a restrained third filmic accent such as orange, vermilion or cyan. Vary direction and stop placement to create distinct options. Preserve the yellow-to-deep-blue capsule as the reference treatment. Use gradients for media masks, image reveals and small brand moments; avoid broad gradient fills behind long reading copy.

## Theme and token maintenance

Keep the broad existing token inventory and status ramps. Light and Dark remain semantically mapped, with blue-tinted neutrals in Light and near-black/cool-slate surfaces in Dark. The JSON exports are the token source; update the HTML preview when token values change. Recheck text contrast for every semantic foreground/background pairing before implementing the system in the app.
