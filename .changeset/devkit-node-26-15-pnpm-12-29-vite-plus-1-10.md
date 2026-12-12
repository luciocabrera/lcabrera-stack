---
'@lcabrera/devkit': patch
---

A repository devkit creates now pins Node 26.15.0 in `.node-version` and pnpm 12.29.0 in the root manifest's `packageManager`. The `workspace` blueprint pins Vite+ 1.10.0 with its `vite` alias on `@voidzero-dev/vite-plus-core@8.4.2000`, the core that Vite+ release depends on. `vitest` stays on 5.1.2, the Vitest it bundles.
