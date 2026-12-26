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
  - .changeset/ui-early-typed-text.md
started: 2026-12-26
updated: 2026-12-26
plan: (none)
pr: (none)
issue: #1728
---

## What

A form takes over what its native fields hold when it hydrates.

## Status / next

- Merge waits until release 16 is cut
