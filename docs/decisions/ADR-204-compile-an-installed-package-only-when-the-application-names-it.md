---
governs:
  - ui
  - vite-configs
---

# ADR-204 — Compile an installed package only when the application names it

**Status:** Accepted

- **Date:** 2026-12-28
- **Issue:** [#2243](https://github.com/luciocabrera/lcabrera-stack/issues/2243)
- **Relates to:** [ADR-004](./ADR-004-react-compiler.md), [ADR-069](./ADR-069-publish-the-shared-toolchain.md)

## Context

ADR-004 leaves memoization to the React Compiler, and `@lcabrera/ui` ships
source written that way. `babel-plugin-react-compiler` skips every file whose
path contains `node_modules`, without a message, unless its `sources` option
says otherwise. So an application that installs the package runs it without
memoization, while a workspace link, whose path has no `node_modules`, is
compiled.

Compiling the installed package was measured against leaving it alone, in two
otherwise equal applications. The virtual table scrolled and sorted with less
work. Forms, static tables and the agenda gained nothing measurable. Every page
loaded more JavaScript, a page without a table included, and the build took
longer. The numbers and the method are in
[#2248](https://github.com/luciocabrera/lcabrera-stack/pull/2248).

## Options considered

1. **Compile an installed `@lcabrera/ui` by default.** Rejected: every page of
   every application would pay, and only the virtual table gains. An upgrade
   would also change the output of an application that asked for nothing, and
   `@lcabrera/vite-config` would have to name a package it does not depend on.
2. **Compile only the `Table` by default.** Rejected: the table is also most of
   the added size, so a page with a table still pays most of it, a static one
   for no gain. It would also run a mix of compiled and uncompiled components
   that nothing tests, and tie the build to the package's folder names.
3. **Leave it to each application's Babel config.** Rejected: `sources` replaces
   the compiler's own check, so each one has to write it for its own files, the
   pnpm store, nested packages, Vite's queries and Windows separators. A list of
   strings is not enough: a pnpm store path holds the names of a package's peers.
4. **An option that names the packages to compile.** Chosen.

## Decision

- `createReactRouterPluginsConfig` takes `compiledPackages`, a list of package
  names, empty by default. Without it the compiler gets no `sources` option, so
  its own check applies as before.
- With it, the compiler reads files outside `node_modules` and files whose
  innermost `node_modules` package is on the list.
- The development server adds a `?v=` query to files of an installed package. For
  the named packages, the factory removes it before Babel sees the file name. The
  include pattern refuses a name with a query, and a preset picks its parser by
  the extension, so both need the plain name. Other packages keep the query, and
  Babel does not see those files.
- `babelConfigOverrides.plugins` still replaces the whole list. `compiledPackages`
  would then have no effect, so the types refuse the two together.
- The README of `@lcabrera/ui` says that the package runs uncompiled unless the
  application turns the compiler on, how to do that, and when it is worth it.
  Its Vite example does not turn it on.

## Consequences

- An upgrade changes nothing for an application that does not set the option.
- Both forms of `@lcabrera/ui` are in use, so a component has to be correct
  without the compiler. One that is right only when memoized is a defect.
- This repository's own application compiles the package, because it links it, so
  its browser specs also run against a build that leaves the package uncompiled
  (`SHOWCASE_UI_BUILD=uncompiled`). Unit tests only ever run the uncompiled form,
  and a local browser run on the development servers uses the compiled one unless
  the variable is set, with nothing checking which form it got.
