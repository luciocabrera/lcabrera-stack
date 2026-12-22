---
id: server-tenant-isolation-sql
title: Generate tenant isolation SQL for an app's migrations in @lcabrera/server
owner: agent:claude
status: active
branch: feat/1821-server-tenant-isolation-sql
area:
  - packages/server/src/tenancy/**
  - packages/server/src/INVENTORY.md
  - packages/server/README.md
  - packages/server/package.json
  - reports/api-surface/server.txt
  - .changeset/server-tenant-isolation-sql.md
started: 2026-12-22
updated: 2026-12-22
plan: (none)
pr: (none)
issue: #1821
---

## What

Pure generators in `@lcabrera/server/tenancy/*` that return the tenant column,
row-level security, the app role, the two login functions and a Postgres 18
version guard as SQL text for an app to paste into its migrations.

## Status / next

- Current step: implementation
- Blockers: none
- Next: gate
