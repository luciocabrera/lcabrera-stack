---
id: ui-narrow-pinned-panel
title: keep rows in reach when a panel is pinned in a narrow table
owner: agent:claude
status: review
branch: fix/2430-ui-narrow-pinned-panel
area:
  - packages/ui/src/components/SidePanel/SidePanelHeaderToolbar/**
  - packages/ui/src/components/Table/TableDrawersSection/**
  - packages/ui/src/components/Table/TableStaticContent/TableStaticFrame/**
  - packages/ui/src/components/Table/TableStaticContent/TableCornerBar/**
  - packages/ui/src/components/Table/TableStaticContent/TableStaticContent.stylex.ts
  - packages/ui/src/components/Table/TableContent/TableContent.component.tsx
  - packages/ui/src/components/Table/TableSettingsDrawer/**
  - packages/ui/src/components/Table/ColumnSettingsDrawer/**
  - packages/ui/src/components/Table/utils/focusButtonNamed.service*
  - packages/ui/src/components/Table/contexts/TableConfig/meta/selectors/**
  - packages/ui/src/components/Table/contexts/TableConfig/columns/actions/utils/resolveSettingsStatePatch.util*
  - packages/ui/src/components/Table/utils/*PanelRoom.util*
  - packages/ui/src/components/Table/utils/isPanelPinned.util*
  - packages/ui/src/components/Table/utils/resolveSettingsPanelWidth.util*
  - packages/ui/src/components/Table/utils/getColumnSettingsNextStatePatch.util*
  - packages/ui/src/components/Table/Table.pinnedPanelRoom.test.tsx
  - apps/showcase/e2e/table-pinned-panel.spec.ts
  - apps/showcase/e2e/table-cards.spec.ts
started: 2026-12-31
updated: 2026-12-31
plan: (none)
pr: #2433
issue: #2430
---

## What

keep rows in reach when a panel is pinned in a narrow table, and let "Close
drawer" close a pinned panel (#2435). Give the focus back when a panel closes
(#2437), and drop the empty bar above the cards of a static table (#2438)

## Status / next

- Current step: built, waiting for review
- Blockers: none
- Next: independent verification
