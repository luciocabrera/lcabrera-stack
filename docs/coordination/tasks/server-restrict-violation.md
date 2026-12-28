---
id: server-restrict-violation
title: Report a delete refused by RESTRICT as a foreign-key violation
owner: agent:claude
status: review
branch: fix/2303-server-restrict-violation
area:
  - packages/server/src/errors/**
  - packages/server/src/permissions/roles.integration.test.ts
  - packages/server/README.md
  - packages/server/src/INVENTORY.md
  - .changeset/server-restrict-violation.md
started: 2026-12-28
updated: 2026-12-28
plan: (none)
pr: '#2310'
issue: #2303
---

## What

Report a delete refused by RESTRICT as a foreign-key violation

## Status / next

- Current step: built, waiting for review
- Blockers: none
- Next: verify and merge #2310
