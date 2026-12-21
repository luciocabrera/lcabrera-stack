---
id: release-1796
title: Version and publish the changesets queued since #1786
owner: agent:claude
status: review
branch: chore/1796-release-unicorn-81
area:
  - .changeset/**
  - packages/*/package.json
  - packages/*/CHANGELOG.md
  - packages/devkit/assets/**/package.json
  - packages/devkit/assets/**/pnpm-workspace.yaml
  - packages/devkit/scripts/create.mjs
started: 2026-12-21
updated: 2026-12-21
plan: (none)
pr: #1797
issue: #1796
---

## What

Run `vp run release:version`, open the version pull request, and check npm after
the merge publishes.

## Status / next

Version PR open; check npm and the tags after it merges.
