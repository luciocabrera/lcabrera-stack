---
governs:
  - ui
---

# ADR-182 — A route's default filters make "explicitly unfiltered" a state the URL must carry

**Status:** Accepted

- **Date:** 2026-12-25
- **Issue:** #2029, default filters on a route-loaded table
- **Follows:** [ADR-177](./ADR-177-a-route-default-sort-makes-unsorted-a-state-the-url-must-carry.md), which made the same decision for sorting

## Context

A table route that `createTableRouteLoader` builds could not open with a
filter the reader may remove. `meta.lockedFilters` and `resolveLockedFilters`
scope the read with a filter nobody can change, which is a different job
([ADR-094](./ADR-094-a-scoped-table-states-its-restriction-and-opens-declared.md)). #2029 adds
`defaultFilters`: the filters a request with none of its own is read with.

Filters travel the way sorting does. The loader reads the `filters` param and
no cookie slice, and every client write of a filter is a search-param entry.
So the loader can only read "apply the default" from an absent param, and
before this change an absent param was also what removing the last filter
wrote: `serializeFiltersToURL` returned `undefined` for no filters, and
`applySearchParamUpdates` deletes a param whose value is empty.

That is the collision ADR-177 described for sorting. Removing a default the
loader applied is a write from absent to absent, so `persist-cookie` answers
`204` and the loader does not run. Removing a filter the reader added returns
the URL to absent, so the loader applies the default again.

The default also reaches a second place the URL used to be the whole truth
for. A group-details link copies the list's `filters` param into
`nested.filters`, so the modal is scoped by the filters the group was counted
under. With the default in effect there is no param to copy.

## Options considered

1. **Removing the last filter returns to the default.** Rejected for the reason
   ADR-177 gave: a reader could never see the unfiltered rows, and the route
   defaults would disagree about what clearing does.
2. **Removing the last filter writes the empty envelope `filters={}`.** Chosen.
   The URL changes, so the action redirects and the loader runs again, and a
   present param is the URL's choice whatever it holds.

## Decision

**1. The option is keyed by the row and valued by `ColumnFilter`.** It is typed
`Readonly<Partial<Record<keyof TData & string, ColumnFilter>>>`. An object
literal written in the call is checked key by key against the row, and a key
the row does not have is an excess property. `ColumnFiltersState<TData>` was
not used: its keys include `actions` and the aggregate keys, whose template
literal becomes an index signature that accepts an unknown key.

**2. The default applies to an absent param only.** `resolveLoaderFilters`
takes the raw param, because `null`, `{}`, `''` and an unreadable param all
deserialize to no filters and only the raw value tells them apart. The default
is serialized and read back through the same codec as a URL param, and then
goes through `sanitizeFiltersByColumns`, so an entry naming an undeclared
column, or a filter its column cannot apply, is dropped exactly as the same
entry in the URL is, and the first render holds the shape a reload of the
written URL would.

**3. A route that reads no filters gets no default.** With `includeFilters:
false` the loader never reads the param, so nothing the reader does could
record a removal.

**4. The loader derives `hasDefaultFilters` from its own options.** It is set
after the route's `meta` and the UI-flags cookie are spread, so neither can
claim a default the route did not declare. It is `false` where `includeFilters`
is.

**5. Every writer of the `filters` param keeps an empty state when the flag is
set.** `serializeExplicitFiltersToURL` writes the same encoding as
`serializeFiltersToURL` without its early return, so no filters is `{}`.
`buildPersistencePayload` (the column settings and table settings batch writes,
through `useBatchSetColumnSettings` and `resolveBatchSettingsPlan`) and
`resolveColumnFilterUpdate` (through `useSetColumnFilter`) take
`hasDefaultFilters` and write through it when it is set. A route without a
default calls `serializeFiltersToURL` as before and writes the same URLs.

`serializeFiltersToURL` keeps its one-argument signature rather than taking
`{ keepWhenEmpty }` the way `serializeSortingToURL` does. A two-argument form is
refused by the repository's single-object-parameter rule, and the object form
would change the call every existing caller and test makes.

**6. A group-details link carries the default the list is filtered by.** When
the route has a default and the list URL has no `filters` param,
`TableGroupDetailsAnchor` serializes the grid's filters and
`resolveGroupDetailsHref` writes them to `nested.filters`. A `filters` param in
the URL still wins.

## Consequences

"Unfiltered" becomes a state such a URL can express, at the cost of one more
shape the `filters` param can hold. Every reader already deserializes `{}` to
no filters, so no link written before this stops working.

The default is fixed when the loader is built. A filter relative to the request,
such as a date after today, needs the route to build its loader per request.

A batch write from either settings drawer always carries the filters it holds.
On a route with a default, accepting an unrelated setting while the default is
in effect writes the default into the URL. The rows do not change, and from then
on the link names its filters instead of inheriting the route's default.

A shared link carries a removed default as `filters={}`, and a group-details
link copies it, so a details route with a default of its own opens unfiltered
from that list.

Nothing in the grid restores the default. Removing the `filters` param is the
only way back, the limit ADR-177 and ADR-178 record for their defaults.

## Alternatives considered

Applying the default with `includeFilters: false` on every request, the way
ADR-178 applies a hidden-column default on a transient layout, was rejected:
that route serves no filter state from the request at all, so a default there
is a filter the reader cannot remove, which is what `lockedFilters` is for.

Using the default as given, without the codec round trip, was rejected. A
select filter written with `value` instead of `values` would reach `fetchPage`
in one shape on the first request and in another after any write put it in the
URL.

## References

- #2029, the issue
- [ADR-177](./ADR-177-a-route-default-sort-makes-unsorted-a-state-the-url-must-carry.md), the sorting decision this follows
- [ADR-178](./ADR-178-a-route-default-hidden-set-yields-to-any-saved-visibility.md), the hidden-column default
- [ADR-094](./ADR-094-a-scoped-table-states-its-restriction-and-opens-declared.md), locked filters
