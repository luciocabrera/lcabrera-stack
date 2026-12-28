---
id: server-date-column-as-day
title: fix(server): send a date column to a table as a day
owner: agent:claude
status: review
branch: chore/2266-server-date-column-as-day
area:
  - packages/server/src/db/**
  - packages/server/src/table-page/**
  - packages/server/README.md
  - packages/server/package.json
  - docs/decisions/ADR-203-a-table-read-returns-a-date-column-as-a-day.md
  - apps/showcase/src/routes/car-sales/**
  - apps/showcase/src/routes/wide-alltypes-150/.server/**
  - apps/showcase/src/routes/enterprise-orders/config/enterpriseOrders.types.ts
  - apps/showcase/e2e/order-dates.spec.ts
  - apps/showcase/e2e/oracle.ts
started: 2026-12-28
updated: 2026-12-28
plan: (none)
pr: #2267
issue: #2266
---

## What

fix(server): send a date column to a table as a day

## Status / next

- Current step: in review.
- Blockers: none
- Next:
