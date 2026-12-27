---
id: ui-form-autofill
title: Stop form fields from asking for a one-time code
owner: agent:claude
status: review
branch: fix/1793-ui-form-autofill
area:
  - packages/ui/src/components/Form/fields/TextField/**
  - packages/ui/src/components/Form/fields/NumericFieldControl/**
  - packages/ui/src/components/Table/filters/filters.constants.ts
  - packages/ui/src/components/Table/filters/NumberFilterInput/NumberFilterInput.component.test.tsx
  - packages/ui/src/components/Table/filters/DateFilterInput/DateFilterInput.component.test.tsx
  - packages/ui/src/components/Form/fields/NumberField/NumberField.component.test.tsx
  - packages/ui/src/components/Form/fields/CurrencyField/CurrencyField.component.test.tsx
  - packages/ui/src/components/Form/Form.types.ts
  - packages/ui/src/constants/autofill.constants.ts
  - packages/ui/src/INVENTORY.md
  - packages/ui/README.md
  - apps/showcase/src/routes/login/Login.component.tsx
  - reports/api-surface/ui.txt
  - .changeset/ui-form-autofill.md
started: 2026-12-27
updated: 2026-12-27
plan: (none)
pr: 2192
issue: #1793
---

## What

Stop form fields from asking for a one-time code

## Status / next

- Current step: built, waiting for review
- Blockers: none
- Next: merge once the review passes
