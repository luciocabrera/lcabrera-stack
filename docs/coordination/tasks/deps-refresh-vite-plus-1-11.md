---
id: deps-refresh-vite-plus-1-11
title: Refresh the dependencies before the next release
owner: agent:claude
status: active
branch: build/1713-deps-refresh
area:
  - pnpm-workspace.yaml
  - pnpm-lock.yaml
started: 2026-12-19
updated: 2026-12-19
plan: (none)
pr: (none)
issue: #1713
---

## What

Every dependency that can move without a breaking change goes to its latest
release, with changesets for the ranges the packages ship.

## Status / next

- Current step: building
- Blockers: needs the branch of #1712
- Next: open the pull request
