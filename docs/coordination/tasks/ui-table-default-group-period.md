---
id: ui-table-default-group-period
title: Let a column set its default grouping period and leave out raw
owner: agent:claude
status: review
branch: feat/2041-ui-table-default-group-period
area:
  - packages/ui/src/components/Table/TableSettingsDrawer/GroupingSection/**
  - packages/ui/src/components/Table/TableSettingsDrawer/TableDrawerContext/**
  - packages/ui/src/components/Table/contexts/TableConfig/grouping/**
  - packages/ui/src/components/Table/Table.types.ts
  - packages/ui/src/components/Table/utils/resolveInitialGroupKeyPeriod.util*
  - packages/ui/src/components/Table/TableHeaderCell/TableHeaderActionsMenu/GroupActions/**
  - packages/ui/src/components/Table/TableSettingsDrawer/ColumnOrderSection/ColumnOrderSectionContext/actions/**
  - reports/api-surface/ui.txt
  - packages/ui/README.md
  - packages/ui/src/INVENTORY.md
  - .changeset/**
started: 2026-12-25
updated: 2026-12-25
plan: (none)
pr: #2043
issue: #2041
---

## What

Let a column set its default grouping period and leave out raw

## Status / next

- Current step: implemented, gate green, PR #2043 up for review
- Blockers: none
- Next: review and merge
