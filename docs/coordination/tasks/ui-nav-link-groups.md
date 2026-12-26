---
id: ui-nav-link-groups
title: Group navigation links under headings that fold
owner: agent:claude
status: active
branch: feat/2141-ui-nav-link-groups
area:
  - packages/ui/src/components/Navbar/**
  - packages/ui/src/components/AppNavigation/NavigationBody/**
  - packages/ui/src/components/AppNavigation/AppNavigation.groups.test.tsx
  - packages/ui/src/contexts/GlobalSettingsContext/**
  - packages/ui/src/utils/globalSettings/**
  - packages/ui/src/types/globalSettings.types.ts
  - apps/showcase/src/root/getNavigationItems*
  - .changeset/ui-nav-link-groups.md
  - apps/showcase/src/root/Root.component.test.tsx
  - docs/product/requirements/my-navigation-links-sit-in-groups-each-reader-folds.md
started: 2026-12-26
updated: 2026-12-26
plan: (none)
pr: '#2142'
issue: #2141
---

## What

Group navigation links under headings that fold

## Status / next

- Current step: built and measured in a browser; merge waits for release 15 and #2117
- Blockers: none
- Next:
