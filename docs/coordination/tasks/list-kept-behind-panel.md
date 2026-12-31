---
id: list-kept-behind-panel
title: keep a list in place while a row's panel opens and closes
owner: agent:claude
status: active
branch: fix/2441-list-kept-behind-panel
area:
  - packages/ui/src/routing/shared/**
  - packages/ui/src/components/Table/TableRowActionsMenu/**
  - packages/ui/src/components/Table/TableCreateLink/**
  - packages/ui/src/components/Table/utils/toNestedLink*
  - packages/ui/src/components/Table/hooks/utils/getShouldApplyCellFocus*
  - apps/showcase/src/routes/enterprise-orders/**
  - apps/showcase/e2e/**
started: 2026-12-31
updated: 2026-12-31
plan: (none)
pr: '#2444'
issue: #2441
---

## What

keep a list in place while a row's panel opens and closes

## Status / next

- Current step: built and checked locally; waiting for #2412 to merge
- Blockers: none
- Next: merge main after #2412 and check Back after closing a panel
