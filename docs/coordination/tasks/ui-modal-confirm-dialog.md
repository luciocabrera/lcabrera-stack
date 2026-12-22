---
id: ui-modal-confirm-dialog
title: Make Modal and ConfirmDialog usable in any app
owner: agent:claude
status: active
branch: fix/1806-ui-modal-confirm-dialog
area:
  - packages/ui/src/components/Modal/**
  - packages/ui/src/components/ConfirmDialog/**
  - packages/ui/src/components/AppBackground/AppBackground.component.tsx
started: 2026-12-22
updated: 2026-12-22
plan: (none)
pr: (none)
issue: #1806
---

Modal renders without a ThemeProvider, has an accessible name, contains overscroll and takes an initial focus target; ConfirmDialog focuses Cancel and is exported.
