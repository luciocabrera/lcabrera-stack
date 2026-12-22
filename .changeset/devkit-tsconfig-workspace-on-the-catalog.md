---
'@lcabrera/devkit': patch
---

The `typescript-config` workspace the `monorepo` rung places now takes `@lcabrera/tsconfig`, `@types/node`, `typescript`, `vite-plus` and `vitest` from the catalog groups in `pnpm-workspace.yaml` instead of pinning each one as a literal range. Before, moving a group left that workspace behind: with the `build` group on TypeScript 7, the workspace's own `typecheck` still ran TypeScript 6, and a `vite-plus` bump left it on the previous release beside every other workspace. A tree whose own `pnpm-workspace.yaml` was kept on a conflict has to declare the kit's catalog groups, which the application workspace placed beside it already required.
