---
id: test-files-null-1800
title: Let tests feed a real null
owner: agent:claude
status: review
branch: feat/1800-test-files-null
area:
  - packages/vite-configs/src/vite.lint.shared.config.ts
  - packages/vite-configs/src/vite.lint.shared.config.test.ts
  - packages/vite-configs/README.md
  - docs/decisions/ADR-164-check-null-values-with-oxlint.md
  - .changeset/vite-config-test-files-null.md
  - '**/*.test.ts'
  - '**/*.test.tsx'
  - '**/*.test.mjs'
started: 2026-12-21
updated: 2026-12-21
plan: (none)
pr: #1801
issue: #1800
---

## What

Exempt test files from Oxlint's `unicorn/no-null` in `./lint`, replace
`JSON.parse('null')` with `null` in this repository's tests, and warn about
`=== null` checks in the README.

## Status / next

PR #1801 open.
