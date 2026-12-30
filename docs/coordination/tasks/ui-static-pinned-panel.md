---
id: ui-static-pinned-panel
title: Keep the rows of a static table when its settings panel is pinned
owner: agent:claude
status: review
branch: fix/2423-ui-static-pinned-panel
area:
  - packages/ui/src/components/Table/TableStaticContent/**
  - packages/ui/src/components/Table/ARCHITECTURE.md
  - packages/ui/src/components/Table/Table.pagedStaticLayout.test.tsx
  - packages/ui/src/components/Table/Table.staticLayoutFill.test.tsx
  - packages/ui/src/components/Table/__snapshots__/Table.compactLayoutOff.test.tsx.snap
  - apps/showcase/e2e/table-pinned-panel.spec.ts
  - apps/showcase/src/features/showcase/ShowcasePage/TableCardsSection/PagedTables/PagedTables.component.tsx
  - .changeset/ui-static-pinned-panel.md
started: 2026-12-30
updated: 2026-12-30
plan: (none)
pr: #2424
issue: #2423
---

## What

Keep the rows of a static table when its settings panel is pinned

## Status / next

- Current step: built and measured, waiting for review
- Blockers: none
- Next: merge
