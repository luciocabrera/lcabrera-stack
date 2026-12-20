---
id: devkit-closure-app-paths-1774
title: Stop reporting a framework's app files as closure escapes
owner: agent:claude
status: active
branch: fix/1774-devkit-closure-app-paths
area:
  - packages/devkit/scripts/closure*.mjs
  - packages/devkit/scripts/frontmatter.mjs
  - packages/devkit/assets/skills/react-router-framework-mode/SKILL.md
  - .github/skills/react-router-framework-mode/SKILL.md
  - packages/devkit/README.md
  - packages/devkit/ARCHITECTURE.md
started: 2026-12-20
updated: 2026-12-20
plan: (none)
pr: (none)
issue: #1774
---

## What

A shipped skill declares under `app-files:` the files its framework places in
the receiving application, and `devkit closure` stops reporting a path that
matches one exactly. Any other path, a misspelt one included, is still reported.

## Status / next

- Current step: implementation and gate
- Blockers: none
- Next: review
