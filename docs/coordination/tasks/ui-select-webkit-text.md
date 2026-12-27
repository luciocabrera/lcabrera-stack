---
id: ui-select-webkit-text
title: Show the whole text of a native select in WebKit
owner: agent:claude
status: active
branch: fix/2171-ui-select-webkit-text
area:
  - packages/ui/src/components/Select/**
  - packages/ui/src/components/Form/fields/formInput.stylex.ts
  - packages/ui/src/design-system/tokens/touchText.test.ts
  - .changeset/ui-select-webkit-text.md
started: 2026-12-27
updated: 2026-12-27
plan: (none)
pr: (none)
issue: #2171
---

## What

`Select` draws its own arrow and drops its block padding, so WebKit shows its whole text at every size.

## Status / next

- Release 18
