---
id: ui-date-filter
title: Compare days in the date filter of a table
owner: agent:claude
status: review
branch: fix/1755-ui-date-filter-days
area:
  - packages/ui/src/components/Table/utils/matches*Filter.util*
  - packages/ui/src/components/Table/utils/deriveLocalRows.util*
  - packages/ui/src/components/Table/utils/create*Reader.util*
  - packages/ui/src/components/Table/utils/isDayWithoutTime.util*
  - packages/ui/src/components/Table/hooks/useTableDataState.hook.ts
  - packages/ui/src/components/Table/Table.timeZone.test.tsx
started: 2026-12-20
updated: 2026-12-20
plan: (none)
pr: (none)
issue: #1755
---

## What

The date filter of a table that filters in the browser compares days instead of
instants. The day is the one the cell shows, in the column's `timeZone` or the
zone of the runtime.

## Status / next

- Current step: ready for review
- Blockers: none
- Next: merge
