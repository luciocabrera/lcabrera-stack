---
governs:
  - ui
  - vite-configs
---

# ADR-202 — Compile the installed ui with the React Compiler, and no other package

**Status:** Accepted

- **Date:** 2026-12-27
- **Issue:** [#2243](https://github.com/luciocabrera/lcabrera-stack/issues/2243)
- **Relates to:** [ADR-004](./ADR-004-react-compiler.md), [ADR-069](./ADR-069-publish-the-shared-toolchain.md), [ADR-125](./ADR-125-the-created-tree-gate-installs-the-checkout.md)

## Context

`@lcabrera/ui` ships TypeScript source and leaves memoization to the React
Compiler (ADR-004). `babel-plugin-react-compiler` skips every file whose path
contains `node_modules`, without a message, unless its `sources` option says
otherwise. `createReactRouterPluginsConfig` and the Vite example in the README
of `@lcabrera/ui` did not set it. So every application that installed the
package ran it unmemoized, and only a workspace link, whose path has no
`node_modules`, ran it as it was written.

`sources` replaces the plugin's own check. It is either a list of strings, each
matched anywhere in the path, or a function that gets the file name. That name
is what Vite passed to Babel, its query included, after Babel resolved it for
the platform. So it has backslashes on Windows.

## Options considered

1. **`sources: () => true`.** Rejected: it compiles every package the Babel
   pass includes, most of which were not written for it.
2. **A list of strings.** Rejected: a list that names `@lcabrera/ui` leaves the
   application's own files out, and one that adds the application's folder has
   to know where that is. A pnpm store path also holds the names of a package's
   peers, so a string can match a file of another package.
3. **An option that lists the packages to compile.** Rejected for now:
   `@lcabrera/ui` is the only package published for this, and a published option
   cannot be taken back.
4. **Add `sources` to a compiler entry the caller passes in
   `babelConfigOverrides.plugins`.** Rejected: that list has always replaced the
   default one as it is, and an entry without `sources` is also how a caller
   asks for the plugin's own check.
5. **A function that accepts files outside `node_modules` and those of
   `@lcabrera/ui`, set by default and exported.** Chosen.

## Decision

- `isReactCompilerSource`, in `@lcabrera/vite-config/plugins`, takes a file name
  with either separator and with a query. It accepts a file outside
  `node_modules`, and one whose innermost `node_modules` package is
  `@lcabrera/ui`.
- `createReactRouterPluginsConfig` passes it as `sources`.
- `babelConfigOverrides.plugins` still replaces the whole list. A caller that
  sets it passes `isReactCompilerSource` on.
- The README example of `@lcabrera/ui` has a function of its own, because an
  application can follow it without `@lcabrera/vite-config`.
- `workspace:verify` and `registry-tree:verify` read the client and the server
  bundle of a tree with the package installed, build a page with the README
  example that install holds, and fail when the function that renders the
  `Table` has no compiler cache.

## Consequences

- An application that upgrades gets memoized components with no change of its
  own. A component that reads something React does not track, and that a render
  of its parent happened to refresh, can now show an old value. In
  `@lcabrera/ui` that is a defect to fix there.
- A build takes longer and the client bundle is larger, because the compiler
  runs on the whole package and adds a cache to each component. The first page
  load of a development server takes longer too.
- `@lcabrera/vite-config` names one package it does not depend on. Another
  package that ships source for the compiler needs a change here.
- An application whose own folder is inside a `node_modules` folder is not
  compiled, as before.
