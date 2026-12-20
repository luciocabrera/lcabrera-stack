---
id: ui-tabs-height
title: Let tabs take the height of their content
owner: agent:claude
status: active
branch: feat/1750-ui-tabs-content-height
area:
  - packages/ui/src/components/Tabs/**
  - packages/ui/src/INVENTORY.md
  - packages/ui/README.md
  - reports/api-surface/ui.txt
  - .changeset/ui-tabs-content-height.md
started: 2026-12-20
updated: 2026-12-20
plan: (none)
pr: (none)
issue: #1750
---

## What

`Tabs` gets an option that turns its scroll area off, so that the tabs are as
tall as their content and the content can line up with the tab strip.

## Status / next

- Current step: implementation and browser measurements
- Blockers: none
- Next: review
