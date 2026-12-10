# Design tokens

These files are the design-token source for the portfolio application:

- `Light.tokens.json` and `Dark.tokens.json` hold the existing semantic color exports for each theme.
- `Foundations.tokens.json` holds shared typography, gradients, spacing, layout, shape, elevation, motion, component, and accessibility tokens.
- The app's future `/design-system` route will display these values. Its layout and visual design are intentionally waiting for the owner's direction.

The inherited `brand.dark`, `brand.Logo-Main-color`, and `brand.Logo-Secondary-color` entries are retained in the color exports for source history, but the preview marks them as pending. They are not approved portfolio brand tokens and must not be migrated as such. The status ramps (including blue/amber status colors) remain separate semantic roles.

## Migration convention

Flatten token paths into lowercase kebab-case CSS custom properties. Shared foundations use their category path, for example `spacing.fluid.gutter-md` becomes `--spacing-fluid-gutter-md`. Theme color paths are prefixed with `color`, for example `surface-BG.base` becomes `--color-surface-bg-base`. Emit Light values on `:root` and Dark values on `[data-theme="dark"]`; both modes must expose the same color property names.

Values in `Foundations.tokens.json` are proposals, not approved brand decisions. Keep that status in sync with `project-context/context.md` until the user approves them. Preserve the current Light and Dark color exports unless a color change is explicitly requested.

The current design direction is in `../project-context/sections/design-system/Design-System.md`. Resolve any conflict in old project-specific quick references in favor of this portfolio brief and the JSON inventory. Do not build `/design-system` until the owner provides its visual direction.
