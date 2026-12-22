---
id: vite-config-optional-eslint-peers
title: fix(vite-config): stop installing the ESLint toolchain for consumers that do not run ESLint
owner: agent:claude
status: review
branch: chore/1847-vite-config-optional-eslint-peers
area:
  - packages/vite-configs/**
  - pnpm-lock.yaml
  - .changeset/vite-config-optional-eslint-peers.md
  - .changeset/repo-standards-publish-smoke-peers.md
  - packages/CLAUDE.md
  - packages/repo-standards/scripts/publish-smoke*
  - scripts/lib/devkit-workspace-packages*
started: 2026-12-22
updated: 2026-12-22
plan: (none)
pr: #1849
issue: #1847
---

## What

fix(vite-config): stop installing the ESLint toolchain for consumers that do not run ESLint

## Status / next

- Current step: gate green, PR in review
- Blockers: none
- Next: review
