---
id: ui-quick-search
title: Add a quick search bound to one column above a table
owner: agent:claude
status: review
branch: feat/2031-ui-quick-search
area:
  - packages/ui/src/components/Table/TableQuickFilters/**
  - packages/ui/src/components/Table/contexts/TableConfig/columns/actions/**
  - packages/ui/src/components/Table/contexts/TableData/data/actions/**
  - packages/ui/src/routing/actions/**
  - packages/ui/src/hooks/usePersistCookieAction.hook.ts
  - packages/ui/src/components/Table/TableLayout/useTablePersistence.hook.ts
  - packages/ui/src/components/Table/hooks/useAppliedFiltersChange.hook.ts
  - packages/ui/src/components/Table/utils/rebaseColumnFilters.util.ts
  - .changeset/ui-quick-search.md
  - .changeset/devkit-quick-search.md
started: 2026-12-29
updated: 2026-12-29
plan: (none)
pr: #2336
issue: #2031
---

## What

Add a quick search bound to one column above a table

## Status / next

- Current step: the search box is built and passed a usability test; in review
- Blockers: none
- Next: lists, dates and yes/no filters in the same bar, under their own issue
