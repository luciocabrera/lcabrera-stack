---
id: release-1785
title: Version and publish the changesets queued since #1771
owner: agent:claude
status: review
branch: chore/1785-release-versions
area:
  - .changeset/**
  - packages/*/package.json
  - packages/*/CHANGELOG.md
  - packages/devkit/assets/**/package.json
  - packages/devkit/assets/**/pnpm-workspace.yaml
started: 2026-12-21
updated: 2026-12-21
plan: (none)
pr: #1786
issue: #1785
---

## What

Run `vp run release:version`, open the version pull request, and check npm after
the merge publishes.

## Status / next

Version PR open; check npm and the tags after it merges.
