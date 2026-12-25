---
governs:
  - ui
---

# ADR-189 — An agenda groups a week by day and draws wall-clock rows in one time zone

**Status:** Accepted

**Date:** 2026-12-25

**Issue:** [#1906](https://github.com/luciocabrera/lcabrera-stack/issues/1906)

**Relates to:** [ADR-156](ADR-156-one-locale-for-the-app-taken-from-its-language.md)

## Context

`Agenda` draws time slots for several resources over a day or a week, and an
installer schedules against it. Four choices shape it, and each looks as
reasonable the other way round:

- A week of several resources has two axes to nest: each day split into its
  resources, or each resource split into its days.
- Events are instants, and the grid shows them in a time zone. A day with a
  daylight-saving change is 23 or 25 hours long in that zone, so rows of
  elapsed time and rows of wall-clock time stop agreeing on that day.
- A free slot is a link an installer gives through `getSlotHref`, and it has
  to work before the JavaScript loads.
- The package's other selectable grids, the Table and `Heatmap`, keep one tab
  stop and reuse the Table's key map.

## Options considered

1. **Group a week by resource.** Each resource's seven days sit side by side,
   so one person's week reads as a block. Rejected: the resources at one moment
   end up seven columns apart, which is the comparison a booking needs most,
   and the week no longer reads as the day view repeated.
2. **Group a week by day.** Each day's header spans its resources, and the
   resources stay in the same order under every day. Chosen.
3. **A separate grid per resource.** Rejected: the time column repeats, and
   moving between resources leaves the grid, so one tab stop cannot cover it.

## Decision

- **A week is grouped by day.** A day header is a `th scope="colgroup"`
  spanning its resources, and each resource header under it is a
  `th scope="col"`. A day view is the same table with one day.
- **Rows are wall-clock rows in one IANA `timeZone`.** The grid places a
  10:00 event in the 10:00 row on every day, including one with a
  daylight-saving change. A wall time is turned into an instant the way
  Temporal's `compatible` disambiguation does: a time the clocks skip moves
  forward, and a time they repeat takes its first occurrence. A slot ends
  `slotMinutes` after its start, as Temporal's `add` of minutes does, so a
  slot in the repeated hour ends with its first occurrence. A slot is closed
  when the clocks do not show its start, as in the skipped hour, or when they
  change during it. A slot is busy when an event is drawn in its row or
  overlaps the time from its start to its end, and open when that time lies
  inside one of its resource's open ranges. An event starts in the row of its
  wall-clock start, and one whose wall-clock end falls before its start,
  because the clocks went back during it, is drawn for the time that actually
  passed.
- **The time zone maths uses `Intl`.** The wall time of an instant comes from
  `Intl.DateTimeFormat#formatToParts`, and an instant from a wall time is
  found by trying the offsets a day either side. Temporal is not yet Baseline,
  as Safari does not ship it, and a polyfill would be a new runtime dependency
  for a calculation `Intl` already answers.
- **Every slot is rendered, with no virtualization.** The server renders the
  whole grid, so each free slot's link exists before hydration. A day has at
  most one row per slot of 24 hours, so the row count is bounded by
  `slotMinutes`, not by the data.
- **The table is a grid only when something can be selected.** With a free
  slot or an event to select, the `<table>` takes `role="grid"` and one roving
  tab stop over the free slots and the events, moved by the Table's key map
  and then by time across columns. With nothing to select it stays a plain
  table. A key that has nowhere to go is left to the browser rather than
  swallowed, so the page still scrolls at the grid's edge.
- **The view is a union.** `view` is `'day' | 'week'`, and the layout is
  built from the list of dates a view shows, so a further view value adds a
  case rather than a prop.

## Consequences

- A week of many resources is wide: its column count is the resources times
  seven. The grid scrolls sideways, with the time column and the head sticky,
  and `agendaVars.columnMinWidth` is the lever for how wide it gets.
- One person's week is not contiguous. A reader following one resource across
  a week reads every day's column for it, and there is no option to regroup.
- A short slot length makes a long table. Fifteen-minute slots over a whole
  day are rendered in full on the server and the client, which is the cost of
  links that work without JavaScript.
- On a day the clocks go back, the rows of the repeated hour stand for both
  occurrences of it. An event in the second occurrence sits in the same rows
  as one in the first, so two such events of one resource are drawn side by
  side as an overlap, and a free slot there selects the first occurrence. An
  event in the second occurrence makes its rows busy, so the free time of the
  second occurrence cannot be selected. An event drawn from a wall-clock start
  before the change can cover the first occurrence of a later row it is not
  drawn in, and that row is busy with no block in it.
- An installer that wants another time zone per resource has to draw a grid
  per zone; the grid has one.

## Alternatives considered

- **Rows of elapsed time from midnight.** Rejected: on a daylight-saving day
  every event after the change sits an hour away from its wall-clock row, and
  the row labels stop matching the times in the events.
- **Virtualize the rows like the Table.** Rejected: rows outside the window
  would not exist in the server markup, so their slot links would not work
  before hydration, and the bounded row count does not need it.
- **`role="grid"` always.** Rejected: a grid with no tab stop announces an
  interactive widget a keyboard user cannot enter.

## References

- [#1906](https://github.com/luciocabrera/lcabrera-stack/issues/1906)
- [#2061](https://github.com/luciocabrera/lcabrera-stack/issues/2061), the month view
- [Temporal disambiguation](https://tc39.es/proposal-temporal/docs/timezone.html#ambiguity-due-to-dst-or-other-time-zone-offset-changes)
