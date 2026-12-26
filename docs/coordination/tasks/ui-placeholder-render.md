---
id: ui-placeholder-render
title: Do not call a column's render for loading rows
owner: agent:claude
status: active
branch: fix/2148-ui-placeholder-render
area:
  - packages/ui/src/components/Table/Table.placeholderRender.test.tsx
  - packages/ui/src/components/Table/TableBody/utils/buildTableBodyCellDescriptor.util*
  - packages/ui/src/components/Table/TableBody/utils/generatePlaceholderData.util*
  - packages/ui/src/components/Table/utils/isTablePlaceholderRow.util*
  - .changeset/ui-placeholder-render.md
started: 2026-12-26
updated: 2026-12-26
plan: (none)
pr: (none)
issue: #2148
---

## What

A `Table` given a promise draws its loading rows without calling a column's `render`.

## Status / next

- Merge waits until release 16 is cut
