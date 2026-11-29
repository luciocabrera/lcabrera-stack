---
'@lcabrera/devkit': patch
---

A repository devkit creates now pins pnpm 12.23.0 in the root manifest's `packageManager`. The `workspace` blueprint pins Vite+ 1.8.0 with its `vite` alias on `@voidzero-dev/vite-plus-core@8.3.8001`, the core that Vite+ release depends on, and moves `vitest` to 5.1.1, the Vitest it bundles.
