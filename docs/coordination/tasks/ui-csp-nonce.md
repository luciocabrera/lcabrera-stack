---
id: ui-csp-nonce
title: Let a page hydrate under a nonce-based content security policy
owner: agent:claude
status: active
branch: fix/1740-ui-csp-nonce
area:
  - packages/ui/src/entry/**
  - packages/ui/src/utils/security/**
  - packages/ui/src/routing/shared/getRootLoaderData.util.ts
  - packages/ui/src/components/AppDocument/**
started: 2026-12-20
updated: 2026-12-20
plan: (none)
pr: (none)
issue: #1740
---

## What

Give every inline script of a streamed page the nonce, and let an app supply
the nonce from its own middleware instead of a request header.

## Status / next

- Current step: implementation and browser check
- Blockers: none
- Next: pull request
