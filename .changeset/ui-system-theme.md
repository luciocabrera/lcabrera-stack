---
'@lcabrera/ui': minor
---

`defaultTheme` takes `'system'`, on `RootComponent`, `AppProviders` and `ThemeProvider`. The page then follows the reader's device from the first paint, without JavaScript. The default is still `'light'`.

`useTheme` also returns `preference`, which is `'light'`, `'dark'` or `'system'`, and `setPreference`. An explicit choice wins over the device and is saved. `setPreference('system')` removes the saved choice. `theme` and `isDarkMode` keep giving the mode on screen; under `system` they start as light and follow the device once the page has hydrated.

`themeOverrides` takes a `system` theme next to `light` and `dark`. An app that already passes the other two and turns on `system` has to add it, or the built-in colours show.

With `defaultTheme='system'` the theme button in the navigation goes through light, dark and system. Its new text is `navigation.systemMode`. In every other app the button works as before.

`AppBackground` now sets `color-scheme`, so native controls and scrollbars are dark in the dark theme. Before, they were always light.

An entry sent to the `persist-cookie` action with an empty value now removes that cookie. Before, the action skipped it.
