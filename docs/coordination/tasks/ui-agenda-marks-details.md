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
  - docs/decisions/ADR-195-an-agenda-anchors-its-event-details-through-the-popovers-source.md
  - docs/decisions/ADR-194-an-agendas-headers-join-its-roving-focus-and-open-their-tooltip-from-the-cell.md
  - packages/ui/src/components/Tooltip/**
  - packages/ui/src/stylex-module-paths.test.json
  - packages/ui/src/INVENTORY.md
  - packages/ui/src/PATTERNS.md
  - packages/ui/src/contexts/TranslationsContext/TranslationsContext.constants.tsx
  - reports/api-surface/ui.txt
  - .changeset/ui-agenda-marks-details.md
  - apps/showcase/src/routes/agenda/**
  - apps/showcase/src/routes.ts
  - apps/showcase/src/routes.test.ts
  - apps/showcase/src/INVENTORY.md
  - apps/showcase/e2e/agenda.spec.ts
  - docs/agents/adjudications/FP-0013/**
  - docs/agents/adjudications/FP-0013.json
started: 2026-12-25
updated: 2026-12-26
plan: (none)
pr: #2098
issue: #2093
---

## What

Let an agenda event carry marks and open a card next to its block

## Status / next

- Current step: the day and resource headers join the grid's roving focus and open their tooltip from the cell through `Tooltip`'s `isOpen` (ADR-194); the details popover follows its block through a new date, view or events; the gate is green on the pushed head
- Blockers: none
- Next: a verifier checks the head against #2093's acceptance criteria
