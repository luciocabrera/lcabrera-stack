---
governs:
  - server
---

# ADR-203 — A table read returns a date column as a day

**Status:** Accepted

**Date:** 2026-12-28

**Issue:** [#2266](https://github.com/luciocabrera/lcabrera-stack/issues/2266)

## Context

The driver turns a `date` into a `Date` at midnight in the zone of the server process. A
table sends its rows to a browser, where that moment can fall on the day before. The same
moment, sent back as a page cursor or a group filter, is cast to a `date` and can select
the day before.

## Options considered

1. **A setting that names the `date` columns.** Every table that leaves it out keeps the
   wrong day, with nothing to report it. Rejected.
2. **A `date` parser for the whole pool.** It would change every read in an application,
   also those that calculate with the `Date` or pass it to `toDayText`. Rejected.
3. **A type parser on the reads of the table-page reader, by the type Postgres reports.**
   Chosen.

## Decision

**The table-page reader reads a `date` as the text Postgres wrote.** Later pages were
already text, because they travel as JSON, so a table could not count on a `Date`.

**`selectRows` and `selectGroupedRows` keep the driver's parsers unless a caller passes
`types`.** `DAY_TEXT_TYPES` is public, so an application that builds its own page can make
the same choice.

**A column axis keeps its `Date`.** `Table` recognises a date header by it.

**A key grouped by a period keeps its `Date`.** The query truncates it as a `timestamp`, and
its label is written on the server.

## Consequences

- A row type that calls such a column a `Date` is wrong for the first page too, and has to
  say `string`.
- A header made from a `date` can still show the day before in a browser behind the server.
