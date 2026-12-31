---
governs:
  - ui
---

# ADR-217 — The line above a table names what its bar does not show

**Status:** Accepted

**Date:** 2026-12-30

**Issue:** [#2401](https://github.com/luciocabrera/lcabrera-stack/issues/2401)

## Context

A filter set in the settings drawer, or a sort, left no sign above the rows other
than the mark in a column header. Rows were missing or in another order and nothing
near them said why.

## Options considered

1. **A chip for every active filter.** With a filter bar each filter would be there
   twice, once in its control and once as a chip. Rejected as the default, kept as
   the setting `'all'`.
2. **Chips that wrap.** Each new line moves the rows down while someone is reading
   them. Rejected.
3. **An entry "Clear sorting for all" in the column menu.** The menu acts on one
   column. Rejected.
4. **One line of fixed height, with a chip for what the bar does not show and for the
   sort, and a count for what does not fit.** Chosen.

## Decision

**The default follows the bar.** A table with `quickFilters` names the filters the bar
has no control for. A table without a bar has no line until it sets
`activeFilterChips`, so no existing table changes that did not ask for a bar.

**The sort has one chip for all its columns.** It clears the whole sort, because the
header already changes one column.

**The starting order is no sort of the reader.** It has no chip, and clearing the
sort brings it back. A chip for it could not be removed: the order would return.

**Cards clear the sort beside "Sort by".** That control already names the sort, and a
chip would take the line of a phone. Since #2352 it has a line for each sorted column:
the × of a line removes that line. On a table with a starting order the first line has
the round arrow of #2379 instead, which brings the whole starting order back.

**A paged table shows only the number of rows that match.** The server answers with
the total of the filtered query. The total without filters would be a second query
for a number that is only read.

## Consequences

- A table that already had `quickFilters` is one line taller.
- An app has six more texts to translate.
- Clearing every sort in the column menu leaves a table with a default order unsorted,
  as before, and that state has no chip.
