---
id: ui-early-typed-text
title: Keep what a reader types before a form's scripts load
owner: agent:claude
status: active
branch: fix/1728-ui-early-typed-text
area:
  - packages/ui/src/components/Form/Form.earlyInput.test.tsx
  - packages/ui/src/components/Form/fields/**
  - packages/ui/src/components/Form/utils/getEarlyText.util*
  - packages/ui/src/components/Form/utils/readEarlyTextarea.util*
  - packages/ui/src/components/Form/utils/restoreEarlyTextarea.service*
  - packages/ui/src/components/Form/ARCHITECTURE.md
  - .changeset/ui-early-typed-text.md
started: 2026-12-26
updated: 2026-12-27
plan: (none)
pr: #2161
issue: #1728
---

## What

A form takes over what its native fields hold when it hydrates.

## Status / next

- Merge waits until release 16 is cut
