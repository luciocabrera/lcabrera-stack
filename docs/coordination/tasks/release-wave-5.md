---
id: release-wave-5
title: Version and publish the changesets queued since #1881
owner: agent:claude
status: review
branch: chore/1922-release-wave-5
area:
  - .changeset/**
  - packages/*/package.json
  - packages/*/CHANGELOG.md
  - packages/devkit/assets/**/package.json
  - packages/devkit/assets/**/pnpm-workspace.yaml
  - packages/devkit/scripts/create.mjs
  - scripts/lib/shipped-floors.mjs
  - scripts/lib/release-version.test.mjs
started: 2026-12-23
updated: 2026-12-23
plan: (none)
pr: #1923
issue: #1922
---

## What

Version and publish the changesets queued since #1881

## Status / next

- Current step: versions written; pull request #1923 under verification
- Blockers: none
- Next: merge, then check npm and the tags
