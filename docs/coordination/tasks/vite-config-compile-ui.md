---
id: vite-config-compile-ui
title: Name the installed packages the React Compiler compiles
owner: agent:claude
status: review
branch: fix/2243-vite-config-compile-ui
area:
  - packages/vite-configs/**
  - packages/ui/README.md
  - reports/api-surface/vite-config.txt
  - docs/decisions/ADR-204-*.md
  - .changeset/compiled-packages.md
  - .changeset/compiler-off-readme.md
started: 2026-12-27
updated: 2026-12-28
plan: (none)
pr: #2248
issue: #2243
---

## What

Let an application compile an installed package with the React Compiler

## Status / next

- Current step: in review; the option is built and compiling stays off by default
- Blockers: none
- Next: a blind verdict on the final head, then merge and delete this file
