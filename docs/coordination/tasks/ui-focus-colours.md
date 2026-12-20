---
id: ui-focus-colours
title: Give the focus, hover and active colours values a browser accepts
owner: agent:claude
status: review
branch: fix/1744-ui-focus-hover-colours
area:
  - packages/ui/src/design-system/**
  - packages/ui/src/utils/tests/*Theme*
  - packages/ui/src/utils/tests/*Color*
  - packages/ui/src/components/DraggableList/DraggableListItem/DraggableListItem.stylex.ts
  - packages/ui/src/components/Form/fields/formInput.stylex.ts
  - packages/ui/src/components/Form/FormFields/FormFieldGroup/FormFieldGroup.stylex.ts
  - packages/ui/src/components/Heatmap/HeatmapAxisLabels/HeatmapAxisLabels.stylex.ts
  - packages/ui/src/components/Tabs/TabsContent/TabsContent.stylex.ts
  - packages/ui/src/components/ToggleSwitch/ToggleSwitch.stylex.ts
  - packages/ui/src/components/VirtualList/VirtualListFooter/VirtualListFooter.stylex.ts
  - packages/ui/src/components/VirtualSelect/VirtualSelectTrigger/VirtualSelectTrigger.stylex.ts
started: 2026-12-20
updated: 2026-12-20
plan: (none)
pr: (none)
issue: #1744
---

## What

The focus, hover and active colour tokens of the built-in themes hold relative
colours no browser parses, so the declarations that use them are dropped. Give
each a literal value, test every colour token against a strict grammar, and make
the keyboard focus visible on every control.

## Status / next

- Current step: ready for review
- Blockers: none
- Next: open the pull request
