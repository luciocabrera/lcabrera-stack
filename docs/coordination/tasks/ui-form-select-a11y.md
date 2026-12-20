---
id: ui-form-select-a11y
title: Make the form's select work with a keyboard and a screen reader
owner: agent:claude
status: active
branch: fix/1726-ui-form-select-accessibility
area:
  - packages/ui/src/components/VirtualSelect/**
  - packages/ui/src/components/VirtualList/**
  - packages/ui/src/components/Form/fields/**
  - packages/ui/src/components/Form/FormFieldChrome/**
  - packages/ui/src/components/Form/Form.types.ts
  - packages/ui/src/components/Form/ARCHITECTURE.md
  - packages/ui/src/components/RadioOptionGroup/**
  - apps/showcase/e2e/settings.ts
  - apps/showcase/e2e/select.spec.ts
started: 2026-12-20
updated: 2026-12-20
plan: (none)
pr: (none)
issue: '#1726'
---

## What

The select becomes a combobox with a listbox of options, every form input points
at its error and its description, and the dropdown no longer closes itself.

## Status / next

- Current step: implementation
- Blockers: none
- Next: the full gate
