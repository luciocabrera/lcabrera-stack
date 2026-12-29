---
governs:
  - server
  - ui
---

# ADR-211 — Empty values last is a choice on a paged list

**Status:** Accepted

**Date:** 2026-12-29

**Issue:** [#2359](https://github.com/luciocabrera/lcabrera-stack/issues/2359)

## Context

Postgres puts NULL last in an ascending sort and first in a descending one. A
table that sorted in memory did the same. A reader who sorts from high to low then
starts on the rows that have no value. The rule wanted is: empty values last in both
directions, unless a column asks to have them first.

`ORDER BY x DESC NULLS LAST` cannot use a plain index on `x`. A backward scan of
that index gives NULL first, and the planner makes no exception for a `NOT NULL`
column. Each page then reads and sorts the whole table. The figures are in the issue.

## Options considered

1. **On by default for paged lists too, with a way out.** One rule everywhere, but
   an app with a big list finds out about the index after it has slowed down.
   Rejected.
2. **Place NULL only on columns that can hold it, read from the catalogue.** It
   keeps the index of a `NOT NULL` column, but adds a query, and the catalogue does
   not say it for the columns of a view. Rejected.
3. **Sort by `x IS NULL, x DESC`.** A plain index does not serve that either.
   Rejected.
4. **On in memory, a choice on a paged list.** Chosen.

## Decision

- A `Table` that sorts in memory puts empty values last in both directions. A
  column chooses `emptyValues: 'first'`.
- `createTablePageReader` keeps the order of Postgres until the app sets
  `emptyValues`, for all columns, for some, or both.
- `NULLS …` is written only where it differs from what Postgres does by itself. The
  SQL and the plan of every other sort stay as they were.
- The primary key never gets a place. It has no empty values, and the word would
  only cost its index.
- The seek predicate reads the same placement as `ORDER BY`.

## Consequences

The two kinds of table have different defaults. A package cannot know how big a
table is or which indexes it has, and a list that turns slow after an upgrade is
worse than one that keeps its order. The README names the index to add.
