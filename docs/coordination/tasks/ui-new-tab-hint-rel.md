---
id: ui-new-tab-hint-rel
title: fix(ui): separate the new-tab hint and give every new-tab link one rel
owner: agent:claude
status: review
branch: fix/1872-ui-new-tab-hint-rel
area:
  - packages/ui/src/components/NewTabLink/**
  - packages/ui/src/components/NavLink/**
  - packages/ui/src/components/HelpGuide/HelpLink/HelpLink.test.tsx
  - packages/ui/src/components/SavedNotice/SavedNotice.test.tsx
  - packages/ui/src/components/Navbar/NavbarItem/NavbarItem.router.test.tsx
  - packages/ui/README.md
  - packages/ui/src/INVENTORY.md
  - reports/api-surface/ui.txt
  - .changeset/**
started: 2026-12-22
updated: 2026-12-22
plan: (none)
pr: "#1876"
issue: #1872
---

## What

fix(ui): separate the new-tab hint and give every new-tab link one rel

## Status / next

- Current step: gate green, PR #1876 in review
- Blockers: none
- Next: review and merge
