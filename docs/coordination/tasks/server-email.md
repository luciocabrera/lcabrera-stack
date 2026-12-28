---
id: server-email
title: Add an email sender
owner: agent:claude
status: review
branch: feat/2140-server-email
area:
  - packages/server/src/email/**
  - packages/server/package.json
  - packages/server/README.md
  - packages/server/src/INVENTORY.md
  - reports/api-surface/server.txt
  - .changeset/server-email.md
  - docs/decisions/ADR-206-*.md
  - docs/product/requirements/send-an-email-and-know-what-to-do-next.md
started: 2026-12-28
updated: 2026-12-28
plan: (none)
pr: #2299
issue: #2140
---

## What

An `email` entry in `@lcabrera/server`: a config reader, `sendEmail` over the Resend HTTP
API, `escapeHtml` and a plain-text-to-HTML wrapper.

## Status / next

- Current step: in review
- Blockers: none
- Next: review, then merge
