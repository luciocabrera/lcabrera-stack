---
'@lcabrera/devkit': patch
---

A repository devkit creates now pins Node 26.14.0 in `.node-version` and pnpm 12.26.0 in the root manifest's `packageManager`. The `workspace` blueprint pins Vite+ 1.9.0 with its `vite` alias on `@voidzero-dev/vite-plus-core@8.4.0`, the core that Vite+ release depends on, and moves `vitest` to 5.1.2, the Vitest it bundles.

The blueprint's `minimumReleaseAgeExclude` replaces `@yuku-core/binding-*` with `@yuku-toolchain/*`: Vite+ 1.9.0 reaches its parser through `yuku`, which pins its per-platform binaries exactly under that scope.
