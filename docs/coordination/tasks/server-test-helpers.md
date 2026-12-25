---
id: server-test-helpers
title: Ship test helpers for tenant isolation and refused admin routes
owner: agent:claude
status: review
branch: feat/1829-server-test-helpers
area:
  - packages/server/src/test-helpers/**
  - packages/server/package.json
  - packages/server/README.md
  - packages/server/src/INVENTORY.md
  - reports/api-surface/server.txt
  - .changeset/server-test-helpers.md
  - docs/decisions/ADR-192-a-test-helper-throws-one-error-rolls-back-what-it-writes-and-needs-no-test-runner.md
started: 2026-12-25
updated: 2026-12-25
plan: (none)
pr: #2090
issue: #1829
---

## What

Ship test helpers for tenant isolation and refused admin routes

## Status / next

- Current step: in review on #2090, with the helpers, their tests and the docs pushed
- Blockers: none
- Next: the blind verifier's verdict, then the merge
