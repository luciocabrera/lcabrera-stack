---
id: ui-select-webkit-text
title: Show the whole text of a native select in WebKit
owner: agent:claude
status: review
branch: fix/2171-ui-select-webkit-text
area:
  - packages/ui/src/components/Select/**
  - packages/ui/src/components/Form/fields/formInput.stylex.ts
  - packages/ui/src/design-system/tokens/touchText.test.ts
  - packages/ui/README.md
  - packages/ui/src/INVENTORY.md
  - packages/ui/src/components/Table/TableSettingsDrawer/GroupingSection/ActiveGroupKeyList/GroupKeyPeriodSelect/**
  - .changeset/ui-select-webkit-text.md
started: 2026-12-27
updated: 2026-12-27
plan: (none)
pr: '#2175'
issue: #2171
---

## What

`Select` draws its own arrow and drops its block padding, so WebKit shows its whole text at every size.

## Status / next

- Release 18
