---
id: ui-theme-control-save
title: Let an app save the theme NavigationThemeControl picks
owner: agent:claude
status: review
branch: feat/1921-ui-theme-control-save
area:
  - packages/ui/src/components/AppNavigation/NavigationFooter/**
  - packages/ui/src/contexts/ThemeContext/**
  - packages/ui/src/contexts/GlobalSettingsContext/**
  - packages/ui/src/components/AppProviders/**
  - packages/ui/src/components/RootComponent/**
  - packages/ui/src/utils/theme/**
  - packages/ui/README.md
  - packages/ui/src/INVENTORY.md
  - reports/api-surface/ui.txt
  - .changeset/ui-theme-control-save.md
started: 2026-12-25
updated: 2026-12-25
plan: (none)
pr: '#2060'
issue: #1921
---

## What

Let an app save the theme NavigationThemeControl picks

## Status / next

- Current step: built; `onThemeChange` on RootComponent, AppProviders and ThemeProvider
- Blockers: none
- Next: verifier
