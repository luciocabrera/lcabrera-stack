# `@lcabrera/utils`

Shared, framework-agnostic **pure** utilities for the monorepo — the lowest
layer, importable by any consumer (`@lcabrera/ui`, `@lcabrera/server`, apps). No
React/DOM/StyleX, no `fetch`/`node:*`/`pg`/db, no side effects.

## Install

```bash
npm install @lcabrera/utils
```

No dependencies and no peer dependencies.

Inside this monorepo, depend on it with `"@lcabrera/utils": "workspace:*"` and
run `vp install` from the root.

## Current exports

Sources live under `src/`, grouped by domain, with an explicit per-file subpath
export for each helper:

| Domain       | Helper                                                                                  | Import                                                         |
| ------------ | --------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| `arrays`     | `mergeArrays`                                                                           | `@lcabrera/utils/arrays/merge-arrays.util`                     |
| `chart`      | `bandPath`                                                                              | `@lcabrera/utils/chart/band-path.util`                         |
| `chart`      | `decimate`                                                                              | `@lcabrera/utils/chart/decimate.util`                          |
| `chart`      | `formatPathPoint`                                                                       | `@lcabrera/utils/chart/format-path-point.util`                 |
| `chart`      | `isFiniteChartValue`                                                                    | `@lcabrera/utils/chart/is-finite-chart-value.util`             |
| `chart`      | `linePath`                                                                              | `@lcabrera/utils/chart/line-path.util`                         |
| `chart`      | `niceTicks`                                                                             | `@lcabrera/utils/chart/nice-ticks.util`                        |
| `chart`      | `scaleLinear`                                                                           | `@lcabrera/utils/chart/scale-linear.util`                      |
| `chart`      | `scaleTime`                                                                             | `@lcabrera/utils/chart/scale-time.util`                        |
| `chart`      | `ChartBandPoint`, `ChartDomain`, `ChartPoint`, `ChartRange`, `ChartScale`, `ChartValue` | `@lcabrera/utils/chart/chart.types`                            |
| `comparison` | `areArraysEqual`                                                                        | `@lcabrera/utils/comparison/are-arrays-equal.util`             |
| `comparison` | `areEqualByJson`                                                                        | `@lcabrera/utils/comparison/are-equal-by-json.util`            |
| `comparison` | `isShallowEqual`                                                                        | `@lcabrera/utils/comparison/is-shallow-equal.util`             |
| `csv`        | `toCsv`                                                                                 | `@lcabrera/utils/csv/to-csv.util`                              |
| `csv`        | `CsvColumn`, `CsvValue`                                                                 | `@lcabrera/utils/csv/csv.types`                                |
| `errors`     | `getErrorMessage`                                                                       | `@lcabrera/utils/errors/get-error-message.util`                |
| `errors`     | `toError`                                                                               | `@lcabrera/utils/errors/to-error.util`                         |
| `flags`      | `resolveFeatureFlag`                                                                    | `@lcabrera/utils/flags/resolve-feature-flag.util`              |
| `formatters` | `formatCurrency`                                                                        | `@lcabrera/utils/formatters/format-currency.util`              |
| `formatters` | `formatDate`                                                                            | `@lcabrera/utils/formatters/format-date.util`                  |
| `formatters` | `formatNumber`                                                                          | `@lcabrera/utils/formatters/format-number.util`                |
| `formatters` | `parseDate`                                                                             | `@lcabrera/utils/formatters/parse-date.util`                   |
| `formatters` | `toSameDateText`                                                                        | `@lcabrera/utils/formatters/to-same-date-text.util`            |
| `formatters` | `getDateTimeFormatOptions`                                                              | `@lcabrera/utils/formatters/get-date-time-format-options.util` |
| `formatters` | `getDefaultLocale`                                                                      | `@lcabrera/utils/formatters/get-default-locale.util`           |
| `formatters` | `getNumberFormatter`                                                                    | `@lcabrera/utils/formatters/get-number-formatter.util`         |
| `formatters` | `getDateTimeFormatter`                                                                  | `@lcabrera/utils/formatters/get-date-time-formatter.util`      |
| `formatters` | `getCollator`                                                                           | `@lcabrera/utils/formatters/get-collator.util`                 |
| `formatters` | `isDayWithoutTime`                                                                      | `@lcabrera/utils/formatters/is-day-without-time.util`          |
| `formatters` | `isSupportedLocale`                                                                     | `@lcabrera/utils/formatters/is-supported-locale.util`          |
| `formatters` | `resolveLocale`                                                                         | `@lcabrera/utils/formatters/resolve-locale.util`               |
| `formatters` | `DEFAULT_CURRENCY`, `DEFAULT_DATE_PRESET`, `DEFAULT_LOCALE`                             | `@lcabrera/utils/formatters/formatters.constants`              |
| `formatters` | `CurrencyFormatOptions`, `DateFormatOptions`, `DateFormatPreset`, `NumberFormatOptions` | `@lcabrera/utils/formatters/formatters.types`                  |
| `forms`      | `isCheckboxChecked`                                                                     | `@lcabrera/utils/forms/is-checkbox-checked.util`               |
| `forms`      | `readFormString`                                                                        | `@lcabrera/utils/forms/read-form-string.util`                  |
| `guards`     | `isObject`                                                                              | `@lcabrera/utils/guards/is-object.util`                        |
| `guards`     | `isFiniteNumber`                                                                        | `@lcabrera/utils/guards/is-finite-number.util`                 |
| `guards`     | `isNonEmptyArray`                                                                       | `@lcabrera/utils/guards/is-non-empty-array.util`               |
| `guards`     | `isStringList`                                                                          | `@lcabrera/utils/guards/is-string-list.util`                   |
| `json`       | `safeJsonParse`                                                                         | `@lcabrera/utils/json/safe-json-parse.util`                    |
| `language`   | `assertLanguageTags`                                                                    | `@lcabrera/utils/language/assert-language-tags.util`           |
| `language`   | `definePagePaths`                                                                       | `@lcabrera/utils/language/define-page-paths.util`              |
| `language`   | `getLanguageFromPathname`                                                               | `@lcabrera/utils/language/get-language-from-pathname.util`     |
| `language`   | `getPreferredLanguage`                                                                  | `@lcabrera/utils/language/get-preferred-language.util`         |
| `language`   | `translatePathname`                                                                     | `@lcabrera/utils/language/translate-pathname.util`             |
| `language`   | `PagePaths`, `PagePathTable`                                                            | `@lcabrera/utils/language/language.types`                      |
| `numbers`    | `parsePositiveInteger`                                                                  | `@lcabrera/utils/numbers/parse-positive-integer.util`          |
| `numbers`    | `roundToCents`                                                                          | `@lcabrera/utils/numbers/round-to-cents.util`                  |
| `objects`    | `dropNullishValues`                                                                     | `@lcabrera/utils/objects/drop-nullish-values.util`             |
| `objects`    | `mergeObjects`                                                                          | `@lcabrera/utils/objects/merge-objects.util`                   |
| `strings`    | `emptyToUndefined`                                                                      | `@lcabrera/utils/strings/empty-to-undefined.util`              |
| `strings`    | `stripAccents`                                                                          | `@lcabrera/utils/strings/strip-accents.util`                   |
| `strings`    | `toSlug`                                                                                | `@lcabrera/utils/strings/to-slug.util`                         |
| `strings`    | `toUniqueSlug`                                                                          | `@lcabrera/utils/strings/to-unique-slug.util`                  |

