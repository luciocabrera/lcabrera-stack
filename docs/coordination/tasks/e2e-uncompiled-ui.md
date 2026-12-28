---
id: e2e-uncompiled-ui
title: Run the browser specs against a ui the React Compiler has not compiled
owner: agent:claude
status: active
branch: test/2251-e2e-uncompiled-ui
area:
  - apps/showcase/config/**
  - apps/showcase/e2e/global-setup.ts
  - apps/showcase/e2e/isCi.ts
  - apps/showcase/scripts/check-ui-build.mjs
  - apps/showcase/scripts/check-ui-build.test.mjs
  - docs/decisions/ADR-204-compile-an-installed-package-only-when-the-application-names-it.md
  - apps/showcase/playwright.config.ts
  - .github/workflows/e2e.yml
  - packages/devkit/assets/rules/react-components.md
  - .claude/rules/react-components.md
  - .devkit-manifest.json
  - COMMANDS.md
  - .changeset/e2e-uncompiled-ui.md
started: 2026-12-28
updated: 2026-12-28
plan: (none)
pr: #2278
issue: #2251
---

## What

Run the browser specs against a ui the React Compiler has not compiled

## Status / next

- Current step: built, waiting for verification
- Blockers: none
- Next:
