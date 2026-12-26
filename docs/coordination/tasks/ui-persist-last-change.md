---
id: ui-persist-last-change
title: Keep the last change when settings are saved in quick succession
owner: agent:claude
status: review
branch: fix/2143-ui-persist-last-change
area:
  - packages/ui/src/hooks/usePersistCookieAction*
  - packages/ui/src/utils/cookieSaves/**
  - packages/ui/src/INVENTORY.md
  - docs/decisions/ADR-010-cookie-persistence-server-action.md
  - .changeset/ui-persist-last-change.md
started: 2026-12-26
updated: 2026-12-26
plan: (none)
pr: #2145
issue: #2143
---

## What

Keep the last change when settings are saved in quick succession

## Status / next

- Current step: fix and tests written; merge waits for release 15
- Blockers: none
- Next:
