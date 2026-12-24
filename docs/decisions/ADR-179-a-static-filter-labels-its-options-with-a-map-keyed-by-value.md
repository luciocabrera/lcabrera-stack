---
governs:
  - ui
---

# ADR-179 — A static filter labels its options with a map keyed by value

**Status:** Accepted

- **Date:** 2026-12-24
- **Issue:** #2008, display labels for a static filter's options
- **Extends:** [ADR-009](./ADR-009-serializable-filter-options-descriptors.md), which made filter options a serializable descriptor

## Context

`StaticFilterOptionsDescriptor` was `{ kind: 'static', values: readonly string[] }`.
The select filter showed each value as it is, so a column whose stored values
are codes listed the codes, while its cells could show words through a cell
renderer. The package ships English only and translates nothing, so the words
have to come from the application. The values must stay what the table filters
on and what the URL and the saved state carry, or a shared link breaks when the
language changes.

Four constraints narrowed the shape. The descriptor crosses the loader
boundary, so it must stay plain data (ADR-009). Existing callers pass
`createStaticFilterOptions` a `string[]` and read `descriptor.values` as
strings, and both must keep compiling. `VirtualSelect` already identifies an
option by its label and maps a label back to its value through `options`, so
the select needs a value-to-label lookup and the full list of pairs. And a
function with two or more parameters takes one object parameter here
(`local-rules/destructuring-for-functions`), so the factory cannot grow a
second positional `labels` argument.

There are two shapes to choose: the descriptor's, which is the wire format, and
the factory's, which is what an application writes.

## Options considered

For the descriptor:

1. **`{ value, label }` entries in `values`.** `values` would become
   `readonly (string | { value, label })[]`. Rejected: every reader of
   `descriptor.values` would have to handle the union, including the static
   executor that slices it and any loader or test that inspects it, so an
   additive feature would change a member callers already read. Finding a
   chosen value's label would also mean scanning the list.
2. **A separate `options` list of pairs beside `values`.** Rejected: it states
   every value twice, and the two lists can disagree.
3. **An optional `labels` map keyed by value.** Chosen. `values` keeps its type
   and meaning, a descriptor without `labels` is the descriptor of before, the
   map is JSON, and a chosen value's label is one own-property read.

For the factory:

1. **`createStaticFilterOptions({ labels, values })` beside the array form.**
   With a generic over the values, the labels' keys can be checked against a
   literal `values` list. Rejected: the check only works when the call names no
   type arguments, and the existing callers name `TData`, which stops TypeScript
   inferring the values. The values are also written twice.
2. **Options given as a plain value or `{ label, value }`.** Chosen. Each label
   sits next to its value, so a label for a value that is not in the list, or a
   labelled value missing from it, cannot be written. That holds with or without
   type arguments, and `readonly string[]` is still a valid argument.

## Decision

`StaticFilterOptionsDescriptor` has an optional
`labels?: Readonly<Record<string, string>>`. A value with no own entry shows as
itself. The lookup reads own properties only, so a value named like an
`Object.prototype` member is never given that member. The descriptor is not
tied to a row's values and was not before.

`createStaticFilterOptions(options)` takes `readonly (string | { label, value })[]`.
It writes every option's value to `values`, in order, and the label of each
`{ label, value }` option to `labels`. It writes no `labels` member when no
option has a label, so a plain list emits the descriptor it emitted before.

`toStaticFilterOptionLabels` (`src/utils/filters/`) turns a descriptor into
`VirtualSelect` `options` and a `toLabel` lookup, and answers `undefined` for a
descriptor without labels. `SelectFilterInput` maps each loaded value through
`toLabel` for the list and passes the options, so `VirtualSelect` shows the
chips as labels and hands back values. The filters-data store, the column
filter, the `filters` URL param and the saved entries all hold values.

## Consequences

- An application labels a static filter by writing each option as
  `{ label, value }`, and every existing call compiles and renders as before.
- Labels must be unique within a column. `VirtualSelect` maps a picked label
  back to a value, so two values sharing one label cannot be told apart, and
  nothing checks this.
- The search in the list matches labels, not values. A reader searches what
  they see, and a value with no label is still searched as itself.
- A descriptor written by hand, or sent by a loader, can name a label for a
  value it does not list. Nothing reads that entry, and nothing reports it.
- Options fetched from the server (`kind: 'distinct'`) still show raw values.
  Labelling them is a separate decision about where the labels come from.

## References

- #2008, the issue
- [ADR-009](./ADR-009-serializable-filter-options-descriptors.md), serializable filter-options descriptors
