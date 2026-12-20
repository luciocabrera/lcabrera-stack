---
id: devkit-test-task-1773
title: devkit init infers a Vite+ test task the app defines in vite.config
owner: agent:claude
status: active
branch: fix/1773-devkit-test-task
area:
  - packages/devkit/scripts/command-init.mjs
  - packages/devkit/scripts/init-existing-app.test.mjs
  - packages/devkit/scripts/vite-tasks*.mjs
  - packages/devkit/README.md
  - packages/devkit/ARCHITECTURE.md
  - .changeset/**
started: 2026-12-20
updated: 2026-12-20
plan: (none)
pr: (none)
issue: #1773
---

## What

`devkit init` reads the Vite+ tasks a repository defines in `run.tasks`, so a
`test` task there makes `commands.test` `vp run test` rather than `vp test run`.

## Status / next

- Current step: implementation
- Blockers: none
- Next: gate, commit
