---
id: ui-table-single-sort
title: feat(ui): let a table sort by one column at a time
owner: agent:claude
status: review
branch: feat/1836-ui-table-single-sort
area:
  - packages/ui/src/components/Table/**
  - packages/ui/src/INVENTORY.md
  - .changeset/**
  - packages/ui/api-surface/**
  - packages/ui/README.md
  - reports/api-surface/ui.txt
  - packages/ui/src/components/TableRouteView/**
started: 2026-12-22
updated: 2026-12-22
plan: (none)
pr: #1838
issue: #1836
---

## What

Add `sortMode` to `Table`: `'single'` makes the column picked last replace the
sort on every path that writes one; `'multiple'` stays the default.

## Status / next

- Current step: round 2 review fixes on #1838
- Blockers: none
- Next: verifier and review, then merge
