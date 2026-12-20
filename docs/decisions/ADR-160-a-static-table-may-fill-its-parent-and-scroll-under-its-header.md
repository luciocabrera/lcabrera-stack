---
governs:
  - ui
---

# ADR-160 — A static table may fill its parent and scroll under its header

**Status:** Accepted

**Date:** 2026-12-20

**Issue:** [#1749](https://github.com/luciocabrera/lcabrera-stack/issues/1749)

**Relates to:** [ADR-146](ADR-146-build-application-ui-from-the-component-library.md) (b), [ADR-062](ADR-062-grid-semantics-roving-focus-and-row-identity.md)

## Context

ADR-146 (b) made the static layout as tall as its rows. Its box scrolls
sideways and hides what overflows downwards, so it is the scroll container the
sticky header sticks to. When a parent scrolls the rows, the header goes with
them, and no prop changed that.

The virtual layout scrolls inside itself, but it gives every row the same
height. A row that grows, such as one that opens a form, needs the static
layout.

The static layout has no roving tab stop. A link or a control in a cell is a
Tab stop of its own, and a table with nothing focusable in it has none.

## Options considered

1. **Make the header stick to the page.** It would follow any parent that
   scrolls. The sideways scroll box would then have to go, or the header would
   stick to it instead, and a wide table needs that box. Rejected.
2. **Tell the reader to use the virtual layout.** It does not fit rows of
   different heights. Rejected.
3. **One opt-in prop that turns the static box into a scroll container on both
   axes.** `shouldFillHeight` is the name `VirtualList`, `VirtualSelect` and
   `Tabs` already use for "take the parent's height and scroll inside it".
   Chosen.

## Decision

`shouldFillHeight` on `Table` is read by the static layout and off by default.
With it on:

- the frame takes its parent's height: it grows in a flex column, and is 100%
  of any other parent;
- the box around the table scrolls on both axes and the title bar stays outside
  it; the footer stays the table's last row, as in the virtual layout;
- the box is a `region` named as the table is (`aria-labelledby`, then
  `aria-label`, then `title`, then the `table.scrollArea` text) and carries
  `tabIndex={0}`, so a keyboard reader can reach and scroll it even when no cell
  holds anything focusable;
- its `scroll-padding-top` is the measured header height, so a cell or control
  that takes the focus is scrolled clear of the header;
- it isolates its stacking context, so the header's `z-index` stays inside the
  table, as the virtual layout's `contain: content` does;
- the focus ring is drawn on the frame, because the sticky header would cover a
  ring on the box.

Without the option the static layout renders exactly as before, with no new
Tab stop.

## Consequences

- One Tab stop is added to a table with the option, even when its rows fit.
  Making it depend on whether the rows overflow would need a measurement before
  the first paint, and the server cannot make one.
- The table still renders every row. The option is for the rows a reader looks
  through, not for a data set that grows without bound.
- Columns pinned to a side are not part of the scroll padding, so a control
  scrolled sideways under one is not moved clear of it. A static table without
  the option has the same gap.
