---
id: ui-persist-cookie-secure
title: Set Secure on the persist-cookie action's cookies over HTTPS
owner: agent:claude
status: review
branch: fix/1938-ui-persist-cookie-secure
area:
  - packages/ui/src/routing/actions/**
  - packages/ui/src/utils/storage/**
  - packages/ui/README.md
  - packages/ui/src/utils/language/saveLanguagePreference.service.test.ts
  - packages/ui/src/INVENTORY.md
  - packages/ui/src/routing/ARCHITECTURE.md
  - docs/decisions/ADR-169-*
  - .changeset/**
started: 2026-12-24
updated: 2026-12-24
plan: (none)
pr: '#1939'
issue: #1938
---

## What

Set Secure on the persist-cookie action's cookies over HTTPS

## Status / next

- Current step: implemented, gate green
- Blockers: none
- Next: review
