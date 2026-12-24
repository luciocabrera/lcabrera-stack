---
governs:
  - ui
---

# ADR-177 — A route-declared sort makes "explicitly unsorted" a state the URL must carry

**Status:** Accepted

- **Date:** 2026-12-24
- **Issue:** #1993, a default sort for `createTableRouteLoader`
- **Follows:** [ADR-085](./ADR-085-a-preset-makes-ungrouped-a-real-state.md), which made the same decision for grouping

## Context

A table route that `createTableRouteLoader` builds always opened in primary-key
order when the request named no sort. The loader appends the key as a
tiebreak, so the page read never receives an empty sort, and a reader's own
fallback order never applies on this path. #1993 adds `defaultSorting`: the
order a request with no sort of its own is read in.

Sorting travels in the URL alone. The loader reads the `sorting` param and no
cookie slice, and every client write of a sort is a search-param entry. So the
loader can only read "apply the default" from an absent param. Before this
change an absent param was also what clearing the sort wrote:
`serializeSortingToURL` returned `undefined` for an empty list, and
`applySearchParamUpdates` deletes a param whose value is empty.

Those two meanings collide in a worse way for sorting than they did for
grouping. Clearing a sort the loader had applied by default is a write from
absent to absent. `persist-cookie` sees no change and answers `204`, and
`shouldRevalidatePersistCookieAction` skips the loader on a `204`. The client
has already put an empty sort in its store and marked the table as loading. So
the headers show no sort, the rows stay in the default order, the table stays
in its loading state, and the next page is still read in the default order,
because `useTableRoutePage` builds that query from the loader's state.

## Options considered

1. **Clearing returns to the default.** The client would need the default
   itself on `metaState` and would have to put it back into the store on a
   clear, without marking the table as loading when the URL does not change.
   Rejected: a person could never remove the sort, because every clear restores
   it. It also gives the two route defaults opposite clear behaviour, since a
   cleared grouping stays cleared.
2. **Clearing writes the empty envelope `sorting={}`.** Chosen. This is
   ADR-085's decision 1 applied to sorting. The URL changes, so the action
   redirects and the loader runs again.

## Decision

**1. Where a route declares a default sort, clearing writes the empty envelope
instead of dropping the param.** `serializeSortingToURL` takes
`{ keepWhenEmpty, sorting }` and returns `{}` for an empty sort when
`keepWhenEmpty` is set. Every writer of the `sorting` param passes
`TableMetaState.hasDefaultSorting` as that flag: the column sort action, the
drawer and column-settings batch payload, and the grouping action when a
regroup prunes the sort. A route without a default writes the same URLs as
before.

**2. The default applies to an absent param only.** `resolveLoaderSorting`
takes the raw param, because `null`, `{}` and an unreadable param all
deserialize to no sort and only the raw value tells them apart. A param that is
present but empty or unreadable means no sort, and the read falls back to the
primary key. The default goes through the same `sanitizeLayoutByColumns` and
`sanitizeSorting` path as a URL sort, so an entry naming a column the route
does not declare is dropped in both cases.

**3. The loader derives `hasDefaultSorting` from its own options.** It sets the
flag after the route's `meta` and the UI-flags cookie have been spread, so
neither can claim a default the route did not declare. This is the same
guarantee `hasDefaultGrouping` has.

## Consequences

"Unsorted" becomes a state such a URL can express, at the cost of one more
shape the `sorting` param can hold. Every reader already deserializes `{}` to
an empty sort, so no link written before this stops working.

A shared link carries the cleared state. A group-details link copies the
`sorting` param into its nested one, so `{}` reaches the details route too. If that route also
declares a default, its rows open in key order rather than in its default
order.

A batch write from the settings drawer always carries the sort it holds. On a
route with a default, applying an unrelated setting while the default is in
effect writes the default into the URL explicitly. The rows do not change, but
the URL is longer than it was, and from then on the link names its sort
instead of inheriting the route's default.

The same collision returns for any later route default whose state lives in a
channel where an empty write deletes the value. A route default for column
visibility, which lives in a cookie slice the action expires when empty, has to
answer it too.

## Alternatives considered

Leaving the clear path alone and documenting that a cleared default comes back
on reload was rejected on the failure above. That failure is not about reload:
the clear that has no effect never reaches the loader, and the table stays in
its loading state.

## References

- #1993, the issue
- [ADR-085](./ADR-085-a-preset-makes-ungrouped-a-real-state.md), the grouping decision this follows
- [ADR-010](./ADR-010-cookie-persistence-server-action.md), the persist-cookie channel and its `204`
- [ADR-008](./ADR-008-primary-key-sort-tiebreaker.md), the primary-key tiebreak
