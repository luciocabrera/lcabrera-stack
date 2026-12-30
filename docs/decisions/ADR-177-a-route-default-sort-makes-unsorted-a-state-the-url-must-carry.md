---
governs:
  - ui
---

# ADR-177 — A route-declared sort makes "explicitly unsorted" a state the URL must carry

**Status:** Accepted

- **Date:** 2026-12-24
- **Issue:** #1993, a default sort for `createTableRouteLoader`
- **Amended:** 2026-12-29, [#2358](https://github.com/luciocabrera/lcabrera-stack/issues/2358), decisions 4 and 5
- **Amended:** 2026-12-30, [#2408](https://github.com/luciocabrera/lcabrera-stack/issues/2408), decisions 4 and 5 also cover `initialSorting`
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

**4. The default gives way to the reader's first pick.** A default sort is the
route's choice. Kept in front, it would leave a picked column to break ties only,
so the rows would often not move. `getNewSortingBasedOnColumnKey` holds the rule
for every action: while the default is in use, a picked column replaces it as a
whole, and one of its own columns only turns its direction. A control that shows
the sorted columns as a list keeps the others, because the reader sees them there.
The table settings write their whole list, and the sort action takes
`replacesColumnKey` and `shouldKeepDefaultSorting` for the same purpose.

The `initialSorting` of a `Table` that mounts its own providers is a starting order
in the same sense and follows this decision. Added behind it, a picked column would
have the same lack of effect, and one application would answer the same press in two
ways.

**5. The loader says whether the default is in use, as
`TableMetaState.isDefaultSortingActive`.** `hasDefaultSorting` says only that one
exists. The client could compare the sort with the default instead, but a reader
can pick the same sort, and the address then holds it as their own. The flag is on
only for an absent param. An action that writes the param turns it off without
waiting for the loader, so that a second pick is added to the first. A settings
write that leaves the default unchanged sends no `sorting` entry, so the default
stays in use.

For `initialSorting` there is no loader, so `TableConfigProvider` turns the same flag
on in the first meta state, when `columnsState` carries no sort and `initialSorting`
is not empty. It does not set `hasDefaultSorting`. That flag says how a cleared sort
is written to the address, and this table writes none. A cleared sort still returns
the rows to the order they were given in, not to `initialSorting`. There is no
setting for the earlier behaviour: a table that should have no starting order leaves
`initialSorting` out and passes its rows in the order it wants.

## Consequences

"Unsorted" becomes a state such a URL can express, at the cost of one more
shape the `sorting` param can hold. Every reader already deserializes `{}` to
an empty sort, so no link written before this stops working.

A shared link carries the cleared state. A group-details link copies the
`sorting` param into its nested one, so `{}` reaches the details route too. If that route also
declares a default, its rows open in key order rather than in its default
order.

A batch write from the settings drawer carries the sort it holds, except while
the default is in use and unchanged. Before decision 5 it wrote the default into
the URL with any unrelated setting, and that link named its sort from then on
instead of inheriting the route's default.

A regroup writes a sort only when it drops an entry, and it drops entries for
columns the route does not declare. The loader has dropped those from a default
already, so a regroup never writes the default into the URL.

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
