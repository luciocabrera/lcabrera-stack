---
'@lcabrera/devkit': patch
---

The `apps/web` Vite config the `monorepo` and `full` rungs place now takes its pre-bundling settings from `createSourceLibraryOptimizeDepsConfig` in `@lcabrera/vite-config/optimizeDeps`. With an empty Vite cache, the dev server pre-bundles what the component library's components import before the first page loads, instead of finding those dependencies in the browser and optimizing them mid-session.
