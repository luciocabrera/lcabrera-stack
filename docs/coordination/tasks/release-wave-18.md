---
id: release-wave-18
title: Version the queued changesets (wave 18)
owner: agent:claude
status: review
branch: chore/2180-release-wave-18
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
pr: 2181
issue: #2180
---

## What

Version the queued changesets (wave 18)

## Status / next

- Current step: versions written and checked, waiting for CI
- Blockers: none
- Next: merge, then watch the publish and check npm
