---
'@lcabrera/ui': minor
---

An app can offer any number of named themes. `RootComponent`, `AppProviders`, `AppDocument` and `getRootLoaderData` take one `themes` object: `defaultKey`, `options` with a `key`, a `label`, a `colorScheme` and `styles`, and an optional `system` that follows the device. The reader's theme is in the server's HTML, on `<html>` and on the app surface, and a token a theme leaves out keeps the built-in value of its `colorScheme`.

The navigation footer shows a picker in place of the light and dark button. `ThemePicker` is exported for any other place, with an icon-only form, and `useTheme` returns `namedThemes` with the chosen key, the options and `chooseTheme`. A pick changes the page at once and does not run its loaders again.

`themes` replaces `defaultTheme`, `isThemeFixed`, `onThemeChange` and `themeOverrides`, which are ignored when it is set. An app that does not pass it behaves as before.

`Select` takes an optional `icon`, drawn in a 44px square in place of the chosen option. `Translations` has one new text, `navigation.theme`.
