---
id: ui-tooltip-link-enter
title: Open a collapsed navigation link with Enter
owner: agent:claude
status: review
branch: fix/2170-ui-tooltip-link-enter
area:
  - packages/ui/src/components/Tooltip/**
  - packages/ui/src/components/NavLink/NavLink.component.tsx
  - apps/showcase/e2e/navigation-keyboard.spec.ts
  - apps/showcase/e2e/hydration.ts
  - apps/showcase/e2e/themes.spec.ts
  - apps/showcase/e2e/page-transition.spec.ts
  - .changeset/ui-tooltip-link-enter.md
started: 2026-12-27
updated: 2026-12-27
plan: (none)
pr: '#2172'
issue: #2170
---

## What

A tooltip leaves the keys of the link or button inside it alone and adds no tab stop around it.

## Status / next

- Release 18
