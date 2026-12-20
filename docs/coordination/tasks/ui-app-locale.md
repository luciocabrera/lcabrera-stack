---
id: ui-app-locale
title: Format dates and numbers in the app's language
owner: agent:claude
status: review
branch: feat/1723-ui-app-locale
area:
  - packages/utils/src/formatters/**
  - packages/utils/src/comparison/**
  - packages/ui/src/contexts/LanguageContext/**
  - packages/ui/src/contexts/TranslationsContext/**
  - packages/ui/src/components/AppProviders/**
  - packages/ui/src/components/RootComponent/**
  - packages/ui/src/components/LineChart/**
  - packages/ui/src/components/TrendSparkline/**
  - packages/ui/src/components/Form/fields/CurrencyField/**
  - packages/ui/src/components/Form/fields/FormFieldDisplay/**
  - packages/ui/src/components/Table/TableCellDelta/**
  - packages/ui/src/components/Table/cellRenderers/**
  - packages/ui/src/components/Table/TableBody/utils/**
  - packages/ui/src/components/Table/TableSettingsDrawer/DetailsSection/**
  - packages/ui/src/components/Table/utils/**
  - apps/showcase/src/i18n/**
  - docs/decisions/ADR-156-*.md
  - scripts/lib/shipped-docs-tarball.test.mjs
started: 2026-12-20
updated: 2026-12-20
plan: (none)
pr: (none)
issue: #1723
---

## What

One locale for the whole app, taken from the reader's language unless the app sets
another one. Dates, numbers, currency symbols and client-side text sorting follow it.
A `locale` on a table or a column still wins.

## Status / next

- Current step: review
- Blockers: none
