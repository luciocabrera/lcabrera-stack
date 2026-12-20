---
id: server-sessions
title: Keep login sessions in the app's database with @lcabrera/server
owner: agent:claude
status: review
branch: feat/1731-server-sessions
area:
  - packages/server/src/sessions/**
  - packages/server/README.md
  - packages/server/package.json
  - packages/server/vite.config.ts
  - packages/server/src/INVENTORY.md
  - reports/api-surface/server.txt
  - docs/decisions/ADR-157-*
  - .changeset/server-sessions.md
  - .github/workflows/check-safe.yml
started: 2026-12-20
updated: 2026-12-20
plan: (none)
pr: (none)
issue: #1731
---

## What

Functions in `@lcabrera/server` that create, find and end login sessions in the
app's own Postgres table.

## Status / next

- Current step: review
- Blockers: none
- Next: merge
