---
id: ui-table-lines
title: Let a table leave out its stripes and column lines
owner: agent:claude
status: active
branch: feat/1725-ui-table-stripes-and-lines
area:
  - packages/ui/src/components/Table/Table.*
  - packages/ui/src/components/Table/ARCHITECTURE.md
  - packages/ui/src/components/Table/TableBase/**
  - packages/ui/src/components/Table/TableBodyCell/**
  - packages/ui/src/components/Table/TableBodyRows/**
  - packages/ui/src/components/Table/TableHeaderCell/**
  - packages/ui/src/components/Table/TableRow/**
  - packages/ui/src/components/Table/TableHeaderBand/**
  - packages/ui/src/components/Table/TableGrid/**
  - packages/ui/src/components/Table/TableSettingsDrawer/DetailsSection/**
  - packages/ui/src/components/Table/contexts/TableConfig/**
  - packages/ui/src/components/Table/utils/**
  - packages/ui/src/INVENTORY.md
  - packages/ui/README.md
  - reports/api-surface/ui.txt
  - .changeset/ui-table-lines.md
started: 2026-12-20
updated: 2026-12-20
plan: (none)
pr: (none)
issue: #1725
---

## What

`<Table>` gets `isStriped` and a prop for the lines between columns, both on by
default, and the static layout shows the lines between its rows.

## Status / next

- Current step: implementation
- Blockers: none
- Next: review
