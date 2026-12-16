# CSS Material Techniques and Visual QA

This file is a compact companion to `SKILL.md`. Use it when implementing layered surfaces or when visual comparison is available.

## Material layer checklist

For each glossy element, decide separately whether it needs:

- Face fill: one or more `linear-gradient()` / `radial-gradient()` layers.
- Rim: translucent border or gradient wrapper.
- Bevel: inset highlight on the light-facing edge, darker inset edge opposite it.
- Specular reflection: soft, shaped highlight over the material face.
- Internal occlusion: subtle shadow near the lower or rear edge.
- Contact shadow: separation from the surface below.
- Backdrop blur: only if transparency through to the background is visible.

Do not apply every layer to every element. A matte panel, glass tile, and raised button should have different material responses.

## A practical multi-shadow pattern

```css
box-shadow:
  inset 0 1px 0 rgb(255 255 255 / 0.28),
  inset 0 -1px 0 rgb(0 0 0 / 0.24),
  inset 0 10px 18px rgb(255 255 255 / 0.035),
  inset 0 -12px 22px rgb(0 0 0 / 0.22),
  0 14px 30px rgb(0 0 0 / 0.22);
```

This is a starting point. Change the strength, spread, color, and direction based on the reference.

## Gradient edge wrapper

```css
.edge-frame {
  padding: 1px;
  border-radius: 26px;
  background: linear-gradient(145deg,
    rgb(255 255 255 / 0.34),
    rgb(255 255 255 / 0.08) 28%,
    rgb(255 255 255 / 0.03) 66%,
    rgb(0 0 0 / 0.32));
}
.edge-frame__face {
  min-height: 100%;
  border-radius: inherit;
  background: #111317;
}
```

## Stable screenshot comparison

- Use a fixed browser engine, viewport, device scale factor, font availability, and animation state.
- Wait for web fonts and media to finish loading before capturing.
- Disable or freeze non-essential animations during the test.
- Capture the target component at the same dimensions as the reference when possible.
- Compare silhouette and layout first; only then inspect pixel-level effects.
- Use screenshot baselines to detect regressions, not to excuse a mismatch by updating the baseline.

Playwright documents `toHaveScreenshot()` for screenshot comparison: https://playwright.dev/docs/test-snapshots

## Reference documentation

- MDN: Backgrounds and borders (including gradients, rounded corners, and shadows): https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Backgrounds_and_borders
- MDN: `box-shadow`, including multiple and inset shadows: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/box-shadow
- Tailwind CSS: Box shadow, custom values, and inset shadows: https://tailwindcss.com/docs/box-shadow
- Tailwind CSS: Arbitrary values for one-off precision: https://tailwindcss.com/docs/styling-with-utility-classes
- Playwright: Visual comparisons: https://playwright.dev/docs/test-snapshots
