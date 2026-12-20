---
id: release-1767
title: Version and publish the changesets queued since #1724
owner: agent:claude
status: review
branch: chore/1767-release-dates-focus-sessions
area:
  - .changeset/**
  - packages/*/package.json
  - packages/*/CHANGELOG.md
  - packages/devkit/assets/**/package.json
  - packages/devkit/assets/**/pnpm-workspace.yaml
  - packages/devkit/scripts/create.mjs
started: 2026-12-20
updated: 2026-12-20
plan: (none)
pr: #1771
issue: #1767
---

## What

Run `vp run release:version`, open the version pull request, and check npm after
the merge publishes.

## Status / next

Version PR #1771 open; check npm and the tags after it merges.