```ts
import { getErrorMessage } from '@lcabrera/utils/errors/get-error-message.util';
import { isShallowEqual } from '@lcabrera/utils/comparison/is-shallow-equal.util';
```

`@lcabrera/utils` is side-effect free (`"sideEffects": false`) to keep tree-shaking
effective; each helper is a standalone subpath so consumers pull in exactly one.

The `chart` helpers are the geometry of a chart and draw nothing themselves: a
scale maps a value onto a pixel range (`scaleLinear`, or `scaleTime` for `Date`
values, either one optionally clamped), `niceTicks` picks axis ticks at one, two,
five or ten times a power of ten, `linePath` and `bandPath` return SVG path data
that breaks at a point whose `x` or `y` is missing, `null`, not finite or an
invalid `Date`, and `decimate` thins a long
series with largest-triangle-three-buckets in linear time. The helpers read no
DOM, so a chart drawn with them renders the same markup on the server and the
client.

A point with a gap on both sides stays visible. `linePath` draws it as a
zero-length segment (`M3,4L3,4`), which a stroke with a round line cap renders
as a dot, and `bandPath` draws it as a stroke from its upper bound to its lower
one. Draw markers yourself only if you want them on every point.

`decimate` takes the same points `linePath` does and returns the same type, so
its output feeds `linePath` directly. A point whose `x` or `y` is missing,
`null`, not finite or an invalid `Date` is a gap: it passes through unchanged and does not count
against `threshold`, so the drawn line still breaks there. Only the finite
points are thinned.

```ts
import { linePath } from '@lcabrera/utils/chart/line-path.util';
import { scaleLinear } from '@lcabrera/utils/chart/scale-linear.util';

const x = scaleLinear({ domain: [0, 2], range: [0, 80] });
const y = scaleLinear({ domain: [1, 5], range: [20, 0] });

linePath({
  points: [
    { x: 0, y: 1 },
    { x: 1, y: 5 },
    { x: 2, y: 2 },
  ],
  x,
  y,
}); // 'M0,20L40,0L80,15'
```

