---
'@lcabrera/ui': minor
---

`RootComponent`, `AppProviders` and `ThemeProvider` take `themeOverrides`: a `stylex.createTheme` result, or a list of them, for the light mode, the dark mode or both. A theme may name only the tokens it changes; the others keep the value of the built-in theme for that mode. Without the prop nothing changes in how the app looks.

`AppDocument` takes `lang`, the document language, which was always `en`. It still defaults to `en`.

`AppBackground` now renders one more wrapping element, with `display: contents`, that carries the built-in theme.

Text inputs and filter controls now use the `fontFamily` token. They kept the browser's own form font before.
