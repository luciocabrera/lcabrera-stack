---
id: release-1868
title: Version and publish the changesets queued since #1851
owner: agent:claude
status: review
branch: chore/1868-release-wave-3
area:
  - .changeset/**
  - packages/*/package.json
  - packages/*/CHANGELOG.md
  - packages/devkit/assets/**/package.json
  - packages/devkit/assets/**/pnpm-workspace.yaml
  - packages/devkit/scripts/create.mjs
started: 2026-12-22
updated: 2026-12-22
plan: (none)
pr: #1869
issue: #1868
---

## What

Run `vp run release:version`, open the version pull request, and check npm after
the merge publishes.

## Status / next

Version PR open; check npm and the tags after it merges.
