---
id: skills-near-miss
title: Stop three skills loading for questions they do not cover
owner: agent:claude
status: active
branch: fix/2193-skills-near-miss
area:
  - .github/skills/worktree-housekeeping/**
  - .github/skills/code-smell-zen/SKILL.md
  - packages/devkit/assets/skills/worktree-housekeeping/**
  - evals/skills/table-stores/**
  - .changeset/devkit-worktree-skill-description.md
started: 2026-12-27
updated: 2026-12-27
plan: (none)
pr: (none)
issue: #2193
---

## What

`worktree-housekeeping` and `code-smell-zen` get descriptions that a plain git question does not match, and the `table-stores` near-miss about a cell renderer gets a file that answers it.

## Status / next

- Release 20 if it is ready in time, otherwise 21
