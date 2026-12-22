---
id: server-change-log-trigger-sql
title: feat(server): generate the change-log trigger SQL
owner: agent:claude
status: review
branch: feat/1822-server-change-log-trigger-sql
area:
  - packages/server/**
  - .changeset/**
  - reports/api-surface/server.txt
  - docs/agents/adjudications/FP-000[3-6]/**
  - docs/agents/adjudications/FP-000[3-6].json
  - docs/agents/false-positives.json
started: 2026-12-22
updated: 2026-12-22
plan: (none)
pr: #1841
issue: #1822
---

## What

The change-log SQL generators in `@lcabrera/server/audit/*`: the `audit_log`
table, the one trigger function and the per-table triggers.

## Status / next

- Current step: gate green, in review
- Blockers: none
- Next: review
