---
id: server-date-calendar-days
title: Compare date filters by calendar day and add inclusive date operators
owner: agent:claude
status: review
branch: fix/2037-server-date-calendar-days
area:
  - packages/server/src/filters/**
  - packages/server/src/table-page/**
  - packages/server/README.md
  - packages/server/src/INVENTORY.md
  - packages/api/src/filters/**
  - packages/ui/src/types/filterOperators.types.ts
  - packages/ui/src/constants/filterOperators.constants.ts
  - packages/ui/src/components/Table/utils/**
  - packages/ui/src/components/Table/filters/**
  - packages/ui/src/utils/urlState/**
  - packages/ui/src/contexts/TranslationsContext/TranslationsContext.constants.tsx
  - packages/ui/README.md
  - packages/ui/src/INVENTORY.md
  - .changeset/**
  - apps/showcase/src/i18n/translations.es.tsx
  - apps/showcase/src/i18n/translations.es.test.tsx
  - reports/api-surface/**
started: 2026-12-25
updated: 2026-12-25
plan: (none)
pr: https://github.com/luciocabrera/lcabrera-stack/pull/2038
issue: #2037
---

## What

Compare date filters by calendar day and add inclusive date operators

## Status / next

- Current step: gate green, PR ready for review
- Blockers: none
- Next: verifier and review
