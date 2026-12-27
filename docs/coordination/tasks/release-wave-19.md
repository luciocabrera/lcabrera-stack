---
id: release-wave-19
title: Version the queued changesets (wave 19)
owner: agent:claude
status: review
branch: chore/2188-release-wave-19
area:
  - .changeset/**
  - packages/*/package.json
  - packages/*/CHANGELOG.md
  - packages/devkit/assets/**/package.json
  - packages/devkit/assets/**/pnpm-workspace.yaml
  - packages/devkit/scripts/create.mjs
  - scripts/lib/shipped-floors.mjs
  - scripts/lib/release-version.test.mjs
started: 2026-12-27
updated: 2026-12-27
plan: (none)
pr: 2189
issue: #2188
---

## What

Version the queued changesets (wave 19)

## Status / next

- Current step: versions written and checked, waiting for CI
- Blockers: none
- Next: merge, then watch the publish and check npm
