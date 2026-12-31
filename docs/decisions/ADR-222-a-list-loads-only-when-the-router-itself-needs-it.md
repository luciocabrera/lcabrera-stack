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

`shouldRevalidate` can stop that. It gets the two URLs, their params and
`defaultShouldRevalidate`. Three things are missing from those arguments. The params are
those of the whole match, so the function cannot tell a param of the list from one of the
panel. In framework mode `defaultShouldRevalidate` is `true` on a navigation. And nothing
says that a load is owed: a reader who closes the panel while a save is still running
drops the answer of the save, and with it the load after the save. The server still writes,
and the browser never learns when.

React Router asks the function twice for a navigation. The first call carries the default
of Data Mode, which is `true` only for another search string, another param of the route
itself, the same address, or a load that is owed. The second call is the one of framework
mode. Both get the same `nextUrl` object.

## Options considered

1. **Compare the URLs and the params.** It needs no memory. It loads the list when one
   row's panel changes to another's, and it leaves old data on screen when the panel is
   closed during a save. Rejected.
2. **`defaultShouldRevalidate={false}` on each link.** Every link and every `navigate` to
   and from a panel needs it, and it also cancels a load that is owed. Rejected.
3. **Load the list again and restore its pages and its position.** It costs a request for
   each page and the rows still change on screen. Rejected.
4. **Keep the first answer React Router gives.** After a dropped save that answer is `true`
   for one navigation only, and the server may not have written yet. Every later answer is
   `false` and the old data stays. Not enough on its own.
5. **Keep the first answer, and load on every navigation once a save was dropped.** Chosen.

## Decision

`createListShouldRevalidate` returns a `shouldRevalidate` that remembers the
`defaultShouldRevalidate` of the first call for a `nextUrl` and gives that answer to the
later calls. After a submission the answer is always `true`, also when the action failed,
because it may have written before it failed. It also skips a saved table setting, so a list needs one function. The memory
belongs to one route, which is why it is a factory.

A first answer of `true` with the same search string, another path and no submission in the
arguments has one of two causes: a dropped submission, or a load after a finished
submission that was cut off. In the second case the call before it was for that load, and
the current URL has not moved since. One load is then enough. In every other case the
function takes it for a dropped save and lets the list load on every navigation from then
on, which is what React Router does without it.

It never goes back from there. A later save that finishes says nothing about the dropped
one, which can still be waiting for the database. Losing the position is acceptable, old
data is not.

A change of a param of the list's own path gives the same arguments as a dropped save, so
such a list names its params in `listParams`. Forgetting it costs the position, not the
data.

A prefetch asks once, always with `true`, and passes no `actionStatus`. There the function
answers whether the search string changes. A wrong answer costs a prefetch that is not
used, and no data on screen depends on it.

The links have to keep the search string, because the filters and the sort are in it.
`crud.isNested` says that the routes are children of the list. It is off by default: a
detail page that replaces the list has to start at its top.

## Consequences

- The two calls are how React Router works and are not documented. If it stops asking
  twice, the list loads on every navigation, as it does without the function. The unit
  tests run a real router with the data strategy of framework mode, and a browser test
  covers the whole path.
- A fetcher submission or a `revalidate()` that is still running when a panel opens or
  closes also looks like a dropped save. The list then loads on every navigation although
  it did not have to.
- Four cases give the function nothing to see, and the list keeps the old data until its
  next load: a save dropped by a navigation that also changes the search string, or by one
  to the same address, a fetcher that submits again before its first answer, and a second
  save that is sent and dropped during the load after the first. Treating every change of
  the search string as a dropped save would cover the first, and would turn the function off
  after the panel of a group.
- The function has state, so it cannot be shared between two routes.
- The panel of a group keeps its group in the search string, so the list behind it still
  loads.
- An app has to carry the search string in its own links, close handlers and redirects.
