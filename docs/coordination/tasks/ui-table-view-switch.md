---
id: ui-table-view-switch
title: Let the reader switch a table between table, cards and adaptive
owner: agent:claude
status: review
branch: feat/2296-ui-table-view-switch
area:
  - packages/ui/src/components/Table/**
  - .changeset/ui-table-view-switch.md
  - packages/ui/src/contexts/GlobalSettingsContext/actions/useSetGlobalTableView.hook.ts
  - packages/ui/src/utils/globalSettings/toGlobalTable*
  - apps/showcase/src/features/showcase/ShowcasePage/TableCardsSection/**
  - apps/showcase/e2e/table-view-switch.spec.ts
  - docs/decisions/ADR-206-*
started: 2026-12-28
updated: 2026-12-28
plan: (none)
pr: #2297
issue: #2296
---

## What

Let the reader switch a table between table, cards and adaptive

## Status / next

- Current step: in review
- Blockers: none
- Next: merge after release 28
