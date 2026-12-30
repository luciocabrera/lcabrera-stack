---
governs:
  - server
  - ui
---

# ADR-212 — Ignoring accents is a choice on a paged list

**Status:** Accepted

**Date:** 2026-12-30

**Issue:** [#2380](https://github.com/luciocabrera/lcabrera-stack/issues/2380)

## Context

A text filter compared letters with their accents, so `maria` did not find `María`.
A `Table` that holds all its rows filters them in JavaScript. A list the server pages
filters in Postgres.

Postgres can take the accents off by itself, with `normalize` and `regexp_replace`,
and both are immutable, so the expression can be indexed. Without an index it makes a
search of the whole table several times slower. A trigram index on the plain column,
which an app may have today, does not serve the expression. The figures are in
[#2380](https://github.com/luciocabrera/lcabrera-stack/issues/2380).

## Decision

- A `Table` that filters in memory ignores accents. A column keeps them with
  `isAccentSensitive`.
- `createTablePageReader` does so with `ignoreAccents`, for every column or for the
  ones named. It is off by default, and the SQL of a reader without it is unchanged.
- Only the pattern operators ignore accents. "Equals" stays exact.
- What was typed loses its accents in JavaScript, with the same helper the table uses.
  A test on a real Postgres holds the two sides together.
- A letter that is not a letter with an accent stays as it is.

## Consequences

The two kinds of table have different defaults, for the reason in
[ADR-211](ADR-211-empty-values-last-is-a-choice-on-a-paged-list.md): a list that turns
slow after an upgrade is worse than one that finds what it found before.

## Alternatives considered

- **The `unaccent` extension.** It is faster and also covers "ø" and "ł", but an app
  would have to install it before the option works, and its function cannot be indexed
  without a wrapper.
- **A collation that ignores accents.** It needs a recent Postgres for a pattern, has
  no `ILIKE`, and was the slowest of all.
- **On by default for paged lists.** An app with a trigram index would lose its use
  without being told.
