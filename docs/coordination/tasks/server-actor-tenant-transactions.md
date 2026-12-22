---
id: server-actor-tenant-transactions
title: Run a transaction as an actor and a tenant in @lcabrera/server
owner: agent:claude
status: active
branch: feat/1823-server-actor-tenant-transactions
area:
  - packages/server/src/db/db.types.ts
  - packages/server/src/db/assert-actor.util*
  - packages/server/src/db/to-tenant-id.util*
  - packages/server/src/db/set-tenant.util*
  - packages/server/src/db/set-actor.util*
  - packages/server/src/db/with-actor.util*
  - packages/server/src/db/with-tenant.util*
  - packages/server/src/db/resolve-tenant.util*
  - packages/server/src/db/tenant-transactions.integration.test.ts
  - packages/server/src/testing/**
  - packages/server/src/db/env.schema*
  - packages/server/src/db/ARCHITECTURE.md
  - packages/server/src/INVENTORY.md
  - packages/server/README.md
  - packages/server/package.json
  - reports/api-surface/server.txt
  - .changeset/server-actor-tenant-transactions.md
started: 2026-12-22
updated: 2026-12-22
plan: (none)
pr: (none)
issue: #1823
---

## What

`setActor`, `withActor`, `withTenant` and `resolveTenant` in `@lcabrera/server`'s
`db/`: transaction-local actor and tenant settings, and the single-tenant key
resolved once at startup.

## Status / next

- Current step: implementation
- Blockers: none
- Next: gate, then review
