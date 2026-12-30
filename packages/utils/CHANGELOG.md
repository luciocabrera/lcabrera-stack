# @lcabrera/utils

## 0.10.0

### Minor Changes

- b520696: `toSlug` turns text into a slug and keeps the letters under their accents (`Crème Brûlée` becomes `creme-brulee`), and `toUniqueSlug` adds the first free number to a slug that is taken. `resolveFeatureFlag` turns the text of an environment variable into a boolean, with one list of words for on and off and a fallback for anything else.
- df4aa89: `stripAccents`, from `@lcabrera/utils/strings/strip-accents.util`, takes the accents off the letters of a text: `María` becomes `Maria`. Letters such as "ø", "ß" and "ł" stay as they are.

## 0.9.0

### Minor Changes

- 3b3ba66: `toCsv` (`@lcabrera/utils/csv/to-csv.util`) turns columns and rows into CSV text a spreadsheet opens correctly. It quotes the fields that need it, and the separator, the line end and the number format are options, so a file for a locale with a decimal comma can use `;` and `1234,50`. `shouldEscapeFormulas` stops a spreadsheet from running typed text as a formula.

## 0.8.1

### Patch Changes

- 0280d7b: `toSameDateText` writes two days of one month in day-first English as `18–24 January 2027`, without spaces around the dash, whichever way the engine spells it. The title of an `Agenda` week inside one month therefore no longer differs between the server and WebKit, which made React report a hydration mismatch and draw the page again.

## 0.8.0

### Minor Changes

- 89c0eb7: A day without a time, such as `2026-01-01`, now shows as that day in every time zone. `formatDate` read it as midnight UTC and wrote it in the zone of the runtime, so a reader west of UTC saw the day before in a `Table` date cell and in a `Form` in view mode. `timeZone` no longer moves such a day and `timeStyle` adds no time to it, so `timeZone: 'UTC'` on a column only for this can go. Values with a time are written as before, and so is a `Date` object, which some database drivers give for a `date` column: it is a moment, so the zone still applies. `@lcabrera/utils` also exports `isDayWithoutTime`, which tells such a value from one with a time.
- e8beb03: An English date that starts with a weekday is now written the same way on the server and in every browser. Safari's engine places the comma after the weekday differently from Node, so an `Agenda` in `en-GB` did not hydrate there and was drawn again on every load. Such dates now have no comma after the weekday when the day comes first: `Monday 28 December 2026`, `Mon 28 Dec`. `en-US` and other languages keep their text. `formatDate` with the `full` preset and the label of a `Table` group by day follow the same rule, and the new `toSameDateText` in `@lcabrera/utils` applies it to the parts of a date you format yourself (`formatToParts` or `formatRangeToParts`).

## 0.7.0

### Minor Changes

- e7800f8: `NumberFormatOptions` takes `useGrouping`, and `formatNumber` passes it on to `Intl.NumberFormat`: `useGrouping: false` writes `1179` where the locale would write `1,179`. A table `number` column forwards it from `format.number`, in its cells and in its group-row aggregates. Leaving it out writes what it always did.

## 0.6.0

### Minor Changes

- 9708340: Add helpers for a site whose language is the first segment of the path, under `@lcabrera/utils/language/*`. `definePagePaths` types a table of page paths per language, with its language order, its default language and its collections, whose items keep their id in every language. A page or a language missing from the table is a type error. A language that is not a language tag throws, and so does a path outside its language's segment or one that ends with `/`; `assertLanguageTags` is the language check on its own. `getLanguageFromPathname` reads the language of a path. `translatePathname` answers the same page in another language, keeping a collection item's id and mapping other pages by their id. `getPreferredLanguage` answers the best supported language for an `Accept-Language` header, or `undefined` when none matches.

## 0.5.1

### Patch Changes

- 2267bbb: `formatCurrency` takes its fallback currency as a default parameter instead of `??`. `currency` is typed without `null`, so nothing changes at runtime.

## 0.5.0

### Minor Changes

- 83fc171: New helpers `getNumberFormatter`, `getDateTimeFormatter` and `getCollator` give an `Intl` object for a locale and its options, and reuse it on the next call. `isSupportedLocale` tells whether a tag is well formed and has locale data, and `resolveLocale` answers a supported tag or the fallback.

  `formatNumber`, `formatCurrency` and `formatDate` use them, so formatting many values no longer builds an `Intl` object for each one. A malformed or unsupported locale now gives `en-US` output. Before, a malformed one gave the bare value, and an unsupported one took the locale of the machine.

  `formatCurrency` no longer adds a second space, or one after a minus sign, where the locale already separates the symbol. That is so in `nl`, `es-MX` and `sv`, and in `en-US` for a currency written with its code, such as `CHF 1,234.50`. A symbol such as `$` is written as before.

### Patch Changes

- ea41593: An invalid `Date` object now reads as a missing date. `parseDate` returns `undefined` for one, as it already did for text that is no date, and `formatDate` gives an empty string. Before, `formatDate` gave "Invalid Date", or threw a `RangeError` when `timeZone` was set. A table cell with such a value is empty.

## 0.4.0

