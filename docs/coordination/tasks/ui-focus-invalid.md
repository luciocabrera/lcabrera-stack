---
id: ui-focus-invalid
title: Take the reader to the first invalid field after a failed submit
owner: agent:claude
status: active
branch: fix/1733-ui-focus-first-invalid-field
area:
  - packages/ui/src/components/Form/contexts/**
  - packages/ui/src/components/Form/FormBody/**
  - packages/ui/src/components/Form/FormFields/FormFieldGroup/**
  - packages/ui/src/components/Form/FormFields/FormFieldTabs/**
  - packages/ui/src/components/Form/fields/useFormField.hook.ts
  - packages/ui/src/components/Form/hooks/**
  - apps/showcase/e2e/form-errors.spec.ts
  - .changeset/ui-form-focus-invalid-field.md
started: 2026-12-20
updated: 2026-12-20
plan: (none)
pr: (none)
issue: #1733
---

## What

A failed submit focuses the first invalid field and scrolls it into view, for
client errors and for `serverErrors`. A collapsed group or an inactive tab that
holds the field opens first.

## Status / next

- Current step: implementation
- Blockers: none
- Next: browser checks, then review
