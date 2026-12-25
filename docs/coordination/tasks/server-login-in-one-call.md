---
id: server-login-in-one-call
title: Start a login session in one call
owner: agent:claude
status: review
branch: feat/1794-server-login-in-one-call
area:
  - packages/server/src/sessions/**
  - packages/server/src/rate-limit/**
  - packages/server/src/testing/oneAttemptLimits.service.ts
  - packages/server/src/testing/oneAttemptLimits.service.test.ts
  - packages/server/package.json
  - packages/server/README.md
  - packages/server/src/INVENTORY.md
  - .changeset/server-login-in-one-call.md
  - docs/decisions/ADR-190-a-login-in-one-call-stops-at-the-first-limit-that-refuses.md
  - reports/api-surface/server.txt
started: 2026-12-25
updated: 2026-12-25
plan: (none)
pr: '#2079'
issue: #1794
---

## What

Start a login session in one call

## Status / next

- Current step: built and gated, awaiting verification
- Blockers: none
- Next: verifier review on #2079
