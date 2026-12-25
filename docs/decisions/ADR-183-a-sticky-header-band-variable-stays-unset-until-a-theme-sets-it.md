---
governs:
  - ui
---

# ADR-183 — A sticky header band variable stays unset until a theme sets it

**Status:** Accepted

**Date:** 2026-12-25

**Issue:** [#2051](https://github.com/luciocabrera/lcabrera-stack/issues/2051)

**Relates to:** [ADR-173](ADR-173-a-sticky-header-for-a-document-scrolled-page-is-a-style-recipe.md)

## Context

The sticky header recipe fixed the band's row heights, its compact background
and shadow, and the title's sizes in constants its keyframes and styles read.
An application with other sizes or colours could not use `band`, `row` or
`title`, and wrote its own keyframes instead. It also had to copy the recipe's
`@supports` condition and its Reduce Motion condition so that its keyframes
switched on and off with the recipe's, because neither was exported.

Three facts about StyleX narrowed the design:

- A `defineVars` default with a `var()` in it is resolved on the element that
  declares it, which is `:root`, and an element below inherits the resolved
  value. The colour themes the package applies sit on an element inside the
  page, not on `<html>`, and so can an application's typography or spacing
  theme.
- A `defineVars` value cannot name a variable of its own group, because the
  group does not exist until the call returns. The root padding is computed from
  the full row height.
- Another module's `stylex.create` can key a style on a `defineConsts` constant,
  but not on a plain exported string: StyleX cannot evaluate the import, and the
  build fails with `Invalid pseudo or at-rule`.

## Decision

`stickyHeader.stylex.ts` exports two more groups.

`stickyHeaderBandVars` holds `rowHeight`, `compactRowHeight`, `titleFontSize`,
`compactTitleFontSize`, `background`, `compactBackground` and `compactShadow`. Every default
is `initial`, which leaves the variable unset. Each style and keyframe that reads
one writes it as `var(--variable, <the recipe's own value>)`, so without a theme
the fallback applies, and it is resolved where it is drawn. That is the value
the recipe drew before. The title's phone size stays in the style, as the
fallback of its phone rule. `rootPadding` and `rootPaddingWithSecondaryRow`
count `rowHeight` the same way, so an overridden row height moves the root
padding and the band's scroll margin with it.

`stickyHeaderBandVars` is a group of its own, apart from `stickyHeaderVars`,
because the root padding in `stickyHeaderVars` has to name `rowHeight`.

`stickyHeaderConditions` is a `defineConsts` group with `scrollDriven` and
`motionAllowed`. Each condition is written once, as the value in that group,
and every rule of the recipe that runs under one is keyed on the exported
constant, nested keys included.

The fallback is built as a template literal around the variable's name. The two
StyleX-native forms both fail here. `stylex.firstThatWorks` held in a module
constant stays in the compiled module and throws at runtime. Written inline in
`stylex.create`, the `@stylexjs/valid-styles` rule reports it for
`backgroundColor` and `boxShadow`.

## Consequences

- A theme on `stickyHeaderBandVars` goes on `<html>`, next to `root`. The root
  padding is resolved there, so a theme on the band itself changes the band and
  leaves the padding at the default row height.
- A theme value is resolved where the theme applies. A value that names a colour
  token, set on `<html>`, takes that token's value on `<html>`, not the value of
  a colour theme applied further in. The recipe's own fallbacks have no such
  limit.
- Reading a `stickyHeaderBandVars` variable in an application's own style gives
  nothing unless a theme sets it. The variables are settings, not a way to read
  the recipe's sizes.
- `titleFontSize` replaces the phone size too. A theme that wants a smaller
  title on a phone states it at that width.
- The recipe and an application key on the same constants, so a change to a
  condition reaches both. Inside the module StyleX writes the condition's text
  into the compiled rule, so the recipe's CSS is the same as with a literal key.
  The test reads the module source and fails if a condition is written a second
  time, or if a rule is keyed on anything but `PHONE` and the two constants.
- `background` is read only by the opening frame of the band's animation, so it
  shows at the top of the page where scroll-driven animation is supported.
  Where it is not, the band has its compact colours throughout.

## Alternatives considered

- **Defaults that hold the recipe's values.** Rejected on evidence: built with
  the StyleX plugin and measured in headless Chromium, with the dark theme on a
  `<div>` inside a light page, the compact band took the light background,
  because `:root` resolved the colour before the theme applied. With unset
  defaults it took the dark one, as before the change. The measurements are in
  the pull request.
- **The new entries in `stickyHeaderVars`.** The root padding there could not
  name the row height, so overriding the row height would leave the anchor
  padding short.
- **The conditions as plain exported strings.** An application could not key
  its own `stylex.create` on them.

## References

- [#2051](https://github.com/luciocabrera/lcabrera-stack/issues/2051), the issue.
- [ADR-173](ADR-173-a-sticky-header-for-a-document-scrolled-page-is-a-style-recipe.md),
  the recipe.
- [ADR-152](ADR-152-app-themes-layer-inside-the-built-in-theme.md), where the
  package applies its themes.
