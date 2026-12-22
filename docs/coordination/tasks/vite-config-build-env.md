---
id: vite-config-build-env
title: Let the build task take the env variables it reads
owner: agent:claude
status: active
branch: feat/1813-vite-config-build-env
area:
  - packages/vite-configs/src/vite.run.shared.config.ts
  - packages/vite-configs/src/vite.run.shared.config.test.ts
  - packages/vite-configs/README.md
  - reports/api-surface/vite-config.txt
started: 2026-12-22
updated: 2026-12-22
plan: (none)
pr: (none)
issue: #1813
---

`createReactRouterRunConfig` takes `buildEnv`, appended to the build task's cache env list.