The package is published as compiled ESM (`.mjs` + `.d.mts`) with source maps, mirroring
the source tree one file per module.

## A CSV file for a spreadsheet

`toCsv` turns columns and rows into CSV text. A field that holds the separator,
a quote or a line break is quoted, as RFC 4180 describes. The separator is a
comma and lines end with CRLF unless you say otherwise.

A spreadsheet in a locale with a decimal comma, such as Spanish or Dutch,
expects `;` between fields and `1234,50` for a number:

```ts
import { toCsv } from '@lcabrera/utils/csv/to-csv.util';

const numbers = new Intl.NumberFormat('es-ES', {
  minimumFractionDigits: 2,
  useGrouping: false,
});

toCsv({
  columns: [
    { getValue: (sale) => sale.client, header: 'Cliente' },
    { getValue: (sale) => sale.amount, header: 'Importe' },
  ],
  formatNumber: (value) => numbers.format(value),
  rows: [{ amount: 1234.5, client: 'Ana' }],
  separator: ';',
}); // 'Cliente;Importe\r\nAna;1234,50'
```

- `getValue` answers text, a number, a boolean, `null` or `undefined`. The last
  two become an empty field. Format a date to text yourself.
- Some spreadsheets read the file as UTF-8 only when it starts with a byte-order
  mark. `toCsv` leaves it out, so add it where you send the file:
  `` `\u{FEFF}${toCsv(…)}` ``.
- A spreadsheet runs a cell that starts with `=`, `+`, `-` or `@` as a formula.
  When the rows hold text that other people typed, pass
  `shouldEscapeFormulas: true`, which puts an apostrophe before such text.
  Number cells are left alone. It is off by default because the apostrophe
  stays in the file, and a phone number such as `+31 6…` gets one too.

## Comparing text without accents

`stripAccents` takes the accents off the letters of a text. The result is in
Unicode's split form (NFD), so a text with nothing to take off can still come back
as a different string: `stripAccents('한') === '한'` is false, although both look
the same. Compare two results with each other, never a result with the original
text.

```ts
import { stripAccents } from '@lcabrera/utils/strings/strip-accents.util';

stripAccents('María') === stripAccents('Maria'); // true
```

## Slugs

`toSlug` turns text into lower-case letters, digits and single hyphens. It takes
the accents off a letter and keeps the letter. `toUniqueSlug` adds the first free
`-2`, `-3`, … to a slug that is taken.

```ts
import { toSlug } from '@lcabrera/utils/strings/to-slug.util';
import { toUniqueSlug } from '@lcabrera/utils/strings/to-unique-slug.util';

const slug = toSlug({ fallback: 'post', text: 'Crème Brûlée & Co.' }); // 'creme-brulee-co'

toUniqueSlug({ slug, takenSlugs: new Set(['creme-brulee-co']) }); // 'creme-brulee-co-2'
```

`fallback` is the answer for text that leaves nothing, such as an emoji. It is
returned as it is, so pass a slug. A letter
that is not a plain letter with an accent, such as `ø`, `ß` or `ł`, counts as
punctuation (`smørrebrød` becomes `sm-rrebr-d`), and so does every letter of
another script. Between reading the taken slugs and saving, someone else can take
the same one, so keep a unique constraint in the database.

## Feature flags

`resolveFeatureFlag` turns the text of an environment variable into a boolean.
You pass the value; it reads nothing itself.

```ts
import { resolveFeatureFlag } from '@lcabrera/utils/flags/resolve-feature-flag.util';

resolveFeatureFlag({ fallback: false, value: 'On' }); // true
```

`1`, `on`, `true`, `yes` and `enabled` are on; `0`, `off`, `false`, `no` and
`disabled` are off. Case and surrounding spaces do not matter. A value that is
unset, empty or any other word answers `fallback`, so a typing mistake leaves the
feature as it is by default.

## Pages in several languages

The `language` helpers serve a site whose language is the first segment of the
path (`/es`, `/en/articles/the-best-day`), so a link always opens the same page
in the same language. They read one table, made with `definePagePaths`: the
path of every page in every language, the order of the languages, the default
language, and which pages are collections.

```ts
import { definePagePaths } from '@lcabrera/utils/language/define-page-paths.util';

export const PAGE_PATHS = definePagePaths({
  collections: ['articles'],
  defaultLanguage: 'es',
  languages: ['es', 'en'],
  pages: {
    en: { about: '/en/about', articles: '/en/articles', home: '/en' },
    es: { about: '/es/sobre', articles: '/es/articulos', home: '/es' },
  },
});
```

