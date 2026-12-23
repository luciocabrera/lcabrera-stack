---
id: language-paths
title: Share the path-based language plumbing apps repeat
owner: agent:claude
status: review
branch: feat/1891-language-paths
area:
  - packages/utils/src/language/**
  - packages/utils/package.json
  - packages/utils/README.md
  - packages/utils/ARCHITECTURE.md
  - packages/ui/src/routing/**
  - packages/ui/src/utils/language/**
  - packages/ui/src/server.ts
  - packages/ui/src/public-api.ts
  - packages/ui/src/public-api.test.ts
  - packages/ui/src/INVENTORY.md
  - packages/ui/README.md
  - reports/api-surface/utils.txt
  - reports/api-surface/ui.txt
  - .changeset/*language*.md
started: 2026-12-23
updated: 2026-12-23
plan: (none)
pr: '#1893'
issue: #1891
---

## What

Share the path-based language plumbing apps repeat

## Status / next

- Current step: items 1-5 built; the gate is green except `fallow:security`
- Blockers: `fallow:security` reports `react-router-open-redirect` on the redirect loader; it needs a false-positive ruling before the pre-push hook lets the branch push
- Next: rule on the candidate, push, ready the PR
