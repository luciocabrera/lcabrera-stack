---
'@lcabrera/vite-config': minor
---

New `./optimizeDeps` subpath with `createSourceLibraryOptimizeDepsConfig`, for an app that compiles a library from its source. Excluding such a library from pre-bundling also stops Vite's dependency scan at it, so the dev server found the library's dependencies on the first page load: it optimized them mid-session and could reload the page or serve a CommonJS dependency without pre-bundling it. The helper resolves each library from the app's location and returns the `optimizeDeps` block that prevents this: the app's pages and the library's main entry, or the library folders you name, as scan entries, without test, spec, story or `*.server.*` files or the root route; the library in `exclude`; and `@stylexjs/stylex` and `react/compiler-runtime` in `include`, because the compilers add those imports themselves. Pass `entries`, `exclude` and `include` to add your own, and `cacheDir` to give a second dev server its own cache folder.
