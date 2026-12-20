---
governs:
  - ui
---

# ADR-153 — An app supplies the texts, and the package ships English

**Status:** Accepted

## Context

The components wrote their own English, as literals in components, in constants and in pure utilities.
An app in another language had no way to replace them. `lang` on `AppDocument`
(ADR-152) only sets the document attribute.

Many of those texts hold a name or a number ("Remove Total filter"), and their
word order differs per language. Some are made outside React, and a derived
measure column's label ("Average") is stored with the table's columns.

## Decision

`DEFAULT_TRANSLATIONS` holds every text in English, in flat sections. An app passes
`translations`, a partial object of the same shape, through `RootComponent`,
`AppProviders` or `TranslationsProvider`. `resolveTranslations` lays it over the English,
text by text. `useTranslations` reads the result and answers English when there is no
provider, so a component works on its own as before.

- A provider inside another adds to it, so one part of a tree can change a text
  and keep the language around it.
- `getRootLoaderData` answers the reader's `language`: the saved one when the app
  offers it, else the app's default. `useLanguage` saves another in a cookie and
  has every loader run again, also a route that skips the other cookie writes. The
  language is never client state, so the document, the texts and the loaders'
  data cannot disagree.
- A text with a value in it is a function of that value.
- A pure utility takes the texts it needs as a required argument. A caller that
  forgets them does not compile.
- A derived measure carries its function as `measure`. Its stored label stays
  English, and `useGetNormalizedColumn` writes the reader's when it is read.
- The public `TABLE_*_LABELS` records take their values from `DEFAULT_TRANSLATIONS`.

## Consequences

- The type of `translations` comes from `DEFAULT_TRANSLATIONS`, so a misspelled key is a type
  error, and a text added later shows in English until the app translates it.
- `translations` holds functions, so it cannot cross a loader. An app sends the language
  and picks the object where it renders.
- A column label read straight from the store, without `useGetNormalizedColumn` or
  `withLocalizedLabel`, is English.
- `OperatorSelect` finds an operator by its text, so the texts within one operator
  list have to differ.
- `RootErrorBoundary` renders in place of the root component, outside the provider.
  It reads `useTranslations` like any other component, and the app wraps it in
  `TranslationsProvider`. It has no prop of its own for the texts.
- `translations` covers texts only. A column sets the locale of its own dates and numbers.
- The Settings route's `meta` runs outside React and stays English; an app exports
  its own.

## Alternatives considered

- **Depend on an i18n library.** Every app would install it and follow its way of
  loading files. An app that uses one can pass functions that call it.
- **Ship translations in the package.** Every language would be the package's to
  write and correct, and an app would still need a way to change the wording.
- **Message strings with placeholders.** They could cross a loader, but need a
  parser at run time, and a wrong placeholder name would not fail the build.
- **Localise the stored columns.** The store would have to be rebuilt when the
  language changes, and derived column state would depend on it.
