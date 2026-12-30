---
id: ui-table-box-scroll
title: Give a table that scrolls in its own box its position back
owner: agent:claude
status: active
branch: fix/2375-ui-table-box-scroll
area:
  - packages/ui/src/components/Table/hooks/useScrollResetAfterLoad*
  - packages/ui/src/components/Table/hooks/useTableScrollRestoration*
  - packages/ui/src/components/Table/TableStaticContent/**
  - packages/ui/src/components/Table/TableContent/useTableContentRuntime*
  - packages/ui/src/components/Table/TablePageEnd/**
  - packages/ui/src/components/AppShell/**
  - packages/ui/src/components/Table/Table.scrollRestoration.test.tsx
  - packages/ui/src/components/Table/hooks/useRouterEntry*
  - packages/ui/src/components/Table/hooks/utils/*TableScroll*
  - packages/ui/src/components/Table/TableBody/TableBody.component.tsx
  - packages/ui/src/components/Table/TableBody/TableBody.types.ts
  - packages/ui/src/components/Table/TableContent/TableContent.*
  - packages/ui/src/hooks/use*Virtualization*
  - packages/ui/src/utils/scroll/**
  - packages/ui/src/utils/tests/stubTableBoxLayout*
  - apps/showcase/e2e/table-box-back.spec.ts
  - docs/decisions/ADR-215*
  - .changeset/ui-table-box-scroll.md
started: 2026-12-30
updated: 2026-12-31
plan: (none)
pr: #2412
issue: #2375
---

## What

Give a table that scrolls in its own box its position back

## Status / next

- Current step: built, waiting for review
- Blockers: none
- Next:
