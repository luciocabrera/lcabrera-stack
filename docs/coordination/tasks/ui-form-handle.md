---
id: ui-form-handle
title: feat(ui): set a Form's values from outside through a ref
owner: agent:claude
status: review
branch: feat/1995-ui-form-handle
area:
  - packages/ui/src/components/Form/Form.types.ts
  - packages/ui/src/components/Form/Form.component.tsx
  - packages/ui/src/components/Form/FormHandle/**
  - packages/ui/src/components/Form/contexts/FormContext/**
  - packages/ui/src/components/Form/Form.handle.test.tsx
  - packages/ui/src/components/Form/ARCHITECTURE.md
  - packages/ui/README.md
  - packages/ui/src/INVENTORY.md
  - docs/decisions/ADR-176-*.md
  - reports/api-surface/ui.txt
  - .changeset/ui-form-handle.md
started: 2026-12-24
updated: 2026-12-24
plan: (none)
pr: '#1996'
issue: #1995
---

## What

feat(ui): set a Form's values from outside through a ref

## Status / next

- Current step: in review on #1996
- Blockers: none
- Next: merge on approval, then item 3 of #1972 once #1979 has merged
