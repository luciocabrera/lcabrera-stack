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

- Current step: the details popover now follows its block through a new date, view or events (review thread on AgendaGrid), and the README example is self-contained
- Blockers: the review thread on AgendaHeaderLabel needs a header row in the grid's keyboard model to keep the focus tooltip without a button role or an extra tab stop; waiting on the coordinator's call
- Next: settle the header thread, then a verifier checks the head against #2093's acceptance criteria
