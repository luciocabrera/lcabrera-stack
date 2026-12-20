---
id: ui-system-theme
title: Let the theme follow the device
owner: agent:claude
status: review
branch: feat/1718-ui-system-theme
area:
  - packages/ui/src/contexts/ThemeContext/**
  - packages/ui/src/types/theme.types.ts
  - packages/ui/src/utils/theme/**
  - packages/ui/src/utils/tests/*Theme*
  - packages/ui/src/design-system/themes/**
  - packages/ui/src/hooks/useTheme*
  - packages/ui/src/routing/actions/**
  - packages/ui/src/components/AppBackground/**
  - packages/ui/src/components/AppProviders/**
  - packages/ui/src/components/RootComponent/**
  - packages/ui/src/components/AppNavigation/NavigationFooter/**
  - packages/ui/src/components/Table/cellRenderers/**
  - packages/ui/src/components/Table/contexts/TableCellRendering/**
started: 2026-12-20
updated: 2026-12-20
plan: (none)
pr: (none)
issue: #1718
---

## What

`defaultTheme='system'` lets the first paint follow the device without
JavaScript, and `useTheme()` reports and sets the reader's preference.

## Status / next

- Current step: in review
- Blockers: none
- Next: merge, then delete this file
