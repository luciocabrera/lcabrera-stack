---
governs:
  - ui
---

# ADR-222 — A list with panels loads only when the router itself needs it

**Status:** Accepted

**Date:** 2026-12-31

**Issue:** [#2441](https://github.com/luciocabrera/lcabrera-stack/issues/2441)

**Relates to:** [ADR-010](ADR-010-cookie-persistence-server-action.md)

## Context

A list can open a row in a child route, as a panel over the list. In framework mode with
SSR, React Router runs every active loader on every navigation. The list's loader answers
with the first page, so the list loses its later pages and its position when a panel opens
and when it closes.

`shouldRevalidate` can stop that, but its arguments do not say that a load is owed. A
reader who closes the panel while a save is running drops the answer of the save, and with
it the load after the save. The server still writes, and the browser never learns when. A
list that then skips its load shows old data, which React Router alone would not do.

React Router asks the function more than once for a navigation, with the same `nextUrl`
object. The first call carries the default of Data Mode, which is `true` only for another
search string, another param of the route itself, the same address, or a load the router
still owes. The later calls carry the default of framework mode, which is `true` after a
navigation and `false` after an action that answered 400 or more.

## Options considered

1. **Compare the URLs and the params.** It loads the list when one row's panel changes to
   another's, and it leaves old data on screen when a panel is closed during a save.
2. **`defaultShouldRevalidate={false}` on each link.** Every link and every `navigate` to
   and from a panel needs it, and it also cancels a load that is owed.
3. **Load the list again and restore its pages and its position.** It costs a request for
   each page, and the rows still change on screen.
4. **Work out a dropped save from the first answer.** The router forgets the owed load as
   soon as any navigation or fetcher finishes, so a saved table setting or a visit to
   another page hides the dropped save.
5. **Follow every submission, and skip the load only when none was lost.** Chosen.

## Decision

`AppProviders` starts one tracker for the page. It subscribes to the router and never
stops, because a write can outlast the route that sent it. It listens to the router and not
to `useNavigation` or `useFetchers`, because those update in a transition and React can
skip a short state.

The tracker gives one of four answers:

| Answer    | When                                                                                                                 | The list                                                    |
| --------- | -------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| `unknown` | No tracker runs                                                                                                      | Loads as React Router does                                  |
| `lost`    | A write was replaced or removed before its answer, its action threw, or the load after a fetcher's write was cut off | Loads as React Router does, for the rest of the page's life |
| `pending` | A write, its load or a `revalidate()` is running, or the page shows an error, until a navigation finishes after it   | Loads                                                       |
| `settled` | Every write was answered and its load finished                                                                       | Keeps the first answer React Router gave for the `nextUrl`  |

`lost` never goes back. A later save that finishes says nothing about the lost one, which
can still be waiting for the database. Losing the position is acceptable, old data is not.

A submission is a write unless it is a `GET` or the action that saves a table setting. A
setting with the field that asks for a load counts as a write.

The tracker starts only in a page that React hydrates from server markup. When
`AppProviders` mounts later, writes may have been sent before it, so the answer stays
`unknown`. An empty leaf does this check, because it renders again after hydration and
would take the page with it.

A prefetch asks once, always with `true`, and passes no `actionStatus`. In `settled` the
function answers whether the search string changes. No data on screen depends on it.

The links have to keep the search string, because the filters and the sort are in it.
`crud.isNested` says that the routes are children of the list. It is off by default: a
detail page that replaces the list has to start at its top.

## Consequences

- The list loads as it does without the function whenever the tracker cannot tell. Then it
  loses its position and never its data.
- After a lost write the list loses its position at each panel until the page is loaded
  again. A panel that opens or closes while a submission is running loads the list once.
- An app whose first page has no `AppProviders` keeps the old behaviour until a page with
  it is loaded from the server.
- `router.subscribe` is marked private in React Router's types and the router comes from
  `UNSAFE_DataRouterContext`. `RouterProvider` uses both. The order of the calls is not
  documented either. The unit tests run a real router with the data strategy of framework
  mode, so an upgrade that changes one of these fails them.
- The function remembers its answers for one route, so each route calls the factory.
- The panel of a group keeps its group in the search string, so the list behind it still
  loads.
- An app has to carry the search string in its own links, close handlers and redirects.
