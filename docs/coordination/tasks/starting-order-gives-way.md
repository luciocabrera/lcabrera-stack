---
id: starting-order-gives-way
title: Let a list's starting order give way to the first pick
owner: agent:claude
status: active
branch: feat/2358-starting-order-gives-way
area:
  - packages/ui/src/components/Table/contexts/TableConfig/columns/actions/**
  - packages/ui/src/components/Table/utils/getNewSortingBasedOnColumnKey*
  - packages/ui/src/components/Table/utils/hasSameSorting*
  - packages/ui/src/components/Table/utils/hasTableChrome*
  - packages/ui/src/components/Table/TableHeaderCell/**
  - packages/ui/src/routing/loaders/createTableRouteLoader*
  - apps/showcase/src/routes/skill-scores/**
  - apps/showcase/e2e/starting-order.spec.ts
started: 2026-12-29
updated: 2026-12-29
plan: (none)
pr: #2366
issue: #2358
---

## What

A list's starting order, set with `defaultSorting`, gives way to the first column a
reader picks. The sort action also takes `replacesColumnKey` and
`shouldKeepDefaultSorting`, for a control that lists the sorted columns (#2352).

## Status / next

- Current step: built, waiting for the independent check
- Blockers: none
- Next: the review point on `Table.quickSearch.test.tsx`, after #2355 is merged
