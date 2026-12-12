---
id: deps-refresh-1696
title: 'build(deps): refresh the catalog and take Vite+ 1.10'
owner: agent:claude
status: review
branch: build/1696-deps-refresh
area:
  - pnpm-workspace.yaml
  - pnpm-lock.yaml
  - package.json
  - .node-version
  - .github/workflows/**
  - packages/devkit/assets/workspace/**
  - packages/devkit/scripts/workspace.mjs
  - packages/devkit/scripts/init.mjs
  - scripts/deps-refresh.sh
  - COMMANDS.md
  - AGENTS.md
  - .changeset/raise-the-vite-config-peers-to-vite-plus-1-10.md
  - .changeset/eslint-plugin-typescript-eslint-utils-8-75.md
  - .changeset/devkit-node-26-15-pnpm-12-29-vite-plus-1-10.md
started: 2026-12-12
updated: 2026-12-12
plan: (none)
pr: '#1697'
issue: #1696
---

## What

The in-range catalog refresh from `vp run deps:refresh`, plus Vite+ 1.9.0 → 1.10.0 by hand, with changesets for the published ranges that moved. `deps:refresh` stops holding TypeScript back.

## Next

Held for their own PRs: Babel 8 (`@babel/core`, `@babel/preset-typescript`), and TypeScript 7.1 once it is stable.