### Minor Changes

- dd2e715: Add chart geometry under `@lcabrera/utils/chart/*`, one subpath per helper.
  `scaleLinear` and `scaleTime` map a number or `Date` domain onto a pixel range
  and can clamp to it; a domain of a single value maps every value to the middle
  of the range. `niceTicks` picks axis ticks at one, two, five or ten times a
  power of ten, exact at small and large scales alike and including a bound such
  as `0.3` that binary floating point cannot hold exactly. `linePath` and `bandPath`
  return SVG path data, breaking the path at a point whose `x` or `y` is
  missing, `null`, not finite or an invalid `Date`; `isFiniteChartValue` is that
  shared test. A lone point between two gaps is drawn as a zero-length segment, so
  a round line cap shows it as a dot.

  `decimate` thins a long series with largest-triangle-three-buckets in linear
  time. It takes and returns the same points `linePath` draws. A point whose `x`
  or `y` is missing, `null`, not finite or an invalid `Date` is a gap: it passes through unchanged
  and does not count against the threshold. Of the finite points, the first and
  the last are always kept. `formatPathPoint` writes the rounded `x,y` pairs both
  paths use. Every helper is pure and reads no DOM.

  Add `isNonEmptyArray` under `@lcabrera/utils/guards/is-non-empty-array.util`, a
  guard that narrows an array to a tuple with a first element.

## 0.3.0

### Minor Changes

- 8adcd2c: The column filters a paginated read carries in its `filter` param now have a declared shape, and a server refuses a payload that does not match it.

  `@lcabrera/api` adds two subpaths. `@lcabrera/api/filters/filters.types` declares `ColumnFilter` and its members, `ColumnFilters` and `ColumnFiltersParse`. `@lcabrera/api/filters/parse-column-filters.util` exports `parseColumnFilters(params)`. It returns `{ kind: 'parsed', filters }` for an absent or well-formed param. It returns `{ kind: 'refused', reason: 'unreadable' }` when the param is not a JSON object, and `{ kind: 'refused', reason: 'invalid-filter', column }` when one entry is not a filter of a known shape. It never throws.

  Breaking for callers:

  - `PaginatedQuery.filter` is `ColumnFilters` instead of `unknown`. A value that is not a record of column filters no longer compiles.
  - `parseTablePageParams` in `@lcabrera/server` returns `{ kind: 'parsed', params }` or `{ kind: 'refused', message, reason }` instead of the params. Read `params` after checking `kind`.
  - A `filter` param that is not JSON, is not an object, or holds an entry of no known shape was read as "no filters", and the endpoint returned every row. `resolvePageRead` now returns a refusal, and `createTablePageLoader` answers it with an empty page carrying the refusal message.

  `@lcabrera/server/filters/filters.types` re-exports the filter types from `@lcabrera/api` under the same names, so imports from it keep working.

  `@lcabrera/utils` adds two guards: `isFiniteNumber` (`@lcabrera/utils/guards/is-finite-number.util`) narrows a value to a number that is not `NaN` or infinite, and `isStringList` (`@lcabrera/utils/guards/is-string-list.util`) narrows a value to an array whose every member is a string.

### Patch Changes

- 05f2b74: The 95% coverage thresholds (statements, branches, functions, lines) now live in the package's Vitest config, so every coverage run enforces them, not only the one command that used to pass them as flags. The README says where they live. No exported module changes.

## 0.2.3

### Patch Changes

- 4bf2cc6: `mergeArrays` states its empty-input check positively. It returns the same result for every input as before.

## 0.2.2

### Patch Changes

- 62bb601: Stop shipping documents a consumer cannot read, and gate the recurrence.

  `@lcabrera/ui`, `@lcabrera/server` and `@lcabrera/utils` shipped the whole
  markdown set beside their source — every `ARCHITECTURE.md`, the artifact
  inventory, the pattern guide. Those are written for a reader who has the
  repository cloned: in an install they are pages of relative links to a decisions
  directory that is not in the tarball, plus decision citations by bare number.
  `files` now carries `"!src/**/*.md"`, so the source arrives without them and the
  README states what a consumer needs, linking the rest by absolute URL.

  Every other published package carries the same negation for whichever directory
  it publishes its source from — `src`, or `scripts` for the two `.mjs` packages.
  It is inert in each of them today and changes nothing that ships, which a
  before/after comparison of every packed file list confirms. It is there
  because it is the only guard that makes a newly added `src/ARCHITECTURE.md`
  fail to ship outright, rather than merely be likely to trip the content gate on
  its way out. `@lcabrera/devkit`'s `assets` are the deliberate exception: that
  markdown is what the package exists to copy.

  `@lcabrera/repo-standards` adds `repo-verify-shipped-docs`, which packs each
  package named in `publishing.publicPackageDirs` and reads the markdown back out
  of the tarball — `files` decides its corpus, not the working tree, which is the
  only way to see a negated pattern at all. It reports a relative link that leaves
  the package, a link to a file the package does not ship, a path anchored at one
  of the author repository's own directories (`gates.shippedDocs.repoOnlyDirs`,
  defaulting to the conventional monorepo layout), and a decision cited with no
  absolute URL on the line. An empty package roster, and any package that ships no
  readable document, are refused rather than passed.

  The remaining published READMEs stop naming the repository's own tree in
  passing: the source directory each package lives in is now a link a reader can
  open.

