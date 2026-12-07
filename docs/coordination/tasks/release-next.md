---
id: release-next
title: chore(release): version the queued changesets
owner: agent:claude
status: review
branch: chore/1686-release-next
area:
  - .changeset/**
  - packages/*/package.json
  - packages/*/CHANGELOG.md
  - packages/devkit/assets/**
  - packages/devkit/scripts/create.mjs
started: 2026-12-07
updated: 2026-12-07
plan: (none)
pr: '#1687'
issue: #1686
---

## What

`vp run release:version` over the four queued changesets: `@lcabrera/devkit`, `@lcabrera/ui`, `@lcabrera/vite-config` and `create-lcabrera-stack` publish on merge.

## Status / next

- Current step: in review
- Blockers: none
- Next: after merge, confirm each new version is on npm and tagged
