---
id: ui-table-cell-caret
title: Keep the caret of a controlled input in a table cell
owner: agent:claude
status: review
branch: fix/2240-ui-table-cell-caret
area:
  - packages/ui/src/components/Table/contexts/TableData/**
  - packages/ui/src/components/Table/contexts/TableConfig/TableConfigContext.provider*
  - packages/ui/src/components/Table/contexts/TableConfig/DeclaredColumnsContext*
  - packages/ui/src/components/Table/contexts/TableConfig/columns/columns.hooks*
  - packages/ui/src/components/Table/contexts/TableConfig/columns/selectors/useGetPinnedColumnPartition*
  - packages/ui/src/components/Table/utils/applyDeclaredRenders*
  - apps/showcase/src/features/showcase/ShowcasePage/EditableTableSection/**
  - packages/ui/src/components/Table/Table.controlledCell*
  - apps/showcase/e2e/table-cell-input*
started: 2026-12-27
updated: 2026-12-27
plan: (none)
pr: #2242
issue: #2240
---

## What

Keep the caret of a controlled input in a table cell

## Status / next

- Current step: in review
- Blockers: none
- Next:
