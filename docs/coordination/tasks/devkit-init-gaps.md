---
id: devkit-init-gaps
title: Close the gaps devkit init leaves in an existing app
owner: agent:claude
status: active
branch: fix/1736-devkit-init-gaps
area:
  - packages/devkit/scripts/**
  - packages/devkit/assets/rules/routes-data.md
  - packages/devkit/assets/skills/react-19/**
  - packages/devkit/README.md
  - packages/devkit/ARCHITECTURE.md
  - scripts/lib/devkit-tarball-produced.mjs
  - scripts/verify-devkit-tarball.mjs
started: 2026-12-20
updated: 2026-12-20
plan: (none)
pr: (none)
issue: #1736
---

## What

Make every skill a shipped file names exist in the emitted tree, make the
skills reachable from `.claude/skills`, and record a test command and a trunk
that are right for the repository `init` runs in.

## Status / next

- Current step: building
- Blockers: none
- Next: gate, then review
