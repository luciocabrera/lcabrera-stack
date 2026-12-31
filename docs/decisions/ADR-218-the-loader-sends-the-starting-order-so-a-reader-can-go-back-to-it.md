---
governs:
  - ui
---

# ADR-218 — The loader sends the starting order, so a reader can go back to it

**Status:** Accepted

- **Date:** 2026-12-30
- **Issue:** #2379
- **Follows:** [ADR-177](./ADR-177-a-route-default-sort-makes-unsorted-a-state-the-url-must-carry.md), which made the default sort of a route give way to the reader

## Context

A default sort of a route applies while the address has no `sorting` param. The
first column a reader picks replaces it, and nothing in the table brought it
back. "Reset Sorting" and "Reset All Settings" put the applied settings back in
the draft, which is what Cancel does. The client could not do more: it knew that
the route has a default sort (`hasDefaultSorting`), not which one.

## Options considered

1. **Drop the param and let the loader answer.** The client would show an
   unsorted table until the loader ran, and the table settings could not show
   what "Reset Sorting" is about to do, because it counts only after Accept.
2. **Send the order with every answer of the loader.** Chosen. It is a few
   keys, and the client can show it, name it and compare with it.

## Decision

**1. `createTableRouteLoader` returns the order as `metaState.startingSorting`.**
It goes through the same two filters as the sort of a request, so the client gets
the order the loader would use. `useStartingSorting` reads it, and falls back to the
`initialSorting` of a `Table`. Every way back uses that hook.

**2. Being in the starting order is a comparison, not only a flag.** A sort that
equals the starting order counts as the starting order: the chip is not shown, and
Accept in the table settings takes the param out of the address. So "Reset Sorting"
needs no mark of its own in the draft. A pick on a header that ends in the same
order still writes the param, as ADR-177 decided.

**3. Reset goes to the starting order, Cancel to the applied settings.** On a list
without a starting order both do the same as before.

**4. A direction that is already active does nothing.** It used to remove the
sort, beside a "Clear Sorting" that says so.

## Consequences

A reader who had a link that names the starting order loses the param from the
address on the next Accept in the table settings. That link followed its own sort,
and now it follows the default of the route, also when the app changes that default
later.

An app with its own loader has no way back until it returns `startingSorting` too.
Its sort chip then clears the sort, as on a list without a starting order.

Starting filters and a starting grouping have no way back yet.

## Alternatives considered

Keeping "Reset Sorting" as an undo and adding a third button was rejected. Cancel
already undoes, and three buttons that each take a sort away are hard to tell apart.

## References

- #2379, with the drawing the repository owner approved
- #2358, the starting order gives way
