---
id: release-1850
title: Version and publish the changesets queued since #1843
owner: agent:claude
status: review
branch: chore/1850-release-wave-2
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
pr: #1851
issue: #1850
---

## What

Run `vp run release:version`, open the version pull request, and check npm after
the merge publishes.

## Status / next

Version PR open; check npm and the tags after it merges.
