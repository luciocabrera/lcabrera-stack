---
id: ui-collapsed-footer-width
title: Size the collapsed sidebar's footer controls like its links
owner: agent:claude
status: active
branch: fix/2134-ui-collapsed-footer-width
area:
  - packages/ui/src/components/AppNavigation/NavigationFooter/**
  - packages/ui/src/components/AppNavigation/AppNavigation.stylex.ts
  - packages/ui/src/components/AppNavigation/AppNavigation.footerAlignment.test.ts
  - .changeset/ui-collapsed-footer-width.md
started: 2026-12-26
updated: 2026-12-26
plan: (none)
pr: (none)
issue: #2134
---

## What

Each control in the collapsed sidebar footer takes the box of a collapsed link.

## Status / next

- Merge waits until release 16 is on npm
