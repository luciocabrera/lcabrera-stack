---
id: server-group-period-zone
title: Group a zoned timestamp column by period in its time zone
owner: agent:claude
status: review
branch: fix/2040-server-group-period-zone
area:
  - packages/server/src/db/group-query-builder/**
  - packages/server/src/db/olap/**
  - packages/server/src/db/query-builder/query-builder.types.ts
  - packages/server/src/db/select-grouped-rows.util.ts
  - packages/server/src/table-page/**
  - packages/server/README.md
  - packages/server/src/INVENTORY.md
  - reports/api-surface/server.txt
  - .changeset/server-group-period-zone.md
started: 2026-12-25
updated: 2026-12-25
plan: (none)
pr: https://github.com/luciocabrera/lcabrera-stack/pull/2055
issue: #2040
---

## What

Group a zoned timestamp column by period in its time zone

## Status / next

- Current step: just claimed
- Blockers: none
- Next:
