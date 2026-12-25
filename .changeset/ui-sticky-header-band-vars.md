---
'@lcabrera/ui': minor
---

The sticky header recipe takes the band's sizes and colours from a theme. `stickyHeaderBandVars` holds `rowHeight`, `compactRowHeight`, `titleFontSize`, `compactTitleFontSize`, `background`, `compactBackground` and `compactShadow`. A `stylex.createTheme` on it, applied to `<html>` next to `root`, changes `band`, `row` and `title`, their compact keyframes included, and a value can differ by width. `rootPadding` and `rootPaddingWithSecondaryRow` follow an overridden `rowHeight`. Every variable is unset until a theme sets it, and each hook then falls back to its own value where it is drawn, so without a theme the recipe renders as before. `stickyHeaderConditions` exports the recipe's `@supports` condition for scroll-driven animations and its `prefers-reduced-motion: no-preference` condition as StyleX constants, which an application's own `stylex.create` can key on.

`AppDocument`'s `customStylex` takes a `stylex.createTheme` result next to its styles, so a theme on `stickyHeaderBandVars` goes on `<html>` beside `root` without a cast.
