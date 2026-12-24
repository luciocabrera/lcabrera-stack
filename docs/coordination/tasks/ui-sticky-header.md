---
id: ui-sticky-header
title: A sticky header for document-scrolled pages that compacts on scroll
owner: agent:claude
status: active
branch: feat/1973-ui-sticky-header
area:
  - packages/ui/src/design-system/tokens/stickyHeader.stylex.ts
  - packages/ui/src/design-system/tokens/stickyHeader.test.ts
  - packages/ui/src/design-system/ARCHITECTURE.md
  - packages/ui/src/components/AppDocument/**
  - packages/ui/src/utils/tests/parseStylexRule.util*
  - packages/ui/src/stylex-module-paths.test.json
  - packages/ui/src/INVENTORY.md
  - packages/ui/README.md
  - packages/ui/package.json
  - reports/api-surface/**
  - docs/decisions/ADR-173-*.md
  - .changeset/ui-sticky-header.md
started: 2026-12-24
updated: 2026-12-24
plan: (none)
pr: '#1988'
issue: #1973
---

## What

A sticky header for document-scrolled pages that compacts on scroll

## Status / next

- Current step: implemented as the `stickyHeaderStyles` recipe; gate and PR
- Blockers: none
- Next:
