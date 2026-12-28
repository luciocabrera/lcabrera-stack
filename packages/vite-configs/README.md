# `@lcabrera/vite-config`

Vite+ configuration factories and shareable ESLint flat configs for TypeScript
and React workspaces — the format, lint, pack and run settings a monorepo
otherwise copies into every workspace.

Nothing here hardcodes a directory of ours: the workspace roster, the StyleX
source alias and the env-file list are all arguments
([ADR-069](https://github.com/luciocabrera/lcabrera-stack/blob/main/docs/decisions/ADR-069-publish-the-shared-toolchain.md)).

```bash
npm install --save-dev @lcabrera/vite-config
```

## Exports

| Subpath                      | Export                                                | What it is                                                        |
| ---------------------------- | ----------------------------------------------------- | ----------------------------------------------------------------- |
| `./fmt`                      | `createFmtConfig`                                     | Oxfmt settings, with extra `ignorePatterns` and overrides         |
| `./lint`                     | `createLintConfig`                                    | The one Oxlint config — for the **root** config only, see below   |
| `./optimizeDeps`             | `createSourceLibraryOptimizeDepsConfig`               | Dev pre-bundling for an app that compiles a library from source   |
| `./pack`                     | `createPackConfig`                                    | `vp pack` (tsdown) settings for a package that ships built `dist` |
| `./plugins`                  | `createReactRouterPluginsConfig`                      | StyleX + React Router + Babel plugin list                         |
| `./run`                      | `createReactRouterRunConfig`, `VITEST_COVERAGE_FLAGS` | The `build`/`start`/`test` task set, and the coverage flags       |
| `./eslint-custom-rules`      | `createCustomRulesLintConfig`                         | ESLint flat config for React + StyleX workspaces                  |
| `./eslint-base-custom-rules` | `createBaseCustomRulesLintConfig`                     | The same stack minus React/StyleX, for Node and library packages  |
| `./eslint-restrictions`      | the generic restriction tables                        | Compose them into your own `no-restricted-*` values               |
| `./fixReactRouterAssets`     | `fixReactRouterAssets`                                | Vite plugin: pre-create the CSS assets an SSR build never emitted |

`./fmt`, `./lint`, `./optimizeDeps`, `./pack`, `./run`, `./eslint-restrictions`
and `./fixReactRouterAssets` need only `vite-plus`. `./plugins` needs the Vite
plugins, and the two ESLint factories need the ESLint packages. Both sets are
optional peers, so nothing installs them for you — see **Peer dependencies**
below.

## Oxlint is configured once, at the root

Vite+ applies `lint` from the root `vite.config.ts`. From the root, `vp lint`,
`vp fmt` and `vp check` do not apply a nested config. From a package directory,
`vp lint` and `vp fmt` still use the root settings unless that package defines
its own `lint` or `fmt` block; `vp check` always uses the root blocks. So
`createLintConfig` returns one object for the whole repo, and per-workspace
differences are `overrides` inside it.

```ts
import { createFmtConfig } from '@lcabrera/vite-config/fmt';
import { createLintConfig } from '@lcabrera/vite-config/lint';
import { defineConfig } from 'vite-plus';

export default defineConfig({
  fmt: createFmtConfig({ ignorePatterns: ['build/'] }),
  lint: createLintConfig({
    // Your workspaces, by runtime. Only used for `env` globals today, so an
    // empty roster is valid — it just classifies nothing.
    workspaceRuntimes: {
      agnostic: ['packages/pure-helpers/**'],
      browser: ['apps/web/**'],
      node: ['apps/server/**', 'packages/tooling/**'],
    },
  }),
});
```

A workspace config sets `pack`, `run` and its Vite/Vitest config. `fmt`, `lint`
and `staged` belong in the root config only.

The `test` and `test:coverage` tasks from `./run` run `vp test run`. That runs
the Vitest `vite-plus` depends on, not the project's own `vitest`, and
`vp toolchain vitest` prints which version it is. `VITEST_COVERAGE_FLAGS` selects
the v8 provider, so keep `@vitest/coverage-v8` at that same version.

The config sets `denyWarnings`, so a rule at `warn` fails the run, and
reports an `oxlint-disable` directive that silences nothing as an error. Oxlint
does not read `eslint-disable` directives: those name ESLint rules, which Oxlint
would report as unused, and they stay in force for the ESLint pass. So an
Oxlint finding cannot be silenced with an `eslint-disable` comment.

## ESLint

Both factories return a flat-config array. The React one is `async`: it resolves
its plugins through a `createRequire` rooted at `tsconfigRootDir`, so a
long-lived editor ESLint process resolves per project rather than from a single
`process.cwd()`.

```js
// eslint.config.mjs
import { createBaseCustomRulesLintConfig } from '@lcabrera/vite-config/eslint-base-custom-rules';

export default createBaseCustomRulesLintConfig({
  tsconfigRootDir: import.meta.dirname,
});
```

### The effect-dependency check runs in Oxlint, not here

`createCustomRulesLintConfig` turns off `react-hooks/exhaustive-deps` and
`react-x/exhaustive-deps`, so ESLint does not report a missing hook dependency.
The Oxlint config from `./lint` reports it as an error under its `correctness`
category, and it caught every case the two ESLint rules caught. An
`eslint-disable` comment naming either rule is now an unused directive, which
this config reports as an error: delete it, or replace it with an
`oxlint-disable` comment if Oxlint reports that line. If you use `./eslint-custom-rules` without `./lint`,
nothing from this package checks hook dependency arrays, so turn one of them
back on in your own config.

`./lint` also enables `react/exhaustive-effect-dependencies`. It reports three
cases the `correctness` rule does not: a dependency an effect lists but never
reads, a missing `useInsertionEffect` dependency, and a missing local function
whose body only calls a state setter. A prop an effect reads and leaves out of
its array is reported by both rules, and one fix clears both.

`./lint` also enables `unicorn/no-null`. Oxlint's version reports a `null`
value and never a `null` type, so a ref, a DOM value or a Web API result typed
`T | null` stays as it is. The ESLint factories leave `unicorn/no-null` off,
because from `eslint-plugin-unicorn` 81 it reports types too and has no option
to skip them. Files matching `**/scripts/**/*.{js,mjs,cjs}`,
`**/*.config.{js,mjs,cjs}` or `**/*.stylex.ts` are exempt, as in the ESLint
factories; a `.ts` script or a `vite.config.ts` is not. Test files
(`**/*.test.*`, `**/*.spec.*`) are exempt too, so a test can feed the `null`
that `formData.get`, `headers.get` or a database row really returns. If you pass
`toolingScriptPatterns` to an ESLint factory, pass the same patterns to
`createLintConfig`.

When you turn a returned `null` into `undefined` to satisfy the rule, check
every `=== null` and `!== null` on that value: the rule doesn't report them,
and they silently stop matching.

### Import boundaries are tables you pass in

`createCustomRulesLintConfig` takes your boundaries rather than switching ours
on. **Compose, never re-declare:** ESLint flat config replaces a rule wholesale
when a later block sets it again, so adding your own `no-restricted-syntax`
block after this factory's silently drops everything it set. That is what
`./eslint-restrictions` is for.

```js
import { createCustomRulesLintConfig } from '@lcabrera/vite-config/eslint-custom-rules';
import {
  NODE_BUILTIN_IMPORT_BOUNDARY_SYNTAX_RESTRICTIONS,
  PG_DRIVER_IMPORT_BOUNDARY_SYNTAX_RESTRICTIONS,
} from '@lcabrera/vite-config/eslint-restrictions';

export default await createCustomRulesLintConfig({
  publicImportBoundaryPatterns: [
    { group: ['@acme/ui/src/**'], message: 'Import @acme/ui public exports.' },
  ],
  serverOnlySyntaxRestrictions: [
    ...NODE_BUILTIN_IMPORT_BOUNDARY_SYNTAX_RESTRICTIONS,
    ...PG_DRIVER_IMPORT_BOUNDARY_SYNTAX_RESTRICTIONS,
  ],
  tsconfigRootDir: import.meta.dirname,
});
```

Omitting `serverOnlySyntaxRestrictions` omits the server/client block entirely —
which is what a package with no client bundle wants.

Both factories apply a narrower block to the scripts a repository runs on
itself, where paths and text come from the repository or the command line
rather than from a request. They recognise those by a directory named scripts
in the path, or by a config file name such as `vite.config.mjs`. Pass
`toolingScriptPatterns` to name other files that hold such commands:

```js
export default createBaseCustomRulesLintConfig({
  toolingScriptPatterns: ['tools/**/*.mjs'],
  tsconfigRootDir: import.meta.dirname,
});
```

Both factories sort imports with `perfectionist/sort-imports` and treat a block
comment as a partition. A file's leading block comment therefore stays at the
top of the file when the autofix reorders the imports below it, and a block
comment between two imports sorts each side separately. A line comment still
moves with the import it sits on.

`./eslint-restrictions` also carries the tables both factories apply
unconditionally, so you can re-compose them: `BARREL_SYNTAX_RESTRICTIONS`,
`REACT_TYPE_IMPORT_PATHS`, `STATE_LIBRARY_IMPORT_PATTERNS` and
`TEST_RUNNER_IMPORT_PATTERNS`.

## Plugins and run tasks

```ts
import { createReactRouterPluginsConfig } from '@lcabrera/vite-config/plugins';
import { createReactRouterRunConfig } from '@lcabrera/vite-config/run';

export const pluginsConfig = createReactRouterPluginsConfig({
  appRootUrl: import.meta.url,
  // Extra StyleX aliases, resolved against `appRootUrl`. None by default.
  stylexAliases: { '@acme/ui/*': '../../../packages/acme-ui/src/*' },
  // withBabelPlugin / withReactRouterPlugin / withFixReactRouterAssetsPlugin
  // each decline one plugin.
});

export const runConfig = createReactRouterRunConfig({
  // Sourced into the shell before `react-router-serve`, in order, skipped when
  // absent. Defaults to the app-local `.env` alone — a bare
  // `react-router-serve` inherits no environment at all, which is the failure
  // this exists for.
  envFiles: ['../../.env', './.env'],
  // Variables the build reads besides NODE_ENV. Wildcards such as 'VITE_*'
  // work. None by default.
  buildEnv: ['GIT_SHA'],
});
```

The React Compiler runs on your own files and skips everything in
`node_modules`, which is its default. `compiledPackages` names installed
packages it compiles as well, for a library that ships source written for it:

```ts
export const pluginsConfig = createReactRouterPluginsConfig({
  appRootUrl: import.meta.url,
  compiledPackages: ['@acme/ui'],
});
```

Each entry is a package name, scope included. A dependency installed inside a
named package is not compiled unless you name it too. A compiled package makes
the client bundle larger and the build longer, so measure before you add one.

`babelIncludePattern` decides first which files reach Babel. The development
server adds a `?v=` query to files of an installed package. For the packages you
name, that query is removed first, so the pattern and the Babel presets see the
plain file name.

`babelConfigOverrides` is spread over the default Babel config, so a `plugins`
list in it replaces the default one, the React Compiler with it.
`compiledPackages` would then do nothing, and the types refuse the two together.
Set the compiler's own `sources` option in your list instead. The `?v=` query
then stays, so for the development server the pattern has to accept it and the
preset must not depend on the file extension:

```ts
export const pluginsConfig = createReactRouterPluginsConfig({
  appRootUrl: import.meta.url,
  babelConfigOverrides: {
    plugins: [
      [
        'babel-plugin-react-compiler',
        {
          sources: (file: string) =>
            !file.includes('node_modules') ||
            /[\\/]@acme[\\/]ui[\\/]/.test(file),
        },
      ],
    ],
    presets: [
      [
        '@babel/preset-typescript',
        { allExtensions: true, allowDeclareFields: true, isTSX: true },
      ],
    ],
  },
  babelIncludePattern:
    /^(?!.*\.test\.).*(?:\.[jt]sx?$|\/@acme\/ui\/.*\.[jt]sx?\?v=)/,
});
```

`allowDeclareFields` keeps the class fields that have no value, which matters
because the preset now reads every file, plain JavaScript included. `isTSX` reads every file as TSX, so a `.ts` file with a `<Type>value` cast fails
to parse. `compiledPackages` does not have that limit.

`build` passes `react-router build` only `NODE_ENV`, the names in `buildEnv`
and the system variables Vite Task always passes, and it keys its cache on the
first two. A variable the build reads that is not in `buildEnv` is empty in the
build. Its value is also missing from the cache key, so a change replays the
previous output.

`start` runs uncached, as `test` and `test:coverage` do. It serves until it is
stopped, so it has no finished run to replay, and Vite Task tracks a cached
task through files in the OS temp dir that a signal stop leaves behind.

A task cannot share its name with a `package.json` script. If a project keeps a
`build`, `start`, `test` or `test:coverage` script after adopting these tasks,
`vp run` fails to load the task graph: "Task …#test:coverage conflicts with a
package.json script of the same name". Delete the script, or move its
command into the task by overriding that task in the config.

## Pre-bundling a library compiled from source

A library that ships TypeScript source is compiled by the app, so it goes in
`optimizeDeps.exclude`: pre-bundled, its files would never reach StyleX or the
React Compiler. Vite's dependency scan stops at an excluded package, so nothing
the library imports is pre-bundled at startup, and React Router's plugin gives
the scan no entries of its own unless `future.unstable_optimizeDeps` is on. The
browser then finds those dependencies on the first page load. Vite optimizes
them mid-session and can reload the page ("optimized dependencies changed.
reloading"), which can leave the page with two copies of React. A CommonJS
dependency of the library can also reach the browser without being
pre-bundled and fail to load. Production builds are not affected.

`createSourceLibraryOptimizeDepsConfig` returns the settings that avoid it.
Spread them into the config:

```ts
import { createSourceLibraryOptimizeDepsConfig } from '@lcabrera/vite-config/optimizeDeps';
import { defineConfig } from 'vite-plus';

export default defineConfig({
  ...createSourceLibraryOptimizeDepsConfig({
    appRootUrl: import.meta.url,
    libraries: [{ entries: ['components/**/*.tsx'], name: '@acme/ui' }],
  }),
});
```

It returns:

- `optimizeDeps.entries`: the app's `.tsx` files under `appDirectory`, except
  the root route, `*.server.*` files and test, spec and story files; then each
  library's scan roots, again without its test, spec and story files. The root
  route is left out because it usually re-exports the root loader, and the scan
  would follow it into server code.
- `optimizeDeps.exclude`: each library.
- `optimizeDeps.include`: `@stylexjs/stylex` and `react/compiler-runtime`. The
  compilers `./plugins` sets up add those imports to the files they compile, so
  no scan finds them. Vite resolves them from the app at startup, so the app
  needs `@stylexjs/stylex` and React 19, which ships `react/compiler-runtime`,
  and Vite warns about one it cannot resolve. An app that does not run one of
  those compilers passes `withStylexInclude: false` or
  `withReactCompilerInclude: false`.
- `cacheDir`, only when you pass a non-empty one.

`appDirectory` defaults to `src` and `rootRouteFile`, which is relative to it,
to `root.tsx`. Pass the values your React Router config uses: its own default
directory is `app`.

Each library is resolved from `appRootUrl` with `require.resolve`, so the paths
are those of the copy the app installed, wherever the package manager put it.
Its main entry must resolve under the `require` or `default` condition. A
library's `entries` are globs relative to the folder holding that main entry.
Without them the scan starts from the main entry alone, which misses a module
the app reaches only through a deep import. List the folders that hold the
library's browser code, not the whole library: the dependencies of a
server-only module in the scan are pre-bundled for the browser, and one that
imports an optional peer the app did not install stops the optimizer with "The
following dependencies are imported but could not be resolved".

`entries`, `exclude` and `include` are added after the defaults. An `entries`
pattern is relative to Vite's `root`, as Vite reads it. A dependency that only a
file outside the scan imports, such as the root route, goes in `include`.

Two dev servers for the same app share its cache folder, `node_modules/.vite`,
so one re-optimizing can break the pages the other is serving. Give the second
one its own with `cacheDir`, for example from an environment variable that only
the second server sets: an unset or empty value leaves Vite's default.

## Peer dependencies

The peer list is long on purpose: this package composes other people's ESLint
plugins and Vite plugins, and resolving a second copy of one of them is the
failure mode that would otherwise be silent. `vite-plus` is the only required
peer. Every other peer is optional, so a package manager installs none of them
for you: install the set for the subpaths you use.

| Subpaths                                                                                                  | Install                                                                                                                                                                                       |
| --------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `./fmt`, `./lint`, `./optimizeDeps`, `./pack`, `./run`, `./eslint-restrictions`, `./fixReactRouterAssets` | `vite-plus`                                                                                                                                                                                   |
| `./plugins`                                                                                               | `@react-router/dev`, `@stylexjs/unplugin`, `vite-plugin-babel`, `@babel/preset-typescript`, `babel-plugin-react-compiler`                                                                     |
| `./eslint-base-custom-rules`                                                                              | `eslint`, `@lcabrera/eslint-plugin`, `@eslint/js`, `typescript-eslint`, `eslint-config-prettier`, `eslint-plugin-perfectionist`, `eslint-plugin-security`, `eslint-plugin-unicorn`, `globals` |
| `./eslint-custom-rules`                                                                                   | the `./eslint-base-custom-rules` set, plus `eslint-plugin-react-x`, `eslint-plugin-react-dom`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh` and `@stylexjs/eslint-plugin`       |

`./optimizeDeps` imports nothing from another package. The two dependencies
its `include` names are resolved from the app rather than from this package,
because they belong to the code the app compiles, so they are not peers here.

So a project that lints with `./lint` alone and never runs ESLint installs no
ESLint package, and no `typescript-eslint` peer range constrains the
`typescript` it picks. A missing package fails at a different moment in each
ESLint subpath:

- `./eslint-base-custom-rules` imports its whole set statically, so the
  `import` itself fails with `ERR_MODULE_NOT_FOUND`: "Cannot find package
  '@eslint/js' imported from …", naming the first package it could not find.
- `./eslint-custom-rules` imports only `@lcabrera/eslint-plugin` statically.
  Without it, the `import` fails with `ERR_MODULE_NOT_FOUND`, as above. The
  rest of its set is resolved from your `tsconfigRootDir` when
  `createCustomRulesLintConfig()` runs, so the `import` succeeds and the
  awaited call rejects with `MODULE_NOT_FOUND`: "Cannot find module
  'typescript-eslint'", followed by a require stack naming your project's
  `package.json`.

One trap worth stating plainly: `./eslint-custom-rules` resolves its plugins
from **the consuming project's** `tsconfigRootDir`, not from this package. Under
pnpm's isolated layout a peer dependency is linked into the dependent's
directory, so declaring the peers here documents the requirement but does not
satisfy that resolver — the project running ESLint has to declare the React
plugin set (`eslint-plugin-react-x`, `eslint-plugin-react-dom`,
`eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`,
`@stylexjs/eslint-plugin`) itself.

The declared peer ranges are the versions this package is exercised against; a
wider range has not been tested. `@babel/preset-typescript` is the exception:
its range also admits the older major that matches the `@babel/core`
`vite-plugin-babel` peers on, because `./plugins` hands the preset to that plugin
and only that major installs with no unmet peer. This package's own suite runs
that older major, so the newer one is exercised only by projects that install
it.

Options differ by major. On the older one, a project that includes files by
module id rather than by extension passes `{ allExtensions: true, isTSX: true }`,
plus `allowDeclareFields: true` to keep a class field declared without an
initializer, which the newer major keeps by default.
The newer one takes `{ ignoreExtensions: true }` for that, and since that option
does not enable JSX, the project also passes `parserOpts: { plugins: ['jsx'] }`
to the Babel pass.

## License

MIT
