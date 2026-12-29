---
governs:
  - server
---

# ADR-209 — Sort a paged column by an expression applied to both sides of the cursor

**Status:** Accepted

**Date:** 2026-12-29

**Issue:** [#2342](https://github.com/luciocabrera/lcabrera-stack/issues/2342)

## Context

A table page is sorted by the stored value of a column, and the next page starts
after a cursor that holds the stored values of the last row
([ADR-052](./ADR-052-keyset-pagination-for-infinite-scroll.md)). A column that holds
a code sorts by the code, while a reader sees a word for it. The words live in
the application, in several languages, and the filter needs the code. Text has a
smaller version of the problem: the collation of the database can put accented
letters after `Z`.

The order depends on the language of the request, and the reader is built once, at
module scope ([ADR-175](./ADR-175-bind-the-table-page-reader-to-a-caller-s-transaction.md)).

## Options considered

1. **A column option that names another column to sort by.** It needs an order
   column per language in the database, and the client would name a column that
   exists only for the server. Rejected.
2. **The place of the row in the cursor.** The server would return the computed
   place with each row, and the browser would send it back. That changes the
   cursor and every client that builds one, and a list that changes between two
   pages would leave an old place in it. Rejected.
3. **The same expression on both sides.** The cursor keeps the stored value, and
   the comparison computes the place of the row and of the cursor's value alike.
   Chosen.

## Decision

An entry of a row read's `sort` can carry an `order`: a list of `codes`, or a
`collation`. `resolveSortEntries` is the one place that turns it into SQL, and
both `ORDER BY` and the cursor comparison use what it returns.

- A list of codes is a bound `text[]`. The expression is the place of the value in
  it, one past the end for a value it lacks, and NULL for an empty value. So
  empty values stay where they already were in each direction.
- A collation is checked against a pattern and quoted as an identifier. It
  cannot be a parameter in Postgres.
- The unique column of a cursor takes no `order`, because two of its values could
  then count as equal.
- `buildOrderByClause` keeps returning text and does not accept an `order`. Its
  result has no place for a bound value.

The page reader takes `sortOrders` per column, and `withSortOrders()` returns the
reader with other orders for one request. It has the shape of `inTransaction()`,
for the reason ADR-175 gives. The reader checks both when they are given, so a
wrong one never reaches a query.

## Consequences

- Links, saved sorts and the browser do not change.
- A plain index on the column does not serve a computed order. A long list pays
  for a sort of every row that passes the filter.
- Every page of one list has to be read with the same orders. If only the first
  page gets them, the list changes order halfway, and nothing reports it.
- The codes are compared as text. A `char(n)` column whose codes are shorter than
  `n` comes back padded in a cursor and matches no code, so such a column needs
  the type `text`.
- Grouped reads still sort their groups by the stored value.

## References

- [#2319](https://github.com/luciocabrera/lcabrera-stack/issues/2319), step 13
- [ADR-008](./ADR-008-primary-key-sort-tiebreaker.md)
