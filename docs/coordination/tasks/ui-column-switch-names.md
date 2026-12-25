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
started: 2026-12-25
updated: 2026-12-25
plan: (none)
pr: (none)
issue: #2045
---

## What

Name each column switch in the settings drawer by its column

## Status / next

- Current step: switches named through aria-labelledby; gate run
- Blockers: none
- Next: verifier
