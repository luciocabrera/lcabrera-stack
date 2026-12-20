---
id: ui-decimal-comma-1772
title: Keep a decimal comma in a Form currency or number field
owner: agent:claude
status: active
branch: fix/1772-ui-decimal-comma
area:
  - packages/ui/src/components/Form/**
  - packages/ui/src/contexts/TranslationsContext/**
  - packages/ui/README.md
  - packages/ui/src/INVENTORY.md
  - apps/showcase/src/i18n/**
  - apps/showcase/e2e/form-decimal-comma.spec.ts
  - reports/api-surface/ui.txt
  - .changeset/ui-form-decimal-comma.md
started: 2026-12-20
updated: 2026-12-20
plan: (none)
pr: (none)
issue: #1772
---

## What

A `currency` or `number` Form field reads the decimal separator of the app's
locale, keeps the value the reader meant, and shows an error for text that does
not read as a number instead of dropping characters.

## Status / next

- Current step: implementation
- Blockers: none
- Next: gate, then review
