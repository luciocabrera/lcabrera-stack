---
'@lcabrera/devkit': patch
---

The `workspace` blueprint pins Vite+ 1.12.0 with its `vite` alias on `@voidzero-dev/vite-plus-core@8.4.5000`, the core that Vite+ release depends on. `vitest` stays on 5.1.2, the Vitest it bundles. The CI workflow a created repository gets pins `voidzero-dev/setup-vp` to the v1.23.2 commit.