- a26ff71: Remove the comments a declaration's name, signature and types already state,
  from every package source.

  Nothing about behaviour changes, but the removal is visible in an editor: a
  declaration's JSDoc is carried into the published `.d.mts`, so a tooltip that
  used to show a paragraph now shows the signature. What the paragraph said lives
  where it is dated — the ADR that owns the decision, or the pull request that
  made it — and the annotations a build reads (`@param`, `@returns` and the rest,
  in the JavaScript sources that ship them) are untouched, as are the one-line
  notes on a member of an exported type, which reach an installer and state what
  the member's own type cannot.

  Four declarations changed shape rather than only losing prose, because their
  only body was a comment and removing it left an empty block: `getApiBaseUrl`
  resolves a request URL through a helper instead of swallowing the parse in an
  empty `catch`, `parseVersionedPayload` and `collectPersistedStateSlices` return
  and `continue` explicitly, and the logger's no-op is an expression. Each behaves
  as it did. `collectPersistedStateSlices` also drops its `transformRaw`
  parameter, which every caller filled with the percent-decode
  `parseVersionedPayload` already performs.

  Two union member orders moved with them — `TableResponseError`'s arms and
  `AggregateItem`'s intersection — because the sort those rules apply reads the
  member's source text, and the text no longer carries a comment. A union is
  unordered to a consumer.

## 0.2.1

### Patch Changes

- 55211d7: Point `homepage`, `bugs` and `repository.url` at the repository's new name.

  The old URLs still resolve — GitHub redirects them — but only while the old name
  stays unregistered, and a published version's metadata can never be corrected in
  place. Every already-published version keeps the old URL permanently, so this is
  the first release whose links are right on their own.

  `@lcabrera/eslint-plugin` also changes what it prints into a consumer's lint
  output. ESLint shows `meta.docs.url` beside every finding, and none of the ten
  rules had a URL that resolved: eight emitted `https://example.com/rule/<name>`,
  the placeholder the first rule was scaffolded from, and two pointed at a
  `/rules/<name>` path this repository has never had. All ten now link to the
  rule's own section in the package README, which does exist, and they build that
  link from one shared factory instead of ten copies — the copies are what let
  eight of them drift.

- 9f1cc03: JSDoc on exported types is shorter. Signatures are unchanged. Comments that only
  restated a name are gone; traps and invariants stay on the line they govern
  (ADR-088).

## 0.2.0

### Minor Changes

- 8bb2a24: `formatDate` accepts `timeStyle` and `timeZone`.

  Both are optional and additive — omitting them produces byte-identical output to
  before, so no existing caller changes. `getDateTimeFormatOptions` keeps its
  signature.

  `timeZone` exists because the default is the _runtime's_ zone, which differs
  between an SSR server and the browser: the same instant renders as two different
  strings and React reports a hydration mismatch. Passing an explicit zone makes
  the output deterministic on both sides. `timeStyle` pairs a time of day with the
  existing date `preset`, which previously could only produce a date.

  One behaviour note for the error path: when a caller passes `timeZone` and `Intl`
  rejects it, the fallback is now the ISO instant rather than
  `toLocaleDateString()` — that fallback reads the runtime's zone and would
  reintroduce exactly the nondeterminism such a caller is trying to remove.
  Callers that pass no `timeZone` keep the previous fallback.

## 0.1.1

### Patch Changes

- 287eb48: Add and update package READMEs.

  npm renders `README.md` as the package page, and `@lcabrera/api`,
  `@lcabrera/server` and `@lcabrera/ui` had none — all three pages were empty. Each
  now covers what the package is, how to install it, every subpath export, and
  worked examples.

  `@lcabrera/ui`'s leads with the constraint a consumer hits first: it ships
  TypeScript source rather than a compiled bundle, so the bundler must compile it
  and run StyleX over it.

  `@lcabrera/utils`'s install step told readers to use `workspace:*`, which only
  resolves inside this repo; its export table had also drifted four entries behind
  the `exports` map.

  A README only reaches npm with a release, so this is a patch across all four.

## 0.1.0

### Minor Changes

- First public release.

  `@lcabrera/ui` ships React 19 components — Table, Form, Modal, Tooltip and the
  rest — styled with StyleX and built for React Router 7 loaders and actions.
  `@lcabrera/api` is the browser-safe fetch layer, `@lcabrera/server` the Node-only
  Postgres and crypto helpers, and `@lcabrera/utils` the pure helpers underneath
  both.

  These target one stack deliberately: React 19, React Router 7, StyleX, the React
  Compiler, and `pg` on the server. They are not framework-agnostic and do not try
  to be.

  `api`, `server` and `utils` are published as compiled `dist` with type
  declarations. `ui` ships TypeScript source on purpose — StyleX derives every
  custom-property name from the source path, so a consumer's own StyleX plugin has
  to compile it.
