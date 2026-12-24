---
governs:
  - ui
---

# ADR-172 — A Textarea's growth cap is a line-count prop

**Status:** Accepted

**Date:** 2026-12-24

**Issue:** [#1955](https://github.com/luciocabrera/lcabrera-stack/issues/1955)

## Context

`Textarea` grows with its text through `field-sizing: content`. With that
property the browser no longer sizes the field from `rows`, so the component
has to state both bounds itself: a `min-block-size` that keeps the starting
height `rows` gives, and a `max-block-size` past which the field scrolls.

Both bounds are border-box sizes, because the shared field styles set
`box-sizing: border-box`. A bound of `n` lines is therefore `n` times the line
height plus the block padding and the border, and the block padding depends on
the `size` variant. The component knows which `size` it drew; a caller does not
see the padding at all.

The issue asked for the cap to be a prop or a default, and for the choice to be
recorded.

## Options considered

1. **A default only, overridden through `customStylex`.** No new prop. A caller
   who wants a different cap writes a `maxBlockSize` and has to add the padding
   and border of the `size` they chose, which the package does not expose as a
   value. A cap written as plain `10lh` ends up short by that padding, and
   differently short at each `size`. Rejected.
2. **A `maxRows` prop, in lines, with a default of 20.** It uses the unit
   `rows` already uses, and the component adds the padding and border the same
   way it does for the minimum, so the cap is exact at every `size`. Chosen.
3. **A `maxBlockSize` prop taking any CSS length.** It is as flexible as
   option 1 and has the same problem: the caller has to account for the padding.
   It also duplicates what `customStylex` can already do. Rejected.

## Decision

`TextareaProps` has `maxRows?: number`, defaulting to 20. The component emits
`min-block-size: calc(<rows>lh + 2 × <block padding> + 2px)` and
`max-block-size: calc(<maxRows>lh + 2 × <block padding> + 2px)`. `rows` defaults
to 2, the HTML default. The block padding comes from a per-`size` table in
`Textarea.constants.ts`. `maxRows` is not passed on to the native element.
`customStylex` still comes last, so a caller can replace either bound or fix the
height outright.

## Consequences

- The per-`size` block padding is written twice: once in the size variants that
  draw it and once in the Textarea's table. If a variant's padding changes and
  the table does not, the bounds are off by the difference. The table is checked
  against the compiled size variants by `Textarea.layout.test.tsx`, which reads
  the `padding-block` each variant emits next to the bounds.
- A `customStylex` that changes the block padding moves the content box but not
  the bounds, so the field's line counts shift by that padding.
- `maxRows` is public surface, so it can be removed only in a breaking release.
- A `maxRows` smaller than `rows` is not an error: CSS gives `min-block-size`
  precedence over `max-block-size`, so the field stays `rows` lines tall.

## References

- [#1955](https://github.com/luciocabrera/lcabrera-stack/issues/1955) — the
  issue; the browser measurements are in its pull request.
