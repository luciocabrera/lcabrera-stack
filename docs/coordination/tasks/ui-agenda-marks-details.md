---
id: ui-agenda-marks-details
title: Let an agenda event carry marks and open a card next to its block
owner: agent:claude
status: review
branch: feat/2093-ui-agenda-marks-details
area:
  - packages/ui/src/components/Agenda/**
  - packages/ui/README.md
  - packages/ui/src/public-api.ts
  - docs/decisions/ADR-193-an-agenda-anchors-its-event-details-through-the-popovers-source.md
  - packages/ui/src/INVENTORY.md
  - packages/ui/src/PATTERNS.md
  - packages/ui/src/contexts/TranslationsContext/TranslationsContext.constants.tsx
  - reports/api-surface/ui.txt
  - .changeset/ui-agenda-marks-details.md
started: 2026-12-25
updated: 2026-12-26
plan: (none)
pr: (none)
issue: #2093
---

## What

Let an agenda event carry marks and open a card next to its block

## Status / next

- Current step: marks, the details popover and the header tooltips are built, documented in the README, INVENTORY and ADR-193, with a minor changeset; the gate is green on the pushed head
- Blockers: none
- Next: a verifier checks the head against #2093's acceptance criteria
