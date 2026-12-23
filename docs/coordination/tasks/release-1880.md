---
id: release-1880
title: Version and publish the changesets queued since #1869
owner: agent:claude
status: review
branch: chore/1880-release-wave-4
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
pr: '#1881'
issue: #1880
---

## What

Run `vp run release:version`, open the version pull request, and check npm after
the merge publishes.

## Status / next

Version PR open; check npm and the tags after it merges.
