---
id: ui-agenda-dates
title: Write English dates the same way in every engine
owner: agent:claude
status: review
branch: fix/2212-ui-agenda-dates
area:
  - packages/utils/src/formatters/**
  - packages/ui/src/components/Agenda/utils/**
  - packages/ui/src/components/Table/TableGroupKeyCell/utils/**
  - packages/ui/src/components/Table/Table.groupKeyCellRenderers.test.tsx
  - packages/utils/package.json
  - .changeset/same-english-dates.md
started: 2026-12-27
updated: 2026-12-27
plan: (none)
pr: #2215
issue: #2212
---

## What

An English date with a leading weekday loses the comma that only some engines write, so the Agenda hydrates in WebKit.

## Status / next

- In review as #2215; a WebKit check of the Agenda follows once the change is published
