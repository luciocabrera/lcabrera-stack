---
id: ui-tab-panel-edges
title: Line up a tab panel's edges with the strip and the Form footer
owner: agent:claude
status: review
branch: fix/2020-ui-tab-panel-edges
area:
  - packages/ui/src/components/Tabs/**
  - packages/ui/src/components/Form/FormFields/FormFieldTabs/**
  - packages/ui/src/components/Form/ARCHITECTURE.md
  - packages/ui/src/components/Form/FormFields/FormFieldsList/**
  - packages/ui/src/components/Form/FormFooter/FormFooterActions/**
  - packages/ui/src/components/Modal/ARCHITECTURE.md
  - packages/ui/src/hooks/useHasOverflowed.hook*
  - packages/ui/src/INVENTORY.md
  - packages/ui/README.md
  - apps/showcase/src/routes/enterprise-orders/OrderFormModal/**
  - docs/decisions/ADR-181-*
  - .changeset/ui-tab-panel-edges.md
started: 2026-12-25
updated: 2026-12-25
plan: (none)
pr: https://github.com/luciocabrera/lcabrera-stack/pull/2028
issue: #2020
---

## What

Line up a tab panel's edges with the strip and the Form footer

## Status / next

- Current step: in review, #2020 and #2023 in one PR
- Blockers: none
- Next: merge, then delete this file