The languages and the page ids are inferred from the call, or named with
`definePagePaths<Language, PageId>(…)`. These are type errors: a page missing
from one language, a language with no pages, and a default language or a
collection that is not in the table. Three mistakes throw when the table is
defined: a language or a default language that is not a language tag (letters,
then `-` and letters or digits, such as `es` or `es-MX`), a path that does not
start with `/<language>`, and a path that ends with `/`. Write a language's home
as `/<language>`: `translatePathname` drops the trailing slashes of the path it
reads, so a table path ending with `/` could never match. A language is a path segment, so a value such as
`/x`, `\x` or `..` would turn `/<language>` into a path of another site or
another folder. `assertLanguageTags(languages)` is that language check on its
own, for a table built without `definePagePaths`.

A collection is a page whose path is followed by an item id that is the same in
every language: `/es/articulos/the-best-day` and `/en/articles/the-best-day` are
one item.

- `getLanguageFromPathname({ pathname, paths })` answers the language of the
  first path segment, or the default language.
- `translatePathname({ language, pathname, paths })` answers the same page in
  another language. A collection item keeps its id, any other page maps by its
  page id, and a path that is not a page leads to the home of the language,
  `/<language>`.
- `getPreferredLanguage({ acceptLanguage, languages })` answers the best of
  `languages` for an `Accept-Language` header. It drops a `q=0` entry, tries the
  highest `q` first, and matches the whole tag before its primary subtag, so
  `es-MX` finds `es`. It answers `undefined` when nothing matches, `*` and an
  empty header included, so the caller decides the fallback.

Build the routes from the same table, so a route and a link cannot disagree:

```ts
export default PAGE_PATHS.languages.flatMap((language) => {
  const { about, articles } = PAGE_PATHS.pages[language];

  return [
    route(about, 'routes/about.tsx', { id: `about-${language}` }),
    route(`${articles}/:id`, 'routes/article.tsx', {
      id: `article-${language}`,
    }),
  ];
});
```

Sending `/` to a saved or preferred language, and saving the language a reader
picks, are in
[`@lcabrera/ui`](https://github.com/luciocabrera/lcabrera-stack/tree/main/packages/ui#the-language-in-the-path).

### Content in several languages

How the content is stored decides what a missing translation does:

- Text with its own completeness or publish state in each language, such as the
  body of an article, is a row per language.
- A short label that travels with the item, such as its name, is a column per
  language.
- A page with no text in the reader's language shows the text of the default
  language, marked with that language's `lang`. It never answers 404, and the
  text is never machine-translated.
- The sitemap lists a page only in the languages it exists in.

## Adding a utility

Create a **kebab-case** `*.util.ts` file under the matching domain folder in
`src/` (e.g. `src/strings/`, `src/guards/`) with a colocated `*.util.test.ts`,
then add an explicit subpath to the `exports` map in `package.json`:

```json
{
  "exports": {
    "./strings/slugify.util": "./src/strings/slugify.util.ts"
  }
}
```

Then import it anywhere:

```ts
import { slugify } from '@lcabrera/utils/strings/slugify.util';
```

## Guidelines

- All functions must be **pure** — same input → same output, no side effects,
  no argument mutation.
- **No framework imports** (`react`, `vite`, `pg`, `node:*`, …) — this package
  stays runtime-agnostic and browser-or-server safe. `tsconfig` denies Node
  ambient globals (`types: []`) so a stray `process`/`fs` reach-in fails typecheck.
- **Named exports only**, never `export default`.
- **kebab-case `*.util.ts`, one util per file**, grouped by domain under `src/`.
  Enforced by `local-rules/filename-convention` via its `suffixCase` option (the
  rule stays live — a camelCase `.util` here fails the gate; it is not turned off).
- **≥95% coverage** (statements/branches/functions/lines), declared in
  `test.coverage.thresholds` in `vite.config.ts`, so every coverage run
  enforces it, `test:coverage` included. This is a public-facing package: it
  never baselines and is suppression-free by construction (its
  `eslint-suppressions.json` is gitignored).

## Links

- [Repository](https://github.com/luciocabrera/lcabrera-stack) ·
  [this package's source](https://github.com/luciocabrera/lcabrera-stack/tree/main/packages/utils)
- [Changelog](https://github.com/luciocabrera/lcabrera-stack/blob/main/packages/utils/CHANGELOG.md)
- Companion packages: [`@lcabrera/api`](https://www.npmjs.com/package/@lcabrera/api)
  (browser HTTP), [`@lcabrera/server`](https://www.npmjs.com/package/@lcabrera/server)
  (Node + Postgres), [`@lcabrera/ui`](https://www.npmjs.com/package/@lcabrera/ui)
  (React components)

MIT © Lucio Cabrera
