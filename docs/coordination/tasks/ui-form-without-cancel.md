---
id: ui-form-without-cancel
title: Let a form leave out its Cancel button
owner: agent:claude
status: review
branch: feat/1717-ui-form-without-cancel
area:
  - packages/ui/src/components/Form/**
  - packages/ui/README.md
  - packages/ui/src/INVENTORY.md
  - reports/api-surface/ui.txt
  - .changeset/ui-form-without-cancel.md
started: 2026-12-20
updated: 2026-12-20
plan: (none)
pr: (none)
issue: #1717
---

## What

`cancelTo` becomes optional on `Form`. A form without it has a submit button
only, and no discard dialog. The README says what a form does with JavaScript
off, when a request fails, with a hidden input, and after it was sent.

## Status / next

- Current step: built, waiting for review
- Blockers: none
- Next: merge, then delete this file
