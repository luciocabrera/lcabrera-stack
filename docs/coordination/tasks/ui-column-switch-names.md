---
id: ui-column-switch-names
title: Name each column switch in the settings drawer by its column
owner: agent:claude
status: active
branch: fix/2045-ui-column-switch-names
area:
  - packages/ui/src/components/Table/TableSettingsDrawer/ColumnOrderSection/ColumnOrderSectionBody/ColumnOrderItemContent/**
  - packages/ui/src/routing/loaders/createTableRouteLoader.defaultColumnVisibilityRender.test.tsx
  - .changeset/ui-column-switch-names.md
  - packages/ui/src/components/ToggleSwitch/**
  - packages/ui/README.md
  - packages/ui/src/INVENTORY.md
  - apps/showcase/e2e/columns.spec.ts
  - apps/showcase/e2e/grouping.spec.ts
  - reports/api-surface/**
started: 2026-12-25
updated: 2026-12-25
plan: (none)
pr: #2047
issue: #2045
---

## What

Name each column switch in the settings drawer by its column

## Status / next

- Current step: round 2, naming each switch by its visible label element
- Blockers: none
- Next: verifier
