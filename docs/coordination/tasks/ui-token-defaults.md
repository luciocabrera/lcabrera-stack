---
id: ui-token-defaults
title: Give every ui colour token a default
owner: agent:claude
status: active
branch: fix/1804-ui-token-defaults
area:
  - packages/ui/src/design-system/**
  - packages/ui/src/components/AppBackground/**
started: 2026-12-22
updated: 2026-12-22
plan: (none)
pr: (none)
issue: #1804
---

The colour tokens default to the built-in palette, so a partial app theme keeps it for the tokens it leaves out.
