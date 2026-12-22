---
'@lcabrera/ui': minor
---

Every colour token now defaults to its built-in value: the light one, and the dark one on a device set to dark. Before, each defaulted to a custom property the package never set, so an app theme made with `stylex.createTheme(colors, {...})` left every token it did not name empty wherever the app applied it. Buttons lost their fill, the modal backdrop was transparent and modal titles were invisible. Such a theme now changes the tokens it names and keeps the built-in palette for the rest.

`design-system/tokens/colors.stylex` also exports `lightTheme`, `darkTheme` and `systemTheme`, so an app can force a mode on part of the page. **If you set custom properties such as `--brand-primary` in your own CSS, move them.** They no longer reach any token, as `--brand-primary-text-active` already stopped doing. Pass the colours in `themeOverrides`, or in a `stylex.createTheme(colors, {...})`, instead.
