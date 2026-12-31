---
id: way-back-to-start
title: feat(ui): let a reader go back to the starting order of a list
owner: agent:claude
status: review
branch: feat/2379-way-back-to-start
area:
  - packages/ui/src/components/Table/hooks/useStartingSorting*
  - packages/ui/src/components/Table/hooks/useReaderSort*
  - packages/ui/src/components/Table/TableHeaderCell/TableHeaderActionsMenu/SortActions/**
  - packages/ui/src/components/Table/TableSettingsDrawer/TableDrawerContext/actions/useResetSorting*
  - packages/ui/src/components/Table/ColumnSettingsDrawer/SortingSection/**
  - packages/ui/src/components/Icons/RestoreIcon/**
  - packages/ui/src/components/Table/TableActiveFilters/**
  - packages/ui/src/components/Table/TableCardsSort/**
  - packages/ui/src/routing/loaders/createTableRouteLoader*
started: 2026-12-30
updated: 2026-12-31
plan: (none)
pr: #2447
issue: #2379
---

## What

feat(ui): let a reader go back to the starting order of a list

## Status / next

- Current step: review of #2447
- Blockers: #2429 merges first
- Next: take main in and merge
