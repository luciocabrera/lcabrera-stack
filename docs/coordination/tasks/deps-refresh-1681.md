---
id: deps-refresh-1681
title: 'build(deps): refresh the catalog and take Vite+ 1.9'
owner: agent:claude
status: review
branch: build/1681-deps-refresh
area:
  - pnpm-workspace.yaml
  - pnpm-lock.yaml
  - package.json
  - .node-version
  - packages/devkit/assets/workspace/**
  - packages/devkit/scripts/workspace.mjs
  - .github/workflows/claude-review.yml
  - .changeset/raise-the-vite-config-peers-to-vite-plus-1-9.md
  - .changeset/devkit-node-26-14-pnpm-12-26-vite-plus-1-9.md
started: 2026-12-03
updated: 2026-12-07
plan: (none)
pr: '#1682'
issue: #1681
---

## What

The in-range catalog refresh from `vp run deps:refresh`, plus Vite+ 1.8.0 → 1.9.0 by hand, with changesets for the published ranges that moved.

## Next

Held for their own PRs: Babel 8 (`@babel/core`, `@babel/preset-typescript`), which `vite-plugin-babel` does not accept, and `@opentelemetry/api` 1.10, which react-doctor's `@sentry/node` line still peers below.
