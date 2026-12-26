---
id: ui-named-themes
title: Named themes each reader picks
owner: agent:claude
status: review
branch: feat/2114-ui-named-themes
area:
  - packages/ui/src/contexts/ThemeContext/**
  - packages/ui/src/types/theme.types.ts
  - packages/ui/src/utils/theme/**
  - packages/ui/src/components/AppProviders/**
  - packages/ui/src/components/RootComponent/**
  - packages/ui/src/components/AppBackground/**
  - packages/ui/src/components/AppDocument/**
  - packages/ui/src/components/AppNavigation/NavigationFooter/**
  - packages/ui/src/components/ThemePicker/**
  - packages/ui/src/components/Select/**
  - packages/ui/src/design-system/tokens/colors.*
  - packages/ui/src/design-system/tokens/documentColors.*
  - packages/ui/src/routing/actions/**
  - packages/ui/src/routing/shared/getRootLoaderData.*
  - apps/showcase/src/theme/**
  - apps/showcase/src/root/**
  - apps/showcase/e2e/themes.spec.ts
  - apps/showcase/e2e/evals/evalsPage.ts
started: 2026-12-26
updated: 2026-12-26
plan: (none)
pr: #2117
issue: #2114
---

## What

Named themes each reader picks

## Status / next

- Current step: review fixes done: one colour table, saves in order, and the showcase uses named themes; waiting for review
- Blockers: none
- Next: blind verification of the pull request
