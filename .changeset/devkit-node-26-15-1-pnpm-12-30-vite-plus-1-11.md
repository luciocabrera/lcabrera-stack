---
'@lcabrera/devkit': patch
---

A repository devkit creates now pins Node 26.15.1 in `.node-version` and pnpm 12.30.1 in the root manifest's `packageManager`. The `workspace` blueprint pins Vite+ 1.11.1 with its `vite` alias on `@voidzero-dev/vite-plus-core@8.4.4001`, the core that Vite+ release depends on. `vitest` stays on 5.1.2, the Vitest it bundles. The CI workflow a created repository gets pins `voidzero-dev/setup-vp` to the v1.23.1 commit.
