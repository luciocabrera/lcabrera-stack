---
id: ui-table-default-sorting
title: feat(ui): a default sort for createTableRouteLoader
owner: agent:claude
status: review
branch: feat/1993-ui-table-default-sorting
area:
  - packages/ui/src/routing/loaders/**
  - packages/ui/src/routing/shared/**
  - .changeset/ui-table-default-sorting.md
  - packages/ui/src/components/Table/Table.types.ts
  - packages/ui/src/utils/urlState/**
  - packages/ui/src/components/Table/contexts/TableConfig/columns/actions/**
  - packages/ui/src/components/Table/contexts/TableConfig/grouping/actions/useSetTableGrouping.hook.ts
  - docs/decisions/ADR-177-a-route-default-sort-makes-unsorted-a-state-the-url-must-carry.md
started: 2026-12-24
updated: 2026-12-24
plan: (none)
pr: #2011
issue: #1993
---

## What

feat(ui): a default sort for createTableRouteLoader

## Status / next

- Current step: in review on #2011
- Blockers: none
- Next: merge, then delete this file
