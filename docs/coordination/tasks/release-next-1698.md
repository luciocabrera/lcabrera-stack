---
id: release-next-1698
title: Version the queued changesets
owner: agent:claude
status: review
branch: chore/1698-release-next
area:
  - .changeset/**
  - packages/*/package.json
  - packages/*/CHANGELOG.md
  - packages/devkit/assets/**
  - packages/devkit/scripts/create.mjs
started: 2026-12-12
updated: 2026-12-12
plan: (none)
pr: '#1699'
issue: #1698
---

## What

`vp run release:version` over the four changesets queued on `main`: `@lcabrera/vite-config` 0.14.0, `@lcabrera/repo-standards` 0.13.0, `@lcabrera/devkit` 0.11.4, `@lcabrera/eslint-plugin` 0.4.3 and `create-lcabrera-stack` 0.4.8.

## Status / next

- Current step: in review
- Blockers: none
- Next: after the merge, confirm `release.yml` published and tagged each of the five versions
