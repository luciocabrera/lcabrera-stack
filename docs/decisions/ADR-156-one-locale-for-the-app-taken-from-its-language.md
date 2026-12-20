---
governs:
  - ui
  - utils
---

# ADR-156 — One locale for the app, taken from its language

**Status:** Accepted

Corrects one consequence of [ADR-153](./ADR-153-an-app-supplies-the-texts-and-the-package-ships-english.md):
dates and numbers now follow the app, and a column's own locale is the exception.

## Context

An app could translate every text and still show English dates, numbers and
currency symbols, because each column had to name its own locale. Form fields and
charts had no setting at all.

Some places named no locale and took the runtime's. The server and the browser are
two runtimes with two locales, so those places could render one text on the server
and another in the browser, and a client-side sort could order the same rows
differently for two readers.

`Intl` makes both faults easy to miss. A malformed tag throws, but a well-formed tag
it has no data for falls back to the runtime's locale without a word.

## Decision

The app has one locale, and every component reads it with `useLocale`. The first of
these that names a supported locale wins:

1. `locale` in a column's `format`
2. `locale` in the table's `metaState`
3. the `locale` prop of `RootComponent`, `AppProviders` or `TranslationsProvider`
4. the app's language, from the root loader
5. `en-US`

- The locale lives in `LanguageContext`, beside the language it defaults to. There is
  no new provider, and `TranslationsProvider` sets it for part of a tree, as it does
  with the texts.
- Language `en` with no `locale` means nothing is configured. `getRootLoaderData`
  answers `en` for an app that never named a language, so the two cannot be told
  apart, and such an app keeps `en-US` and the ISO dates in its charts.
- No rendered text takes the runtime's locale. `@lcabrera/utils` resolves a malformed
  or unsupported tag to the next one in the list, ending at `en-US`.
- `Intl` objects come from `getNumberFormatter`, `getDateTimeFormatter` and
  `getCollator`, which keep one per locale and set of options.
- A column made from a date carries the date as `axisDate`, and its header is written
  when it is read, the way ADR-153 treats a derived measure.

## Consequences

- An app with a language other than `en` gets its dates, numbers, currency symbols,
  charts and client-side text sort in that language without changing anything. Its
  output changes when it upgrades.
- An app in British English sets `locale` to `en-GB`. Language `en` alone stays American.
- Order follows the language. Swedish puts å, ä and ö after z, and German puts ä with a.
- A date formatted without a `timeZone` is still written in the runtime's zone, so the
  server and the browser can write different days. A locale does not decide that.
- A value the server formats, such as a group's period label, is not rewritten.
- The browser's native date and number inputs follow the browser, not the app.
- The server and the browser need the same locale data for the text to match, and
  small-ICU builds of Node do not have it.

## Alternatives considered

- **Take the locale from the browser.** The server does not know it, so the first
  paint and the hydrated page would differ.
- **Add a locale provider.** Two providers could name a language and a locale that do
  not belong together, and an app would have to mount both.
- **Make `locale` a required setting.** Every app that has a language would repeat it.
- **Treat language `en` like any other.** Charts in an app that never chose a language
  would change from ISO dates to American ones.
- **Create the `Intl` objects in a hook per component.** A hook cannot be shared
  between cells, so each cell would still build its own.
