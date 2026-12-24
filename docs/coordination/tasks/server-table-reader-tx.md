---
id: server-table-reader-tx
title: Run the table-page reader inside a caller's transaction
owner: agent:claude
status: active
branch: feat/1935-server-table-reader-tx
area:
  - packages/server/src/**
  - packages/server/README.md
  - reports/api-surface/server.txt
  - .changeset/server-table-reader-tx.md
  - .changeset/server-grouped-capabilities-in-order.md
  - docs/decisions/ADR-175-bind-the-table-page-reader-to-a-caller-s-transaction.md
started: 2026-12-24
updated: 2026-12-24
plan: (none)
pr: #1992
issue: #1935
---

## What

Run the table-page reader inside a caller's transaction

## Status / next

- Current step: implemented, gate green
- Blockers: none
- Next:
