# Routing Utilities Architecture

Route-side server code shared by the React Router apps: the pure helpers a
route's loader/action composes to read persisted table state, sanitize
URL-provided input, decorate columns, and persist cookies. Everything here is
SSR-safe; the utils are pure and the one action (`actions/persist-cookie.action`)
is a designated side-effect home.

The folder is split by concern:

- **`loaders/`** — loader-side composition. `createTableRouteLoader` is the
  headline: a route wires config plus a `fetchPage` callback — or a `source`
  that names one Postgres table (ADR-144) — and gets a complete `loader` back, the loader-side counterpart to the generic persist-cookie
  action. The other loader utils are the building blocks it composes.
- **`actions/`** — the `/_action/persist-cookie` action and its pure helpers,
  plus the `shouldRevalidate` skip and the shared `PersistCookieEntry` submit
  shape.
- **`shared/`** — utils used by both loaders and route **components** (the
  `onLoadMore` handlers reuse the sorting helpers), so they live apart from the
  loader-only code.

## `loaders/`

| File                                      | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `createTableRouteLoader.util.ts`          | Factory: builds a table route's `loader` from config + a `fetchPage` callback or a `source` (whose capabilities and `pagePath` land on `metaState`, under the route's `meta`) — reads state, sanitizes sorting, appends the primary-key tiebreaker, optionally bakes distinct descriptors, and assembles the serializable `columnsState` / `metaState`. Returns the fetch promise unawaited for Suspense streaming — a navigation re-runs the loader, so `use()` re-suspends on the new promise and nothing has to key the boundary. |
| `readTableLoaderStateFromRequest.util.ts` | Reads shared table loader state from URL + cookies                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `appendDistinctFilterDescriptors.util.ts` | Attaches serializable `kind: 'distinct'` filter-option descriptors (ADR-009) to filterable string columns without one                                                                                                                                                                                                                                                                                                                                                                                                                |
| `startInjectedResolver.util.ts`           | Starts one injected resolver and returns a promise whatever it does, so a resolver entitled to answer synchronously cannot throw past the `Promise.all` that owns the others and strand one (ADR-094)                                                                                                                                                                                                                                                                                                                                |
| `resolveTableCapabilityMeta.util.ts`      | Resolves the request-shaping capabilities from the route's `meta` alone (ADR-063). `metaState` also draws on the client-controlled UI-flags cookie, so this is spread last to keep absent meaning off whatever that cookie carries                                                                                                                                                                                                                                                                                                   |
| `hasTableRouteSource.util.ts`             | Type guard: whether a loader was given a `source` or its own `fetchPage` and table name (ADR-144)                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `loaders.types.ts`                        | `TableRouteSource` and the either-`source`-or-`fetchPage` argument union                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `createLanguageRedirectLoader.util.ts`    | Factory: the loader of `/` for a site whose language is the first path segment — the saved language cookie, else `Accept-Language`, else the default, never cached by a shared cache                                                                                                                                                                                                                                                                                                                                                 |

## `actions/`

