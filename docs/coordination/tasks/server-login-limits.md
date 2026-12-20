---
id: server-login-limits
title: Limit attempts, read the client address and check a login in the server package
owner: agent:claude
status: active
branch: feat/1730-server-login-limits
area:
  - packages/server/package.json
  - packages/server/README.md
  - packages/server/src/INVENTORY.md
  - packages/server/src/crypto/**
  - packages/server/src/errors/login-queue-full*
  - packages/server/src/rate-limit/**
  - reports/api-surface/server.txt
  - docs/decisions/ADR-155-*
  - .changeset/server-login-limits.md
started: 2026-12-20
updated: 2026-12-20
plan: (none)
pr: (none)
issue: #1730
---

## What

`@lcabrera/server` gains a rate limiter, a client address read from
`X-Forwarded-For`, and an asynchronous login check with a bounded queue.

## Status / next

- Current step: built, waiting for review
- Blockers: none
- Next: pull request
