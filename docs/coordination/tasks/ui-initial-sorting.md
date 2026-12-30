---
id: ui-initial-sorting
title: Let initialSorting give way to the first pick
owner: agent:claude
status: active
branch: feat/2408-ui-initial-sorting
area:
  - packages/ui/src/components/Table/contexts/TableConfig/TableConfigContext.provider*
  - packages/ui/src/components/Table/Table.initialSorting*
  - .changeset/ui-initial-sorting-gives-way.md
started: 2026-12-30
updated: 2026-12-30
plan: (none)
pr: #2410
issue: #2408
---

## What

The `initialSorting` of a `Table` gives way to the first column a reader picks, by the rules of ADR-177.

## Status / next

- Current step: built, waits for review on #2410
- Blockers: none
- Next: independent check, then merge
