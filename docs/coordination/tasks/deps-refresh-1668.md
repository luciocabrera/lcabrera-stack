---
id: deps-refresh-1668
title: 'build(deps): refresh the catalog and take Vite+ 1.8'
owner: agent:claude
status: active
branch: build/1668-deps-refresh
area:
  - pnpm-workspace.yaml
  - pnpm-lock.yaml
  - package.json
  - packages/devkit/assets/workspace/**
  - packages/devkit/scripts/workspace.mjs
  - .github/workflows/claude-review.yml
  - .changeset/devkit-pnpm-12-23-vite-plus-1-8.md
  - .changeset/raise-the-vite-config-peers-to-vite-plus-1-8.md
  - .changeset/eslint-plugin-typescript-eslint-utils-8-74.md
started: 2026-11-29
updated: 2026-11-29
plan: (none)
pr: '#1670'
issue: #1668
---

## What

The in-range catalog refresh from `vp run deps:refresh`, plus Vite+ 1.7.0 → 1.8.0 by hand, with changesets for the published ranges that moved.

## Next

Held for their own PRs: Babel 8 (`@babel/core`, `@babel/preset-typescript`), `eslint-plugin-unicorn` 80, Biome 2.6 (#1541), fallow 3.50 (#1669), and `@opentelemetry/api` 1.10, which react-doctor's `@sentry/node` line still peers below.
