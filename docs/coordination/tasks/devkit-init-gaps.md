---
id: devkit-init-gaps
title: Close the gaps devkit init leaves in an existing app
owner: agent:claude
status: review
branch: fix/1736-devkit-init-gaps
area:
  - packages/devkit/scripts/**
  - packages/devkit/assets/rules/routes-data.md
  - packages/devkit/assets/skills/react-19/**
  - packages/devkit/README.md
  - packages/devkit/ARCHITECTURE.md
  - .changeset/devkit-init-existing-app.md
  - docs/decisions/ADR-156-link-the-skills-into-the-directory-claude-code-reads.md
  - docs/product/requirements/an-agent-works-my-repository-without-this-ones-history.md
  - reports/api-surface/devkit.txt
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

- Current step: built, ready for review
- Blockers: none
- Next: review
