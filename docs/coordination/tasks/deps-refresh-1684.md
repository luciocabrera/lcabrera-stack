---
id: deps-refresh-1684
title: 'build(deps): refresh the catalog'
owner: agent:claude
status: review
branch: build/1684-deps-refresh
area:
  - pnpm-workspace.yaml
  - pnpm-lock.yaml
  - biome.jsonc
  - .github/workflows/claude-review.yml
started: 2026-12-07
updated: 2026-12-07
plan: (none)
pr: '#1685'
issue: #1684
---

## What

The in-range catalog refresh from `vp run deps:refresh`, plus dropping the `glob@13` and `@stablelib/ed25519@1` overrides the fresh resolve no longer reaches.

## Next

Still held for their own PRs: Babel 8, which `vite-plugin-babel` 1.7.3 does not accept; `@opentelemetry/api` 1.10, which react-doctor's `@sentry/node` 10 line still peers below; TypeScript 7 for the ESLint toolchain, which typescript-eslint 8.74.0 caps below 6.1.
