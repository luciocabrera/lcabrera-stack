---
'@lcabrera/ui': minor
---

`RootComponent`, `AppProviders` and `ThemeProvider` take `isThemeFixed`, for an app with one theme. The app stays on `defaultTheme`, the navigation has no theme button, and a theme saved earlier is ignored. `useTheme` returns it too, and its `setTheme` and `toggleTheme` then do nothing. Without it nothing changes.
