---
id: server-fk-message
title: Do not say a record is missing when a delete is refused
owner: agent:claude
status: review
branch: fix/2311-server-fk-message
area:
  - packages/server/src/errors/**
  - packages/server/README.md
  - packages/server/src/INVENTORY.md
  - packages/server/src/db/delete-rows.util.test.ts
  - .changeset/server-fk-message.md
  - .changeset/server-restrict-violation.md
started: 2026-12-28
updated: 2026-12-28
plan: (none)
pr: #2312
issue: #2311
---

## What

`ForeignKeyViolationError` has one message, true of a missing parent and of a parent
still referenced, and the docs say what `fields.constraint` names.

## Status / next

- Current step: in review
- Blockers: none
- Next:
