---
id: ui-header-sort
title: Show the sort on a table header and sort from its label
owner: agent:claude
status: review
branch: feat/2332-ui-header-sort
area:
  - packages/ui/src/components/Table/Table.types.ts
  - packages/ui/src/components/Table/TableHeaderCell/**
  - packages/ui/src/components/Table/Table.sortSignRoom.test.tsx
  - packages/ui/src/components/Table/ARCHITECTURE.md
  - packages/ui/src/components/Table/TableBody/utils/**
  - packages/ui/src/components/Table/TableBodyCell/**
  - packages/ui/src/components/Table/TableBodyRows/**
  - packages/ui/src/components/Table/TableHeaderBand/TableHeaderBand.component.tsx
  - packages/ui/src/components/Table/contexts/TableConfig/ARCHITECTURE.md
  - packages/ui/src/components/Table/contexts/TableConfig/columns/actions/**
  - packages/ui/src/components/Table/contexts/TableConfig/columns/selectors/useGetPinnedColumn*
  - packages/ui/src/components/Table/contexts/TableConfig/columns/selectors/useGetColumnSortPlace.hook.ts
  - packages/ui/src/components/Table/contexts/TableConfig/columns/selectors/index.ts
  - packages/ui/src/components/Table/hooks/index.ts
  - packages/ui/src/components/Table/hooks/useSortSignRoom.hook.ts
  - packages/ui/src/components/Table/utils/getPinnedColumnOffsets.util.ts
  - packages/ui/src/components/Table/utils/hasSortSign.util*
  - packages/ui/src/components/Table/utils/hasTableChrome.util*
  - packages/ui/src/components/Table/utils/isHeaderSortable.util*
  - packages/ui/src/components/Table/utils/resolveTablePresentation.util*
  - packages/ui/src/contexts/TranslationsContext/TranslationsContext.constants.tsx
  - packages/ui/src/PATTERNS.md
  - apps/showcase/src/i18n/translations.es.tsx
  - packages/ui/src/components/Table/utils/resolveColumnWidth.util*
  - packages/ui/src/components/Table/utils/resolveStaticColumnWidths.util.ts
  - packages/ui/src/components/Table/utils/sortSign.constants.ts
  - packages/ui/src/components/Table/utils/sumColumnWidths.util.ts
  - packages/ui/src/components/Table/utils/withSortSign*
  - packages/ui/README.md
  - reports/api-surface/ui.txt
  - packages/ui/src/INVENTORY.md
  - packages/ui/src/stylex-module-paths.test.json
  - packages/devkit/assets/skills/lcabrera-packages/SKILL.md
  - .github/skills/lcabrera-packages/SKILL.md
  - apps/showcase/e2e/header-sort.spec.ts
  - apps/showcase/e2e/table-pinned-focus.spec.ts
  - docs/decisions/ADR-209-*
  - .changeset/devkit-header-sort.md
  - .changeset/ui-header-sort.md
started: 2026-12-29
updated: 2026-12-29
plan: (none)
pr: '#2334'
issue: #2332
---

## What

Show the sort on a table header and sort from its label

## Status / next

- Current step: built, waiting for review
- Blockers: none
- Next:
