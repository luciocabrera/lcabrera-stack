---
id: ui-security-headers-middleware
title: Ship a security-headers middleware for the root route from @lcabrera/ui/server
owner: agent:claude
status: active
branch: feat/1816-ui-security-headers-middleware
area:
  - packages/ui/src/server.ts
  - packages/ui/src/entry/createSecurityHeadersMiddleware*
  - packages/ui/src/entry/createHandleRequest.nonce.test.tsx
  - packages/ui/src/utils/security/**
  - packages/ui/src/INVENTORY.md
  - packages/ui/README.md
  - reports/api-surface/ui.txt
  - .changeset/ui-security-headers-middleware.md
started: 2026-12-22
updated: 2026-12-22
plan: (none)
pr: (none)
issue: #1816
---

## What

A root-route middleware factory that makes a per-response CSP nonce, sends a
Content-Security-Policy with it and the other security headers, and sets
`Cache-Control: no-store` on HTML responses only.

## Status / next

- Current step: implementation
- Blockers: none
- Next: gate, then review