| File                                          | Description                                                                                                                                                                                                                                                  |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `persist-cookie.action.ts`                    | Action behind `/_action/persist-cookie`: refuses a cross-origin request, malformed entries, a cookie the package does not build and a `currentUrl` that is not a path, then returns the `Set-Cookie` headers, `Secure` over HTTPS, and a relative `Location` |
| `parsePersistCookieEntries.util.ts`           | Pure: the posted `entries` JSON as `PersistCookieEntry[]`, or `undefined` when malformed                                                                                                                                                                     |
| `isPersistableCookieEntry.util.ts`            | Pure: whether an entry names a cookie the package builds, with a value it accepts, within `MAX_COOKIE_ENTRY_VALUE_LENGTH`                                                                                                                                    |
| `isSameOriginRequest.util.ts`                 | Pure: `Sec-Fetch-Site` decides when present; otherwise the `Origin` host against the server-side hosts, scheme ignored                                                                                                                                       |
| `isSecureRequest.util.ts`                     | Pure: whether `request.url` is `https:` or the first `X-Forwarded-Proto` is `https`                                                                                                                                                                          |
| `readFirstHeaderValue.util.ts`                | Pure: the first comma-separated value of a header, trimmed; shared by both `X-Forwarded-*` reads                                                                                                                                                             |
| `parseCurrentPath.util.ts`                    | Pure: the posted `currentUrl` as a URL when it is a same-origin path, else `undefined`                                                                                                                                                                       |
| `buildSetCookieHeaders.util.ts`               | Pure: builds a fresh `Headers` with one `Set-Cookie` per entry that has a key, expiring it when the value is empty and marking it `Secure` when told to (reuses `buildCookieString`)                                                                         |
| `applySearchParamUpdates.util.ts`             | Pure: applies search-param updates to a `URLSearchParams` (empty value deletes), returns the next params + change flag                                                                                                                                       |
| `buildPersistCookieEntry.util.ts`             | Pure builder for a cookie-only `/_action/persist-cookie` entry                                                                                                                                                                                               |
| `postPersistCookieEntry.service.ts`           | Posts one entry with a `keepalive` fetch, outside the router                                                                                                                                                                                                 |
| `isPersistCookieAction.util.ts`               | Matches a request path against `PERSIST_COOKIE_ACTION`                                                                                                                                                                                                       |
| `shouldRevalidatePersistCookieAction.util.ts` | `shouldRevalidate` helper that skips revalidation for cookie-persist submissions, unless one asks for it                                                                                                                                                     |
| `routing.types.ts`                            | The shared `PersistCookieEntry` client-submit shape                                                                                                                                                                                                          |

The action writes only the cookie names the package builds. `isPersistableCookieEntry` recognises them with matchers that share their parts with the builders: `isAppScopedCookieKey` with `getAppScopedCookieKey`, `isTableStateCookieKey` with `getSliceStorageKey`. A new cookie written through the action has to be added to that list, or every write of it gets a `400`.

## `shared/`

| File                                    | Description                                                                                                                                  |
| --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `sanitizeSorting.util.ts`               | Drops invalid/actions-column sort entries                                                                                                    |
| `appendPrimaryKeySorting.util.ts`       | Appends the primary-key tiebreaker to a sort list for stable pagination (ADR-008)                                                            |
| `shouldRevalidateTabChange.util.ts`     | `shouldRevalidate` helper that skips a navigation changing only the search parameter a `Tabs` keeps its open tab in                          |
| `createListShouldRevalidate.service.ts` | Builds the `shouldRevalidate` of a list with child routes; skips the load only when the write tracker knows that no write was lost (ADR-222) |
| `writeTracker.service.ts`               | Follows every write the router sends, for the life of the page                                                                               |
| `useWriteTracker.hook.ts`               | Starts the tracker from `AppProviders`, in a page hydrated from server markup                                                                |
| `isWriteSubmission.util.ts`             | Tells a write from a load and from a saved table setting                                                                                     |
| `splitUrl.util.ts`                      | Splits a URL, without its hash, into one search parameter and the rest                                                                       |
| `toQuerySort.util.ts`                   | Renames a sanitized sorting to the `{ column, direction }` shape an endpoint's ORDER BY takes                                                |
| `toKeysetCursorValues.util.ts`          | Reads the sort-key tuple out of the last loaded row, in sorting order — the keyset cursor (ADR-052)                                          |
| `buildTablePageQuery.util.ts`           | Turns the table's columns state into the next page's query — the client-side mirror of `createTableRouteLoader`                              |
| `sanitizeFiltersByColumns.util.ts`      | Drops URL filters that don't match a known column                                                                                            |
| `sanitizeLayoutByColumns.util.ts`       | Drops cookie and URL column keys that are not in the route's column set; a malformed slice becomes empty                                     |
| `isFilterCompatibleWithColumn.util.ts`  | Guard used when sanitizing URL filters against column definitions                                                                            |
| `getRootLoaderData.util.ts`             | Typed access to the root route's loader data                                                                                                 |

## Serialization Contract (ADR-009)

Everything a loader returns must be serializable — single-fetch silently
turns functions into `undefined` on the client. `createTableRouteLoader` returns
only plain state plus the unawaited fetch promise, and
`appendDistinctFilterDescriptors` is the loader-side half of the descriptor
system: it bakes concrete params (`columnName` = `column.key`, schema/table from
route config, transport from app choice) into plain JSON that the client tool
(`utils/filters/resolveFilterOptionsDescriptor`) executes. It works identically
for hardcoded column constants and future DB-introspected columns.
