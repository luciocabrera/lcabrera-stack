---
id: ui-date-cells
title: Use a column's time zone and time style in date cells
owner: agent:claude
status: review
branch: fix/1746-ui-date-cell-options
area:
  - packages/ui/src/components/Table/TableBodyCell/utils/**
  - packages/ui/src/components/Table/TableGroupAggregate/TableGroupAggregate.test.tsx
  - packages/ui/src/components/Table/Table.timeZone.test.tsx
  - packages/ui/README.md
  - .changeset/ui-date-cell-options.md
started: 2026-12-20
updated: 2026-12-20
plan: (none)
pr: (none)
issue: #1746
---

## What

A date cell follows every option its column's `format.date` names, including
`timeZone` and `timeStyle`.

## Status / next

- Current step: built, ready for review
- Blockers: none
- Next: review
