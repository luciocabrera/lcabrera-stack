---
'@lcabrera/ui': minor
---

`RootComponent`, `AppProviders` and `ThemeProvider` take `onThemeChange`, a function that saves the theme a reader picks. With it, choosing a theme with the navigation's theme button or with `setPreference` from `useTheme` applies the theme on the page and calls `onThemeChange` with the preference (`light`, `dark` or `system`). Nothing is posted to the persist-cookie action, so an app can keep the theme in its own `HttpOnly` cookie or in a user profile, and does not need that action for the theme. Without `onThemeChange`, the choice is saved in the theme cookie through the persist-cookie action, as before. A fixed theme (`isThemeFixed`) never calls it.
