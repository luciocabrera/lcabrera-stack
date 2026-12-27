---
id: release-wave-17
title: Version the queued changesets (wave 17)
owner: agent:claude
status: review
branch: chore/2173-release-wave-17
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
pr: 2174
issue: #2173
---

## What

Version the queued changesets (wave 17)

## Status / next

- Current step: versions written and checked, waiting for CI
- Blockers: none
- Next: merge, then watch the publish and check npm
