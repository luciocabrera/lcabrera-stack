---
id: server-no-bundled-test-runner
title: Stop shipping a bundled test runner in the server dist
owner: agent:claude
status: review
branch: fix/2070-server-no-bundled-test-runner
area:
  - packages/server/vite.config.ts
  - packages/repo-standards/scripts/publish-*.mjs
  - packages/repo-standards/scripts/verify-publish-surface.mjs
  - .changeset/server-no-bundled-test-runner.md
  - .changeset/repo-standards-no-bundled-dependency.md
  - packages/server/src/INVENTORY.md
started: 2026-12-25
updated: 2026-12-25
plan: (none)
pr: #2097
issue: #2070
---

## What

Stop shipping a bundled test runner in the server dist

## Status / next

- Current step: built; the server's pack entries leave out `src/testing/`, and `publish:verify` fails a tarball with a `node_modules/` directory
- Blockers: none
- Next: verifier
