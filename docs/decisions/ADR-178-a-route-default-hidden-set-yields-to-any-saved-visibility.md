---
governs:
  - ui
---

# ADR-178 — A route's default hidden columns yield to any saved visibility, including an empty one

**Status:** Accepted

- **Date:** 2026-12-24
- **Issue:** #2009, columns hidden by default on a route-loaded table
- **Follows:** [ADR-177](./ADR-177-a-route-default-sort-makes-unsorted-a-state-the-url-must-carry.md) and [ADR-085](./ADR-085-a-preset-makes-ungrouped-a-real-state.md), which made the same call for sorting and grouping

## Context

A table route that `createTableRouteLoader` builds took its hidden columns from
the `columnVisibility` cookie slice alone. With no cookie, every column was
shown, so a route could not open with a column out of view.

#2009 adds `defaultColumnVisibility`, the column keys hidden when nothing is
saved. ADR-177 predicted the same collision it had with sorting: if "show
every column" were written as an absent value, a person who showed the last
default-hidden column would find it hidden again on the next request. Its
consequences section states that the cookie action expires an empty slice.

That holds for an empty cookie value, not for an empty set.
`serializeStateSlice` writes the versioned envelope, so a set with nothing in
it is `{"value":[],"version":1}`. `buildSetCookieHeaders` expires a cookie only
when the value is the empty string, and `collectPersistedStateSlices` reads the
envelope back as an empty set. An absent slice and a saved empty slice are
already different states, so this default needs no new encoding.

The Columns tab of the table settings drawer has two actions that touch
visibility. **Clear Order, Visibility & Pinning** stages a draft with nothing
hidden. **Reset Order & Visibility** puts back what the table holds now,
dropping edits that were never accepted. With a default in play, Clear needs a
stated meaning.

## Options considered

1. **Clear brings the default back.** The client would need the route's
   default on `metaState`, and the drawer would stage it in place of an empty
   set. Rejected: a person could then never show every column, and the three
   route defaults would disagree about what clearing does, since a cleared
   grouping and a cleared sort both stay cleared.
2. **Clear shows every column, and Accept saves that.** Chosen. This is the
   decision ADR-085 and ADR-177 made, and it needs no client change.

## Decision

**1. The default applies only when the request carries no visibility.**
`readTableLoaderStateFromRequest` uses `defaultColumnVisibility` when the
cookie holds no `columnVisibility` slice, or holds one written under another
persistence version. A saved slice wins, whatever it holds: a set that shows a
default-hidden column, and the empty set, are both choices. The default goes
through `sanitizeLayoutByColumns` with the cookie's set, so a key that names a
column the route does not declare is dropped the same way in both.

**2. The option is an array of keys, not a set.** It is typed
`readonly DataKey<TData>[]`, like `defaultSorting`, and the loader builds the
`ColumnVisibilityState` set from it. An array literal keeps its keys as literal
types and checks them against the row type. A set literal such as
`new Set(['id'])` widens to `Set<string>`, which a typed loader refuses, so a
caller would have to name the key type on every set.

**3. Clear in the Columns tab shows every column.** Once accepted, the empty set
is saved and the default does not come back for that person. Reset is
unchanged: it drops unaccepted edits and returns to what the table shows, which
may be the default.

**4. The client is not told that a default exists.** No write path depends on
it, unlike sorting, where `hasDefaultSorting` decides whether a clear writes
`sorting={}`. The loader puts the resolved set in `columnsState.columnVisibility`.
The server render and the hydrating client both seed the column store from
that, so the first render hides the same columns on both sides and nothing is
corrected after hydration.

**5. A route whose column layout is not saved applies the default on every
request.** `isColumnLayoutTransient` reads no cookie, so there is never a saved
slice. A change made in the page survives a revalidation, because that mode
keeps the store's layout over the loader's.

## Consequences

A person who saved any visibility before a route gained a default keeps the
saved set and never sees the default. That includes anyone who accepted the
settings drawer once: its batch write always carries the visibility it holds,
even when no column was hidden.

The same batch write saves the default. A person who accepts an unrelated
drawer change while the default is in effect writes the default set into their
cookie. If the route's default changes later, that person keeps the old one.

Nothing in the grid restores the default. Removing the cookie is the only way
back, which is the limit ADR-177 records for sorting.

## Alternatives considered

Writing visibility through a new envelope, the way ADR-177 writes `sorting={}`,
was rejected as unnecessary: the slice is already an envelope, and a test
saves an empty set through the real `persist-cookie` action and reads it back
as a saved choice.

Taking the column store's own `ColumnVisibilityState<TData>`, a set, was
rejected on a consumer trial: `new Set(['id', 'search'])` failed the type check
in a typed loader, and only `new Set<keyof Row>([...])` passed.

## References

- #2009, the issue
- [ADR-177](./ADR-177-a-route-default-sort-makes-unsorted-a-state-the-url-must-carry.md), the sorting decision and the prediction this answers
- [ADR-085](./ADR-085-a-preset-makes-ungrouped-a-real-state.md), the grouping decision
- [ADR-010](./ADR-010-cookie-persistence-server-action.md), the persist-cookie channel
