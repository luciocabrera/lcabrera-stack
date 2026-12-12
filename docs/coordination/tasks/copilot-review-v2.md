---
id: copilot-review-v2
title: Read Copilot's v2 review format and its quota decline
owner: agent:claude
status: review
branch: fix/1702-copilot-review-v2
area:
  - scripts/lib/copilot-suppressed*
  - scripts/copilot-suppressed-comments.mjs
  - scripts/copilot-review-status.mjs
  - docs/tooling/copilot-review-gate.md
  - docs/decisions/ADR-078-surface-suppressed-comments-without-blocking.md
started: 2026-12-12
updated: 2026-12-12
plan: (none)
pr: '#1703'
issue: #1702
---

## What

The suppressed-comments reader recognises Copilot's v2 review body and its quota refusal, so the report stops saying "could NOT be read" on every pull request.

## Status / next

- Current step: in review
- Blockers: none
- Next: merge once the required checks pass
