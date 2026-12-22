---
id: navlink-opens-in-new-tab
title: Open a NavLink in a new tab with a screen-reader hint
owner: agent:claude
status: review
branch: feat/1815-navlink-opens-in-new-tab
area:
  - packages/ui/src/components/NavLink/**
  - packages/ui/src/components/Navbar/**
  - packages/ui/src/contexts/TranslationsContext/TranslationsContext.constants.tsx
  - packages/ui/src/components/Form/fields/NumericFieldControl/**
  - packages/ui/src/hooks/useIsHydrated.hook*
  - packages/ui/src/INVENTORY.md
  - reports/api-surface/ui.txt
  - .changeset/ui-navlink-opens-in-new-tab.md
started: 2026-12-22
updated: 2026-12-22
plan: (none)
pr: #1818
issue: #1815
---

## What

`NavLink` takes `opensInNewTab`: `target="_blank"`, `rel="noopener"` and a
visually hidden hint read from `navigation.opensInNewTab`. A link to another
origin never matches `aria-current` or the active style and turns prefetch off.

## Status / next

- Current step: implementation
- Blockers: none
- Next: gate, commit
