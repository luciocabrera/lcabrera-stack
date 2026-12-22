---
governs:
  - ui
---

# ADR-152 — App themes layer inside the built-in theme

**Status:** Accepted

**Amended:** [ADR-165](ADR-165-colour-tokens-default-to-the-built-in-palette.md) gives every `colors` token a real default, so the empty default described below no longer exists.

## Context

`AppBackground` applied the built-in light or dark theme and took nothing from
the app, so an installing app could not change a colour, a font or a radius for
the whole tree. `AppDocument` declared `lang='en'` with no way to say otherwise.

A `stylex.createTheme` result compiles to two classes: the theme's own, and its
token group's. The group class sets every token of the group back to its
declared default. The defaults of `colors` are references to custom properties
the package does not set, so a theme naming one colour, applied as compiled,
leaves every colour it does not name empty.

## Decision

`themeOverrides` carries one entry per mode through `RootComponent`,
`AppProviders` and `ThemeProvider`. `AppBackground` applies the built-in theme on
an outer element and the app's theme on the surface inside it, without the group
class (`toInheritingTheme`). A theme then changes the tokens it names and
inherits the rest from the built-in theme of the same mode.

`AppDocument` takes `lang`, defaulting to `en`. It is a prop on the document and
not part of the app configuration context, because the document renders outside
the providers.

## Consequences

- An app names only the tokens it changes, in either mode or both.
- `AppBackground` renders one more element. It is `display: contents`, so it
  takes no part in layout.
- `toInheritingTheme` relies on the shape of a compiled theme: an object keyed by
  group class whose value lists the class names. A StyleX upgrade that changes
  that shape has to be checked against it; `AppBackground.test.tsx` runs on
  compiled themes and fails when the group class comes back.
- Tokens do not derive from one another across the two elements. An app that
  changes a brand colour also names its hover, active and text tokens.

## Alternatives considered

- **Require a complete theme.** No change to the compiled classes would be
  needed, but every app would copy every token, and each token added later would
  be empty in all of them.
- **Put both themes on one element.** Both rules have the same specificity, so
  which one wins depends on their order in the generated stylesheet, which the
  app does not control.
