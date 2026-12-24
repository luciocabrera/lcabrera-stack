---
id: ui-control-invalid
title: Show an invalid TextInput, Textarea and Checkbox
owner: agent:claude
status: review
branch: feat/2003-ui-control-invalid
area:
  - packages/ui/src/components/TextInput/**
  - packages/ui/src/components/Textarea/**
  - packages/ui/src/components/Checkbox/**
  - packages/ui/src/components/Form/fields/formInput.stylex.ts
  - packages/ui/src/components/Form/fields/DateField/DateField.component.tsx
  - packages/ui/src/components/Form/fields/NumericFieldControl/NumericFieldControl.component.tsx
  - packages/ui/src/utils/isAriaInvalid*
  - packages/ui/src/components/Form/Form.serverErrors.test.tsx
  - packages/ui/README.md
  - packages/ui/src/INVENTORY.md
  - packages/ui/src/components/Form/ARCHITECTURE.md
  - .changeset/ui-control-invalid.md
started: 2026-12-24
updated: 2026-12-24
plan: (none)
pr: '#2004'
issue: #2003
---

## What

Show an invalid TextInput, Textarea and Checkbox

## Status / next

- Current step: in review on #2004; gate, CI and review green
- Blockers: none
- Next: merge once the threads are resolved
