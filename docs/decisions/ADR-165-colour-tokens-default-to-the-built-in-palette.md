---
governs:
  - ui
---

# ADR-165 — Colour tokens default to the built-in palette

**Status:** Accepted

**Date:** 2026-12-22

**Issue:** [#1804](https://github.com/luciocabrera/lcabrera-stack/issues/1804)

## Context

Every token in `colors` defaulted to a `var(--…)` reference to a custom property
the package never set. A compiled `stylex.createTheme` result carries its token
group's class, and that class sets every token of the group back to its
default. So a theme that left a token out made that token empty everywhere the
theme applied, unless it came through `themeOverrides`, where
`toInheritingTheme` strips the group class (ADR-152).

An app that applied its own theme on a wrapper got buttons with no fill, a
transparent modal backdrop and invisible modal titles, since `Title` paints its
text with the `textGradient` token.

## Decision

`colors` defaults each token to its built-in value: the light one, and the dark
one under `prefers-color-scheme: dark`. A theme that names some tokens changes
those, and the group class resets the rest to the built-in palette, not to
nothing.

The table of dark and light values moves from `themes/builtIn.stylex.ts` into
`tokens/colors.stylex.ts`, with `lightTheme`, `darkTheme` and `systemTheme`.
StyleX evaluates values within one file only (ADR-154), so the defaults and the
three themes can share one table only if they share its file. `colors.stylex.ts`
keeps its path, because the path is the identity of the custom properties a
consumer's `createTheme` targets.

## Consequences

- A partial app theme works wherever it is applied, with or without
  `themeOverrides`.
- `systemTheme` declares the same values as the defaults. `AppBackground` still
  applies it, so a `system` subtree inside an explicit light or dark one goes
  back to following the device.
- The built-in themes are now exported from the public
  `design-system/tokens/colors.stylex` path, so an app can force a mode on a
  subtree.
- A page that sets the old custom properties, such as `--brand-primary`, in its
  own CSS no longer changes any token. An earlier release already told apps to
  move `--brand-primary-text-active` into `themeOverrides`; that now applies to
  every token. A colour is set through `themeOverrides` or a `createTheme` on
  `colors`.

## Alternatives considered

- **Require a complete theme in the type.** It catches the omission at build
  time in the app, but every app still copies every token, and a token added
  later breaks every app's build. ADR-152 rejected it for the same reason.
- **Keep the references and add a fallback inside each one.** A `var()` fallback
  carries one value, so the dark palette would need a second copy of every
  reference under the media query.
