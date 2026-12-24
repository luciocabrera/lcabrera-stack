---
id: ui-persist-cookie-guard
title: Restrict the persist-cookie action to its own cookies and origin
owner: agent:claude
status: review
branch: fix/1911-ui-persist-cookie-guard
area:
  - packages/ui/src/routing/**
  - packages/ui/src/utils/storage/**
  - packages/ui/src/components/Table/utils/**
  - packages/ui/src/utils/theme/**
  - packages/ui/src/utils/language/saveLanguagePreference.service*.ts
  - packages/ui/src/components/Table/contexts/TableConfig/meta/actions/utils/buildUiFlagsCookieEntry.util.ts
  - packages/ui/README.md
  - packages/ui/src/INVENTORY.md
  - .changeset/ui-persist-cookie-guard.md
  - .changeset/devkit-persist-cookie-template-entry.md
  - packages/devkit/assets/workspace/apps/web/src/routes/api/persist-cookie/root.test.tsx
started: 2026-12-23
updated: 2026-12-24
plan: (none)
pr: '#1913'
issue: #1911
---

## What

Restrict the persist-cookie action to its own cookies and origin

## Status / next

- Current step: just claimed
- Blockers: none
- Next:
