---
id: ui-static-scroll
title: Let a static table scroll inside itself with its header in view
owner: agent:claude
status: active
branch: feat/1749-ui-static-table-scroll
area:
  - packages/ui/src/components/Table/TableStaticContent/**
  - packages/ui/src/components/Table/TableEmptyState/**
  - packages/ui/src/components/Table/TableGrid/TableGridContent.component.tsx
  - packages/ui/src/components/Table/hooks/useTableHeaderHeight.hook.ts
  - packages/ui/src/components/Table/Table.types.ts
  - packages/ui/src/components/Table/utils/splitTableProps.util.ts
  - apps/showcase/src/routes/evals/cost/**
  - apps/showcase/e2e/evals/cost-scroll.spec.ts
  - docs/decisions/ADR-160-a-static-table-may-fill-its-parent-and-scroll-under-its-header.md
  - .changeset/ui-static-table-scroll.md
started: 2026-12-20
updated: 2026-12-20
plan: (none)
pr: (none)
issue: #1749
---

## What

A `Table` in the static layout gets one option that makes it take its parent's
height and scroll inside itself, with the header in view.

## Status / next

- Current step: implementation and tests
- Blockers: none
- Next: the quality gate
