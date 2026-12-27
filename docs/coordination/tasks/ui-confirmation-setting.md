---
id: ui-confirmation-setting
title: Let one setting decide which actions ask for confirmation
owner: agent:claude
status: review
branch: feat/2206-ui-confirmation-setting
area:
  - packages/ui/src/contexts/ConfirmationContext/**
  - packages/ui/src/components/Form/FormBody/**
  - packages/ui/src/components/Form/contexts/**
  - packages/ui/src/hooks/useConfirmedAction.hook.ts
  - packages/ui/src/components/ActivityList/ActivityListChange/**
  - .changeset/ui-confirmation-setting.md
  - .changeset/ui-activity-list-note-wraps.md
started: 2026-12-27
updated: 2026-12-27
plan: (none)
pr: #2209
issue: #2206
---

## What

A provider for the setting, a hook for buttons, and a prop on `Form` that asks before it submits.

## Status / next

- Release 21
