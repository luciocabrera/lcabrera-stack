---
id: number-namespace-1781
title: Spell NaN and Infinity through the Number namespace
owner: agent:claude
status: review
branch: chore/1781-sonar-nan-convention
area:
  - packages/vite-configs/src/eslint.rules.shared.mjs
  - biome.jsonc
  - docs/decisions/ADR-035-biome-third-linter.md
  - docs/decisions/ADR-163-spell-nan-and-infinity-through-the-number-namespace.md
  - packages/vite-configs/src/eslint.shared.config.test.ts
  - .changeset/vite-config-number-namespace.md
  - .changeset/ui-number-namespace.md
started: 2026-12-21
updated: 2026-12-21
plan: (none)
pr: #1782
issue: #1781
---

Turn off unicorn's global-constant rule in the shared ESLint config, enforce
`Number.NaN` and `Number.POSITIVE_INFINITY` instead, and rewrite existing uses.
