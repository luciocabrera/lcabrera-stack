---
governs:
  - ui
---

# ADR-196 — Named themes share one pick, and put the built-in values under it on `<html>`

**Status:** Accepted

**Date:** 2026-12-26

**Issue:** [#2114](https://github.com/luciocabrera/lcabrera-stack/issues/2114)

**Amends:** [ADR-010](ADR-010-cookie-persistence-server-action.md) (what the theme cookie may hold)

## Context

An app could offer one light and one dark theme, and `system` to choose between
them. An app with several of either had to keep the choice, its cookie and its
picker itself, and could not put the theme on `<html>` in time for the first paint.

`themes` is one object with every option, and `RootComponent`, `AppProviders`,
`AppDocument` and `getRootLoaderData` take it. Three things did not follow from what
the package already had:

- **`<html>` renders outside the providers.** `AppDocument` knows what the root loader
  returned. It does not know what the reader picked a moment ago.
- **`<html>` has no element above it.** `AppBackground` puts the built-in theme on an
  outer element and the app's theme on an inner one, so a token the app leaves out is
  inherited (ADR-152). On one element, two themes of the same token group replace each
  other. The token defaults follow the device (ADR-165), so on a light device a dark
  theme that leaves out its text colour would get the light one.
- **The cookie action knows no themes.** It is a route module the app re-exports, and
  it refuses a theme value other than `light` or `dark`.

## Decision

**The pick is held in one module-level store, `pickedThemeStore`.** `AppDocument` and
the provider read it with `useSyncExternalStore`, and each resolves the theme the same
way: the pick, else the saved key, else `defaultKey`. A key `themes` does not register
is passed over. Both read one value in one render, so `<html>` and the app surface
change in the same commit. The server snapshot is always empty and only a pick writes
the store, so a server never holds one reader's theme for the next.

**The key is saved with a plain `keepalive` request**, as `saveLanguagePreference`
does. The router does not see it, so no loader runs again, whatever `shouldRevalidate`
a route has. A reload sends the new cookie. One save is under way at a time. A theme
picked meanwhile waits for the answer, only the newest one is kept, and a failed save
lets it go next. When the reader leaves the page, the waiting one is sent at once.

**On `<html>` the built-in values are single declarations, `documentColors`.** They
are computed in `colors.stylex.ts` from the table that gives the token defaults and the
built-in themes, so a value is still written once. They come from `stylex.create`, so
each is one class with the weight of one class. A theme from `stylex.createTheme`
matches `.theme:root` as well, which outranks them, and the token defaults come before
them in the sheet. The theme keeps the tokens it names, and the rest get the built-in
value of its `colorScheme`. Only the tokens whose light and dark values differ are listed. `system` needs none of them, because the defaults
already follow the device.

**A saved entry says when its value is the key of a named theme**, with
`isNamedTheme`. The action then takes any value for the theme cookie, within the length
limit, and `getRootLoaderData` checks it against `themes` when it reads it. The
language works that way already. Without the mark the action refuses what it refused
before.

**`AppDocument` gives the page the theme context too.** `ThemePicker` and `useTheme`
then work in a header that no `AppProviders` wraps. `getRootLoaderData` returns the
`appId` with the theme, so that picker saves under the cookie the loader reads. With
`themes`, `AppDocument` takes only root data that has an `appId` field, so passing it
the data of a loader that was not given `themes` is a type error.

**`themes` replaces `defaultTheme`, `isThemeFixed`, `onThemeChange` and
`themeOverrides`**, and wins when an app passes both. `<html>` cannot see
`isThemeFixed`, so honouring it on the surface alone could show two themes at once.

## Consequences

- `<html>` carries one class for each of those tokens when a light or dark theme is
  chosen. That is a few hundred bytes of markup on every page of an app with `themes`,
  and none in any other app. The declarations join the stylesheet of every app that
  uses the colour tokens, because StyleX writes a module's rules whether or not the app
  uses them.
- The rule depends on the selectors StyleX writes for `createTheme`.
  `documentColors.test.ts` fails if a theme rule stops matching `:root`.
- A theme applied to a wrapper in the page resets the tokens it leaves out to the
  defaults, which follow the device and not the chosen theme.
- A pick sent while the reader leaves the page can still lose to the save before it, if
  that one is answered later.
- The store lasts as long as the page, so a theme picked in another tab appears on the
  next reload.
- The action cannot tell a bad key when it saves one. The loader ignores it.

## Alternatives considered

- **Save through a fetcher and read the pending submission.** `<html>` could follow it
  while it is being saved. Afterwards the fetcher is gone, and the theme would go back
  to the loader's old value unless the loaders ran again, which is what a theme change
  must not do.
- **Abort the save under way when the reader picks again.** Chromium finishes a
  `keepalive` request after an abort, so the earlier theme could still be saved last.
  Without `keepalive`, a save can be lost when the reader leaves the page.
- **A module of its own for `documentColors`.** StyleX evaluates values within one file,
  so the module would hold a second copy of the values.
- **Keep the pick in `AppDocument` and pass it down.** It is lost if the
  document remounts, and an app whose document takes no `themes` would have no pick at
  all.
- **Point the token defaults at a second token group.** The built-in mode would then be
  a theme of that other group, and nothing would be written twice. Every token in every
  app would become a reference to a reference, and ADR-165 made the defaults literal
  values on purpose.
- **Put the built-in theme and the app's theme both on `<html>`.** Their rules have the
  same weight, so the winner depends on the order of the stylesheet, which the app does
  not control. ADR-152 rejected this for the surface.
- **The built-in theme on `<html>` and the app's theme on `<body>`.** The app's own
  styles on `<html>`, such as its background, would not see the theme.
- **An action built from `themes`.** It could refuse an unknown key when it is saved.
  Every app would have to replace its cookie route, and one that did not would lose
  each pick without a message. The loader has to check the key anyway, because an app
  can drop a theme that a reader saved.
