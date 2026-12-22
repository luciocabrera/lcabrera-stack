---
governs:
  - ui
---

# ADR-154 — The system theme is decided in CSS

**Status:** Accepted

**Amended:** [ADR-165](ADR-165-colour-tokens-default-to-the-built-in-palette.md) moves the table and the three themes into `tokens/colors.stylex.ts`, where the same table also supplies the token defaults.

## Context

`defaultTheme='system'` shows the theme of the reader's device. A server cannot
know the device's colour scheme, so anything the server renders from a resolved
mode is wrong for half the readers until JavaScript corrects it.

## Decision

Nothing the package renders depends on the resolved mode while the preference is
`system`. It renders from the preference, which the server does know:

- `systemTheme` is a third built-in theme. Each token holds the light value and,
  under `prefers-color-scheme: dark`, the dark one.
- `AppBackground` sets `color-scheme` beside the theme: `light`, `dark`, or
  `light dark` for `system`.
- A table palette colour becomes `light-dark(light, dark)`. With an explicit
  theme it stays the plain colour of that mode.
- The navigation's theme button names the next choice in the fixed order system,
  light, dark. It does not name the opposite of what is on screen.

`isDarkMode` and `theme` still exist for an app's own code. Under `system` they
are light on the server and in the first client render, and follow the device
after that.

The three built-in themes live in one module, `themes/builtIn.stylex.ts`, and
are computed from one table that holds the dark and the light value of each
token. StyleX evaluates values at build time and only within one file, so the
table has to sit beside the three `createTheme` calls. A token is written once,
with both values next to each other.

## Consequences

- The first paint is right without JavaScript, and nothing changes colour when
  the page hydrates.
- Native controls and scrollbars inside `AppBackground` now follow the theme, in
  an explicit dark theme too.
- `tone()` can hand a cell renderer a `light-dark()` colour. It is valid wherever
  CSS takes a colour, and not in code that parses one.
- On a light device the step from `system` to `light` changes the button and not
  the page.
- The light and dark themes no longer have a module each. Those modules declared
  no variables and the package never exported them, so no installed theme depends
  on their path.

## Alternatives considered

- **A script that reads the device before the first paint.** It needs JavaScript
  and a nonce under a content security policy, and the markup would still differ
  from the server's.
- **Both modes as two themes, with the choice made in a media query.** A compiled
  theme is a class, and a class cannot be applied from a media query.
- **`light-dark()` for every token.** It takes colours only, and the tokens also
  hold gradients, filters and opacities.
