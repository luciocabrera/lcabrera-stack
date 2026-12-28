---
id: ui-form-leave-guard
title: feat(ui): ask before any navigation leaves a form with unsaved changes
owner: agent:claude
status: review
branch: feat/2236-ui-form-leave-guard
area:
  - packages/ui/src/components/Form/**
  - packages/ui/src/components/Modal/**
  - packages/ui/src/INVENTORY.md
  - packages/ui/README.md
  - apps/showcase/e2e/order-form-leaving.spec.ts
  - docs/decisions/ADR-205-a-form-asks-before-a-navigation-loses-its-changes.md
  - reports/api-surface/ui.txt
  - .changeset/form-asks-before-leaving.md
started: 2026-12-28
updated: 2026-12-28
plan: (none)
pr: #2271
issue: #2236
---

## What

feat(ui): ask before any navigation leaves a form with unsaved changes

## Status / next

- Current step: in review.
- Blockers: none
- Next:
