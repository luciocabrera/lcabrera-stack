---
id: unicorn-81-bump-1788
title: Move to unicorn 81 and check null values with Oxlint
owner: agent:claude
status: active
branch: build/1788-unicorn-81-no-null-oxlint
area:
  - pnpm-workspace.yaml
  - pnpm-lock.yaml
  - vite.config.ts
  - packages/vite-configs/src/eslint.rules.shared.mjs
  - packages/vite-configs/src/eslint.custom-rules.shared.config.mjs
  - packages/vite-configs/src/vite.lint.shared.config.ts
  - packages/vite-configs/src/*.test.ts
  - packages/vite-configs/README.md
  - packages/repo-standards/scripts/lint-plugins.mjs
  - reports/api-surface/vite-config.txt
  - docs/decisions/ADR-164-check-null-values-with-oxlint.md
  - .github/skills/lint-toolchain/SKILL.md
  - .github/skills/quality-gate-workflow/references/daily-practice.md
started: 2026-12-21
updated: 2026-12-21
plan: (none)
issue: #1788
---

## What

Move the catalog to `eslint-plugin-unicorn` 81, turn ESLint's `unicorn/no-null`
off and Oxlint's on, with the same exemptions, and record it in ADR-164.

## Status / next

Waits for #1787, which fixes the other 81 findings, before it can merge.
