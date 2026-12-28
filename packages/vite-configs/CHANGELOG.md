# @lcabrera/vite-config

## 0.23.0

### Minor Changes

- 291f239: `createReactRouterPluginsConfig` takes `compiledPackages`, a list of installed
  packages the React Compiler compiles besides your own files, such as
  `['@lcabrera/ui']`. The compiler skips `node_modules` otherwise. The list is
  empty by default, so nothing changes until you set it.

  A compiled package makes the client bundle larger and the build longer, so
  measure before you add one. The option has no effect beside a
  `babelConfigOverrides.plugins` list, which replaces the compiler's entry, and the
  types refuse the two together.

## 0.22.0

### Minor Changes

- 8f3af37: The `vite-plus` peer moves to `1.12.0`, the version this package is now exercised against. The other peers raise their floors to the versions it is tested with: `typescript-eslint` `^8.77.0`, `eslint-plugin-react-dom` and `eslint-plugin-react-x` `^5.30.10`, and `globals` `^17.15.1`.

  **This is the breaking part:** `vite-plus` is pinned exactly, so a consumer on 1.11.1 gets an unmet peer until it moves to 1.12.0. Move the `vite` alias with it, to `npm:@voidzero-dev/vite-plus-core@8.4.5000`. `vitest` stays on 5.1.2.

## 0.21.0

### Minor Changes

- 5ad1b4a: New `./optimizeDeps` subpath with `createSourceLibraryOptimizeDepsConfig`, for an app that compiles a library from its source. Excluding such a library from pre-bundling also stops Vite's dependency scan at it, so the dev server found the library's dependencies on the first page load: it optimized them mid-session and could reload the page or serve a CommonJS dependency without pre-bundling it. The helper resolves each library from the app's location and returns the `optimizeDeps` block that prevents this: the app's pages and the library's main entry, or the library folders you name, as scan entries, without test, spec, story or `*.server.*` files or the root route; the library in `exclude`; and `@stylexjs/stylex` and `react/compiler-runtime` in `include`, because the compilers add those imports themselves. Pass `entries`, `exclude` and `include` to add your own, `withStylexInclude: false` or `withReactCompilerInclude: false` when the app does not run that compiler, and `cacheDir` to give a second dev server its own cache folder.

## 0.20.0

### Minor Changes

- a7077e3: Every ESLint package is now an optional peer, so a project that uses no ESLint subpath installs none of them.

  `@lcabrera/eslint-plugin` moved from `dependencies` to an optional peer (`>=0.4.4 <1.0.0`), and `@eslint/js`, `eslint`, `typescript-eslint`, `eslint-config-prettier`, `globals`, `@stylexjs/eslint-plugin` and the `eslint-plugin-*` set are now optional peers too. `vite-plus` is the only required peer. A project that lints with `./lint` alone no longer gets typescript-eslint installed, so a `typescript` 7 install no longer reports an unmet peer.

  **Action needed if you use `./eslint-base-custom-rules` or `./eslint-custom-rules`:** your package manager no longer installs their packages for you. Add them to your own `devDependencies`:

  - `./eslint-base-custom-rules`: `eslint`, `@lcabrera/eslint-plugin`, `@eslint/js`, `typescript-eslint`, `eslint-config-prettier`, `eslint-plugin-perfectionist`, `eslint-plugin-security`, `eslint-plugin-unicorn`, `globals`.
  - `./eslint-custom-rules`: the same set, plus `eslint-plugin-react-x`, `eslint-plugin-react-dom`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh` and `@stylexjs/eslint-plugin`.

  Without them, the two subpaths fail at different moments. `./eslint-base-custom-rules` imports its set statically, so the `import` fails with `ERR_MODULE_NOT_FOUND` ("Cannot find package '@eslint/js' imported from …"). `./eslint-custom-rules` imports only `@lcabrera/eslint-plugin` statically; without it the `import` fails the same way. It resolves the rest from your `tsconfigRootDir` when `createCustomRulesLintConfig()` runs, so with only `@lcabrera/eslint-plugin` installed the `import` succeeds and the awaited call rejects with `MODULE_NOT_FOUND` ("Cannot find module 'typescript-eslint'", with a require stack naming your `package.json`).

  `./fmt`, `./lint`, `./pack`, `./run`, `./eslint-restrictions` and `./fixReactRouterAssets` need only `vite-plus`.

## 0.19.0

### Minor Changes

- 47f75a8: `createReactRouterRunConfig` takes `buildEnv`, a list of variable names or wildcard patterns such as `VITE_*`, for the variables the build reads besides `NODE_ENV`. Each one now reaches `react-router build` and keys its cache. Before, Vite Task passed the build only `NODE_ENV` and its default system variables. A variable such as a commit SHA was unset under `vp run build`, and a changed value replayed the previous build from the cache. With no `buildEnv`, the build is unchanged.

## 0.18.0

### Minor Changes

- 9fc9909: `createLintConfig` exempts test files (`**/*.test.*`, `**/*.spec.*`) from `unicorn/no-null`, so a test can feed the `null` that `formData.get`, `headers.get` or a database row really returns without an `oxlint-disable` comment. Source files are checked as before. An `oxlint-disable-next-line unicorn/no-null` comment in a test file now silences nothing, which this config reports as an error: delete it.

  The README now warns that turning a returned `null` into `undefined` leaves `=== null` and `!== null` checks on it quietly wrong, since the rule doesn't report them.

## 0.17.0

### Minor Changes

- 1e77e4f: The `eslint-plugin-unicorn` peer moves to `^81.0.2`. In 81, `unicorn/no-magic-escape-sequences` and `unicorn/prefer-string-coercion` join the recommended set the shared ESLint config enables, and so do `unicorn/prefer-map-get`, `unicorn/no-adjacent-block-comments` and `unicorn/prefer-named-character-references`. `unicorn/prefer-default-parameters` reports more fallbacks than it did in 80. A project's ESLint pass can report new findings after the upgrade. Its suggestion is not safe everywhere: a default parameter replaces `undefined` only, so a fallback written with `??` that also receives `null` changes behaviour if it is rewritten.

  `unicorn/no-null` moves from the ESLint factories to `./lint`. From 81 the ESLint rule also reports `null` in a type, which a ref, a DOM value or a Web API result forces, and it has no option to skip types, so the ESLint factories now turn it off. `createLintConfig` turns Oxlint's `unicorn/no-null` on instead, which reports `null` values only. Files matching `**/scripts/**/*.{js,mjs,cjs}`, `**/*.config.{js,mjs,cjs}` or `**/*.stylex.ts` stay exempt, as in the ESLint factories; a `.ts` script or a `vite.config.ts` is not. `createLintConfig` also takes a `toolingScriptPatterns` option, like the ESLint factories, for scripts kept elsewhere.

  **This is the breaking part:** a consumer on 80 gets an unmet peer until it moves to 81. A project that uses the ESLint factories without `./lint` no longer gets a `null` check from this package. A project that uses `./lint` without the ESLint factories gets one for the first time: its `null` values start failing `vp lint`.

## 0.16.0

### Minor Changes

- da71909: The shared ESLint rules now ask for `Number.NaN` and `Number.POSITIVE_INFINITY` instead of the global `NaN` and `Infinity`. `unicorn/prefer-global-number-constants` is off, and `unicorn/prefer-number-properties` checks `NaN` and `Infinity` too, so the ESLint pass agrees with Biome's `useNumberNamespace` and Sonar's S7773. A global `NaN` or `Infinity` now fails the ESLint pass, and `eslint --fix` rewrites it.

## 0.15.0

### Minor Changes

- e6973de: The `vite-plus` peer moves to `1.11.1`, the version this package is now exercised against. The other peers raise their floors to the versions it is tested with: `eslint` `^10.17.0`, `typescript-eslint` `^8.76.0`, `eslint-plugin-react-dom` and `eslint-plugin-react-x` `^5.30.9`, and `@react-router/dev` `^8.5.5`.

  **This is the breaking part:** `vite-plus` is pinned exactly, so a consumer on 1.10.0 gets an unmet peer until it moves to 1.11.1.

### Patch Changes

- Updated dependencies [e6973de]
  - @lcabrera/eslint-plugin@0.4.4

## 0.14.0

### Minor Changes

- 7bd227a: The `vite-plus` peer moves to `1.10.0`, the version this package is now exercised against. The other peers raise their floors to the versions it is tested with: `typescript-eslint` `^8.75.0`, `eslint-config-prettier` `^10.2.0` and `@react-router/dev` `^8.5.4`.

  **This is the breaking part:** `vite-plus` is pinned exactly, so a consumer on 1.9.0 gets an unmet peer until it moves to 1.10.0.

### Patch Changes

- Updated dependencies [7bd227a]
  - @lcabrera/eslint-plugin@0.4.3

## 0.13.0

### Minor Changes

- 51ae3a0: The `vite-plus` peer moves to `1.9.0`, the version this package is now exercised against. The lint peers raise their floors to the versions it is tested with: `eslint-plugin-react-dom` and `eslint-plugin-react-x` `^5.30.8`, and `globals` `^17.15.0`.

  **This is the breaking part:** `vite-plus` is pinned exactly, so a consumer on 1.8.0 gets an unmet peer until it moves to 1.9.0.

## 0.12.0

### Minor Changes

- d7852c8: The `eslint-plugin-unicorn` peer moves to `^80.0.0`. In 80, `unicorn/prefer-minimal-ternary` and `unicorn/prefer-simplified-conditions` flag more patterns than they did in 79. Both are in the recommended set that the shared ESLint config enables, so a project's ESLint pass can report new findings after the upgrade.

  **This is the breaking part:** a consumer on 79 gets an unmet peer until it moves to 80.

  The README now says that a `build`, `start`, `test` or `test:coverage` script in `package.json` stops `vp run` from loading the tasks `./run` defines.

- b547ba3: The `vite-plus` peer moves to `1.8.0`, the version this package is now exercised against. The lint and React Router peers raise their floors to the versions it is tested with: `eslint` `^10.16.0`, `typescript-eslint` `^8.74.0`, `eslint-config-prettier` `^10.1.9`, `eslint-plugin-react-dom` and `eslint-plugin-react-x` `^5.30.7`, and `@react-router/dev` `^8.5.3`.

  **This is the breaking part:** `vite-plus` is pinned exactly, so a consumer on 1.7.0 gets an unmet peer until it moves to 1.8.0.

### Patch Changes

- Updated dependencies [b547ba3]
  - @lcabrera/eslint-plugin@0.4.2

## 0.11.0

### Minor Changes

- 8565832: The `vite-plus` peer moves to `1.7.0`, the version this package is now exercised against. The lint and React Router peers raise their floors to the versions it is tested with: `eslint` `^10.15.0`, `typescript-eslint` `^8.73.0`, `eslint-plugin-perfectionist` `^5.14.0`, `eslint-plugin-react-dom` and `eslint-plugin-react-x` `^5.30.5`, `eslint-plugin-react-refresh` `^0.5.8`, `@react-router/dev` `^8.5.2`, and `@stylexjs/eslint-plugin` and `@stylexjs/unplugin` `^0.19.2`.

  **This is the breaking part:** `vite-plus` is pinned exactly, so a consumer on 1.6.0 gets an unmet peer until it moves to 1.7.0.

### Patch Changes

- Updated dependencies [8565832]
  - @lcabrera/eslint-plugin@0.4.1

## 0.10.0

### Minor Changes

- 36e2848: The `vite-plus` peer moves to `1.6.0`, the version this package is now exercised against.

  **This is the breaking part:** `vite-plus` is pinned exactly, so a consumer on 1.4.0 gets an unmet peer until it moves to 1.6.0.

- 2efb4f3: The peer floors move to the versions this package is exercised against: `eslint-plugin-react-dom` and `eslint-plugin-react-x` `^5.30.1`, and `typescript-eslint` `^8.72.2`. A consumer below one of those, such as `typescript-eslint` 8.72.1, gets an unmet peer and has to move up to the floor. The other peers are unchanged.
- d956ffa: The peer floors move to the versions this package is exercised against: `eslint` `^10.14.0`, `eslint-plugin-security` `^4.2.1`, and `globals` `^17.14.0`. A consumer below one of those, such as `eslint` 10.13.0, gets an unmet peer and has to move up to the floor. The other peers are unchanged.
- 9b6ef32: The `eslint-plugin-unicorn` peer moves to `^79.0.0`, and the shared configs turn `unicorn/prefer-smaller-scope` off in TypeScript files (`.ts`, `.mts`, `.cts`, `.tsx`).

  79 extends that rule to type aliases: it asks for a type used by one function to move inside that function's body. These configs keep argument and props types as named module-level types, so in TypeScript the rule reports the shape they ask for. The rule takes no options, so the entry is scoped by file instead. JavaScript files keep the rule's variable check.

  **This is the breaking part:** a consumer on `eslint-plugin-unicorn` 78 gets an unmet peer until it moves to 79, and 79's new recommended rule `prefer-includes-over-repeated-comparisons` may report on its code. `consistent-boolean-name` was already on in these configs, so its move into the recommended set changes nothing.

### Patch Changes

- 9ce601d: Both ESLint configs ignore `.fallow/`. fallow writes its run state there, including instrumented copies of the sources it mutates, in whichever root it analyses, so after `fallow mutation --root <package>` the ESLint pass in that package read those copies as source and failed on them.
- Updated dependencies [3117ab4]
- Updated dependencies [2efb4f3]
  - @lcabrera/eslint-plugin@0.4.0

## 0.9.0

### Minor Changes

- 38c1a64: `createLintConfig` now fails `vp lint` on a warning and on an `oxlint-disable` directive that silences nothing, and enables `react/exhaustive-effect-dependencies`, `react/no-unstable-nested-components` and `promise/always-return` at error.

  Oxlint no longer reads `eslint-disable` directives (`respectEslintDisableDirectives: false`). An `eslint-disable` comment names an ESLint rule, which Oxlint would otherwise report as an unused directive; it keeps working for the ESLint pass. A repository that silenced an Oxlint finding with an `eslint-disable` comment will see that finding after upgrading, as will a repository with a stale `oxlint-disable` comment or one of the three rules firing. Fix the code, or delete the stale directive.

- 0f18c43: `createCustomRulesLintConfig` now turns off `react-hooks/exhaustive-deps` and `react-x/exhaustive-deps`. ESLint no longer reports a missing hook dependency, and the `correctness` category of the `./lint` Oxlint config reports it as an error. That covers a prop left out of an effect's or a callback's dependency array and a ref's `.current` read in an effect cleanup.

  **This is the breaking part:** the config sets `reportUnusedDisableDirectives: 'error'`, so an `// eslint-disable-next-line react-hooks/exhaustive-deps` or `react-x/exhaustive-deps` comment left in your code now fails the ESLint pass as an unused directive. Delete the directive (`eslint --fix` removes it). If Oxlint now reports that line, either fix the dependency array or replace the comment with `// oxlint-disable-next-line react-hooks/exhaustive-deps`.

  A project that uses `./eslint-custom-rules` without `./lint` should turn one of the two ESLint rules back on in its own config.

- 7b50e16: The peer ranges move to the versions this package is now exercised against: `vite-plus` `1.4.0` (exact), `@react-router/dev` `^8.5.1`, `eslint` `^10.13.0`, `typescript-eslint` `^8.72.1`, `eslint-plugin-perfectionist` `^5.13.0`, and `eslint-plugin-react-dom` and `eslint-plugin-react-x` `^5.28.8`.

  **This is the breaking part:** `vite-plus` is pinned exactly, so a consumer on 1.3.0 gets an unmet peer until it moves to 1.4.0. Every other floor rises inside its major, so a consumer below one of them, such as `eslint` 10.12, gets an unmet peer and must move up to the floor.

- 52b5562: The `test` and `test:coverage` tasks from `createReactRouterRunConfig` now run `vp test run` instead of invoking Vitest's binary by its `node_modules` path. The arguments are unchanged, and both tasks still run uncached. `vp test` resolves Vitest from vite-plus's own dependencies before the project's.

  **This is the breaking part:** the Vitest that runs these tasks is the one `vite-plus` depends on, and `vp toolchain vitest` prints its version. The project's own `vitest` dependency no longer picks the runner, so upgrading `vite-plus` can move a plain `test` run to a different Vitest major. `test:coverage` passes `VITEST_COVERAGE_FLAGS`, which selects the v8 provider. Keep `@vitest/coverage-v8` at the version `vp toolchain vitest` prints, or the coverage run loads a provider built for a different Vitest.

### Patch Changes

- 61bcb92: The README now says which cases `react/exhaustive-effect-dependencies` reports that the `correctness` category's `react-hooks/exhaustive-deps` does not, and that a prop missing from an effect's dependency array is reported by both. The config is unchanged.
- cfc2f24: The `start` task from `createReactRouterRunConfig` now runs uncached (`cache: false`), as `test` and `test:coverage` already did. `start` serves until something stops it, so there is no finished run to replay. Tracking a cached task makes Vite Task create an IPC socket directory, a seccomp socket and a shared-memory file in the OS temp dir, and when a signal stops the server those three are left behind on every run. The command itself is unchanged.
- d15e7a8: The README now says that a workspace `vite.config.ts` sets `pack`, `run` and its Vite/Vitest config, and that `fmt`, `lint` and `staged` belong in the root config only. It used to list `fmt` among the workspace keys. A package-directory `vp fmt` applies a workspace `fmt` block that `vp check` never applies, so the same file could be formatted two ways.
- Updated dependencies [7b50e16]
- Updated dependencies [c1faee8]
  - @lcabrera/eslint-plugin@0.3.5

## 0.8.0

### Minor Changes

- cd29a22: Both eslint factories now configure `perfectionist/sort-imports` to treat a block comment as a partition. The sort's autofix used to count a file's leading block comment as part of the first import, so sorting that import further down moved the file header into the import list. A block comment is now left where it is, and the imports above and below it are sorted separately. Line comments still move with the import they sit on.
- cd29a22: `createBaseCustomRulesLintConfig` and `createCustomRulesLintConfig` accept a `toolingScriptPatterns` option. Each glob it names receives the tooling-script block that files under `scripts/` and `*.config.*` files already get, for a repository whose own commands live in a directory with another name. The default is `[]`, so an existing config lints exactly as before.
- 1369e4c: The peer ranges move to the versions this package is now exercised against: `typescript-eslint` `^8.71.2`, and `eslint-plugin-react-dom` and `eslint-plugin-react-x` `^5.28.0`.

  **This is the breaking part:** each floor rises inside its major, so a consumer on a release below any of them, such as `eslint-plugin-react-x` 5.24, now gets an unmet peer and must move up to the floor.

- d4f8a54: The `vite-plus` peer moves to `1.3.0`, the exact pin this package is built against. A consumer still on `0.3.0` gets an unmet peer and has to move up with it.

  `createReactRouterRunConfig` nests the build task's `env` and `input` under `cache`. Vite+ 1.3 rejects those two keys beside a `cache` setting, so a build task that still returns them there fails while loading its task graph.

  **This is the breaking part:** a caller that read `tasks.build.env` or `tasks.build.input` now finds them on `tasks.build.cache`, and the peer no longer admits Vite+ 0.3.

- 4bf2cc6: The `eslint-plugin-unicorn` peer range moves to `^78.0.0`. Both shared configs (`createCustomRulesLintConfig` and `createBaseCustomRulesLintConfig`) apply unicorn 78's recommended set with the same settings as before. No rule is switched on or off, and no option changes.

  **This is the breaking part:** the range no longer admits unicorn 77, so a consumer on it gets an unmet peer and must move up. Some rules that were already on report more in 78, so code that passed lint before can now fail:

  - `unicorn/no-negated-condition` reports a condition built from `&&` or `||` over negated operands, such as `a !== x && !b ? c : d`. Its autofix applies De Morgan's law and swaps the branches.
  - `unicorn/prefer-minimal-ternary` now compares the parts the two branches share while ignoring formatting. A ternary such as `c ? f(a, x) : f(b, x)` is reported even when its branches wrap differently across lines.
  - `unicorn/prefer-default-parameters` reports a destructured binding read only as `binding || earlier` or `binding ?? earlier`, where `earlier` is a binding declared before it in the same pattern. Its suggestion makes `earlier` the default, and a default applies only to `undefined`. With `||`, that changes behaviour for every other falsy value, so check the binding's type before you accept it: for a `boolean`, `a || b` is a disjunction, not a fallback.
  - Many unicorn rules used to skip code that contains a comment. They now report it and only withhold a fix that would delete the comment.

  The two rules unicorn 78 adds, `no-unnecessary-default-arguments` and `no-repeated-call-wrappers`, are not in its recommended set and stay off.

### Patch Changes

- Updated dependencies [1369e4c]
  - @lcabrera/eslint-plugin@0.3.4

## 0.7.0

### Minor Changes

- 19e7fc5: `unicorn/prefer-default-parameters` is now on in both shared configs (`createCustomRulesLintConfig` and `createBaseCustomRulesLintConfig`) as an error. Code that passed before can fail lint under it.

  The rule reports a parameter or a destructured binding that is read as `x ?? literal` or `x || literal`, and asks for the default to sit where the value is declared. A default applies to `undefined` only. Where `null` can reach the binding, a mechanical rewrite changes what `null` does, so write that `null` path out explicitly (for example `typeof x === 'string' ? x : ''`) rather than accepting the suggested default.

- 0ae748a: The peer ranges move to the versions this package is now exercised against: `eslint` `^10.12.0`, `typescript-eslint` `^8.71.0`, `eslint-plugin-react-dom` and `eslint-plugin-react-x` `^5.24.2`, `eslint-plugin-security` `^4.2.0` and `globals` `^17.13.0`.

  **This is the breaking part:** each floor rises inside its major, so a consumer on a release below any of them, such as `eslint` 10.11, now gets an unmet peer and must move up to the floor.

  `createBaseCustomRulesLintConfig` and `createCustomRulesLintConfig` now declare their return types, `Linter.Config[]` and `Promise<Linter.Config[]>` from `eslint`. They were published as `any[]` and `Promise<any[]>` only because inference gave up. With the `eslint-plugin-react-x` 5.24 types it no longer does, and the inferred type named `@typescript-eslint/utils`, which this package does not declare. Code that relied on the old `any` to index an entry as an arbitrary shape now gets a type error at that spot.

- 2a41f15: The `eslint-plugin-unicorn` peer range moves to `^77.0.0`, and both shared configs (`createCustomRulesLintConfig` and `createBaseCustomRulesLintConfig`) now apply unicorn 77's recommended set with the settings below.

  **This is the breaking part:** the range no longer admits unicorn 73 to 76, so a consumer on any of them gets an unmet peer and must move up. Code that passed before can now fail lint under the rules listed as on.

  **On, new in the recommended set:** `no-async-iterator-callback`, `no-conflicting-constraints`, `no-incomplete-accessor-override`, `no-ineffective-csp-directives`, `no-invalid-boolean-attribute-value`, `no-invalid-dom-token`, `no-invalid-integrity`, `no-invalid-intl-options`, `no-invalid-property-descriptor`, `no-invalid-response-options`, `no-invalid-style-set-property`, `no-invalid-temporal-arithmetic`, `no-invalid-url-protocol-comparison`, `no-leading-empty-lines`, `no-prevent-default-in-passive-listener`, `no-unnecessary-parameters`, `no-unsafe-json-serialization`, `no-unused-builtin-method-return` (it replaces `no-unused-array-method-return`), `no-unused-iterator-helper`, `no-url-in-search-params`, `no-useless-set-construction`, `no-using-resource-escape`, `prefer-combined-guards`, `prefer-escaped-irregular-whitespace`, `prefer-iterator-zip`, `prefer-literal-ascii`, `prefer-promise-static-methods`, `prefer-short-escape-sequences`, `prefer-temporal-conversion` and `require-text-decoder-streaming`, all with the `unicorn/` prefix.

  **On, and reporting more than in 73:** `unicorn/prefer-early-return`, `unicorn/prefer-continue`, `unicorn/prefer-group-by` and `unicorn/prefer-minimal-ternary`.

  **`unicorn/prefer-ternary` takes `only-single-line`.** In unicorn 77 the rule also merges an `if` that returns with the `return` after it. Under this option it still does that when the condition and both values each fit on one line, and leaves a multi-line guard clause alone.

  **`unicorn/no-unnecessary-parameters` is off in tests.** A block matching `**/*.{test,spec}.*` and `**/e2e/**` (script and TypeScript extensions only) switches it off. In a test, a helper that the current cases all call the same way is still a general helper, and inlining the value makes it specific to those cases. Source files keep the rule.

  **Off:**

  - `unicorn/no-asterisk-prefix-in-documentation-comments` rejects the `*` line prefix of a JSDoc block. It is a style preference that changes no behaviour and catches no bug.
  - `unicorn/no-top-level-side-effects` reports `export default defineConfig(...)`, `export default createRule(...)` and a default-exported config array, which are pure factory calls. Its only fix binds the same call to a variable first.
  - `unicorn/no-unnecessary-array-flat-map` asks a `flatMap` callback to return a bare value instead of a one-element array. A callback that returns an array from every branch shows at a glance that it yields zero, one or many, and the bare value saves only one allocation.

### Patch Changes

- 1dfa518: The package's own build now declares `@babel/core` as a dev dependency, on the major `vite-plugin-babel` peers on, and its suite runs the older `@babel/preset-typescript` major that matches it. The README is updated to match. It now says the suite runs the older major, and that a project on that major passes `allowDeclareFields: true` alongside `allExtensions` and `isTSX` to keep a class field declared without an initializer. Peer ranges and the `./plugins` output are unchanged.
- Updated dependencies [0ae748a]
  - @lcabrera/eslint-plugin@0.3.3

## 0.6.1

### Patch Changes

- 5ca7b6a: The optional `@babel/preset-typescript` peer now also accepts the major that
  matches the `@babel/core` `vite-plugin-babel` peers on. `./plugins` hands the
  preset to `vite-plugin-babel`. With only the newer major allowed, a project that
  installed the preset matching that core got an unmet peer on this package, and a
  project that installed the newer major got one on every Babel package under the
  preset.

## 0.6.0

### Minor Changes

- 827c977: The peer ranges move to the versions this package is now exercised against:
  `@react-router/dev` `^8.4.0`, `@stylexjs/eslint-plugin` and `@stylexjs/unplugin`
  `^0.19.1`, `eslint` `^10.11.0`, `typescript-eslint` `^8.70.1`,
  `eslint-plugin-perfectionist` `^5.12.1`, `eslint-plugin-react-dom` and
  `eslint-plugin-react-x` `^5.20.8`, `eslint-plugin-react-refresh` `^0.5.7` and
  `eslint-plugin-security` `^4.1.0`.

  **This is the breaking part:** each floor rises inside its major, so a consumer
  on a release below any of them, such as `eslint` 10.10 or `@react-router/dev`
  8.3, now gets an unmet peer and must move up to the floor.

### Patch Changes

- Updated dependencies [827c977]
  - @lcabrera/eslint-plugin@0.3.2

## 0.5.0

### Minor Changes

- ea0bcdf: The ESLint config no longer ignores a workspace's `scripts/` directory. That
  entry sat in `GLOBAL_IGNORES` in both factories, and it meant a package whose
  source lives under `scripts/` was reported clean without being read — a pass
  indistinguishable from a correct one. A consumer upgrading will see findings in
  files this config has been skipping.

  Six settings come with it, in a new block scoped to a `scripts/` path or a
  config file a tool loads (`**/scripts/**/*.{js,mjs,cjs}`,
  `**/*.config.{js,mjs,cjs}`). The reason for five of them is a fact about that
  position, not about the language: a file there is a command a developer ran,
  rather than anything serving a request. Plain JavaScript elsewhere in your tree
  — an `.mjs` request handler included — keeps every one of these on their
  defaults:

  - `security/detect-non-literal-fs-filename`, `security/detect-unsafe-regex` and
    `security/detect-non-literal-regexp` are off in that block. Each guards
    against untrusted input reaching a dangerous construct, and a command a
    developer ran has none: the paths and subjects are the repository's own.
  - `unicorn/max-nested-calls` allows four rather than three there, which is what
    `JSON.parse(readFileSync(join(root, name), 'utf8'))` costs. Everywhere else
    keeps three.
  - `unicorn/no-null` is off there. In a tooling script `null` is usually another
    API's value — `RegExp#exec`, `child_process` `status`, the second argument to
    `JSON.stringify` — or a JSON absence a reader can see, where `undefined` is a
    key that vanishes.

  The sixth is about a shape rather than a position. `perfectionist/sort-objects`
  leaves an object alone when every key it has is `types` or `default`: those two
  are export conditions, a resolver reads them in written order, and sorting them
  alphabetically puts `default` first and changes which file a consumer resolves.
  Every other object in that block is still sorted.

  Three apply everywhere:

  - `@typescript-eslint/no-require-imports` is off for `**/*.cjs`. `require()` is
    the module system that extension selects, not a lapse. A `.mjs` file that
    calls it is still reported.
  - `unicorn/no-useless-undefined` no longer checks arguments or arrow-function
    bodies. In an argument the rule cannot tell a redundant `undefined` from a
    load-bearing one and its fixer deletes both: dropping the initial value from
    `reduce(fn, undefined)` turns an empty array from `undefined` into a thrown
    `TypeError`. In an arrow body it rewrites `() => undefined` to `() => {}`,
    which is the same value and a worse callback. A useless `undefined` in a
    return or a variable is still reported.
  - `unicorn/import-style` accepts both spellings of a `node:path` import. The
    default asks for `import path from 'node:path'`, which is a fair reading of
    the call site — and not free where `path` is also the obvious name for the
    value, as it is throughout tooling code.

## 0.4.1

### Patch Changes

- 62bb601: Stop shipping documents a consumer cannot read, and gate the recurrence.

  `@lcabrera/ui`, `@lcabrera/server` and `@lcabrera/utils` shipped the whole
  markdown set beside their source — every `ARCHITECTURE.md`, the artifact
  inventory, the pattern guide. Those are written for a reader who has the
  repository cloned: in an install they are pages of relative links to a decisions
  directory that is not in the tarball, plus decision citations by bare number.
  `files` now carries `"!src/**/*.md"`, so the source arrives without them and the
  README states what a consumer needs, linking the rest by absolute URL.

  Every other published package carries the same negation for whichever directory
  it publishes its source from — `src`, or `scripts` for the two `.mjs` packages.
  It is inert in each of them today and changes nothing that ships, which a
  before/after comparison of every packed file list confirms. It is there
  because it is the only guard that makes a newly added `src/ARCHITECTURE.md`
  fail to ship outright, rather than merely be likely to trip the content gate on
  its way out. `@lcabrera/devkit`'s `assets` are the deliberate exception: that
  markdown is what the package exists to copy.

  `@lcabrera/repo-standards` adds `repo-verify-shipped-docs`, which packs each
  package named in `publishing.publicPackageDirs` and reads the markdown back out
  of the tarball — `files` decides its corpus, not the working tree, which is the
  only way to see a negated pattern at all. It reports a relative link that leaves
  the package, a link to a file the package does not ship, a path anchored at one
  of the author repository's own directories (`gates.shippedDocs.repoOnlyDirs`,
  defaulting to the conventional monorepo layout), and a decision cited with no
  absolute URL on the line. An empty package roster, and any package that ships no
  readable document, are refused rather than passed.

  The remaining published READMEs stop naming the repository's own tree in
  passing: the source directory each package lives in is now a link a reader can
  open.

- a26ff71: Remove the comments a declaration's name, signature and types already state,
  from every package source.

  Nothing about behaviour changes, but the removal is visible in an editor: a
  declaration's JSDoc is carried into the published `.d.mts`, so a tooltip that
  used to show a paragraph now shows the signature. What the paragraph said lives
  where it is dated — the ADR that owns the decision, or the pull request that
  made it — and the annotations a build reads (`@param`, `@returns` and the rest,
  in the JavaScript sources that ship them) are untouched, as are the one-line
  notes on a member of an exported type, which reach an installer and state what
  the member's own type cannot.

  Four declarations changed shape rather than only losing prose, because their
  only body was a comment and removing it left an empty block: `getApiBaseUrl`
  resolves a request URL through a helper instead of swallowing the parse in an
  empty `catch`, `parseVersionedPayload` and `collectPersistedStateSlices` return
  and `continue` explicitly, and the logger's no-op is an expression. Each behaves
  as it did. `collectPersistedStateSlices` also drops its `transformRaw`
  parameter, which every caller filled with the percent-decode
  `parseVersionedPayload` already performs.

  Two union member orders moved with them — `TableResponseError`'s arms and
  `AggregateItem`'s intersection — because the sort those rules apply reads the
  member's source text, and the text no longer carries a comment. A union is
  unordered to a consumer.

- Updated dependencies [62bb601]
- Updated dependencies [a26ff71]
  - @lcabrera/eslint-plugin@0.3.1

## 0.4.0

### Minor Changes

- ff3a7cb: New rule `no-habit-return-types`, enabled in both shared ESLint configs.

  It removes a return-type annotation TypeScript would have written itself, and it
  is auto-fixable. An explicit return type is sometimes deliberate — it can promise
  callers **less** than the function really returns — and that is indistinguishable
  in the source text from a redundant one. Telling them apart needs a type checker,
  which this plugin does not have.

  So the rule reports only annotations that cannot be hiding anything, because the
  body shape fixes the inferred type exactly: `void` and `Promise<void>` on a block
  body that returns no value and whose end point is plainly reachable, `boolean`
  where every return carries a comparison or a boolean literal, and `JSX.Element`
  where every return carries JSX — both under the same reachability condition,
  because a body that can fall off its end returns `undefined` on that path and
  inference gives `T | undefined`. Everywhere else it is silent — so a
  deliberate widening is never flagged, and the rule has no options and nothing to
  disable.

  The `void` arms ask whether the body can reach its bottom, because that is the
  question that separates `void` from `never`: TypeScript infers `never` for a
  function that neither returns nor reaches its bottom, so an annotation there is
  widening `never` to `void` and must not be removed. An `if`/`else` where both
  arms throw, a `switch` whose `default` throws, `for (;;)` and a throwing
  `finally` all make the bottom unreachable, while a guard clause — `if (bad)
  { throw … }` — does not, and is reported.

  **One case is out of reach and stays wrong.** A call to a function declared
  `(): never` also makes the bottom unreachable, so `(): void => { process.exit(1); }`
  infers `never` and this rule removes the annotation anyway. Deciding it means
  resolving the callee's signature, which needs a type checker this plugin does not
  have. The rule is auto-fixable and has nothing to disable, so if you meet this the
  annotation has to be restored by hand. Closing it properly needs a type-aware
  rule; it is stated here rather than left to be found.

  **Consumers of `@lcabrera/vite-config` get this as an error on their next
  upgrade.** It is auto-fixable, so `eslint --fix` clears it; the findings it
  raises are annotations their own compiler already reproduces.

  The trade is deliberate: `(): string` over a body returning a `string` is a habit
  this rule will not catch, because the same annotation over a body returning
  `'a' | 'b'` is a widening.

### Patch Changes

- 55211d7: Point `homepage`, `bugs` and `repository.url` at the repository's new name.

  The old URLs still resolve — GitHub redirects them — but only while the old name
  stays unregistered, and a published version's metadata can never be corrected in
  place. Every already-published version keeps the old URL permanently, so this is
  the first release whose links are right on their own.

  `@lcabrera/eslint-plugin` also changes what it prints into a consumer's lint
  output. ESLint shows `meta.docs.url` beside every finding, and none of the ten
  rules had a URL that resolved: eight emitted `https://example.com/rule/<name>`,
  the placeholder the first rule was scaffolded from, and two pointed at a
  `/rules/<name>` path this repository has never had. All ten now link to the
  rule's own section in the package README, which does exist, and they build that
  link from one shared factory instead of ten copies — the copies are what let
  eight of them drift.

- Updated dependencies [ff3a7cb]
- Updated dependencies [55211d7]
  - @lcabrera/eslint-plugin@0.3.0

## 0.3.0

### Minor Changes

- 4022625: The `eslint-plugin-unicorn` peer range moves to `^73.0.0`.

  **This is the breaking part:** the range no longer admits unicorn 72, so a
  consumer staying on 72 gets an unmet peer and must move with it.

  unicorn 73's recommended set adds `unicorn/single-line-block-comment-style`. The
  shared config turns it **off** for now, so upgrading does not silently impose a
  new comment style on anyone consuming this config.

  The rule's default option is `multiline`, and applied to a codebase that writes
  one-line doc comments its fixer rewrites

  ```ts
  /** One page of distinct values for a column. */
  ```

  into

  ```ts
  /*
  One page of distinct values for a column.
  */
  ```

  — a block comment with no `*` prefix on its content line, which is no longer
  JSDoc. Its other option, `single-line`, enforces the opposite direction. Picking
  between the two is a house-style decision rather than a correctness one, and it
  is deferred rather than settled: the entry in `SHARED_PLUGIN_RULE_SEVERITIES`
  carries the reason and names the issue that decides it.

  A consumer who wants the rule can enable it with either option; nothing here
  prevents that, and a comment already in canonical JSDoc form (`/**` followed by
  `* `-prefixed lines) is exempt under both.

## 0.2.0

### Minor Changes

- 1bac0d7: The repo's shared toolchain configuration is now a published package,
  `@lcabrera/vite-config`. It carries the Vite+ `fmt`/`lint`/`pack`/`run` factories
  and the two ESLint flat configs — the settings a monorepo otherwise copies into
  every workspace — plus the React Router asset-fix Vite plugin, folded in from
  what was a separate one-export package.

  ```ts
  // vite.config.ts, at the repo root
  import { createFmtConfig } from '@lcabrera/vite-config/fmt';
  import { createLintConfig } from '@lcabrera/vite-config/lint';
  import { defineConfig } from 'vite-plus';

  export default defineConfig({
    fmt: createFmtConfig({ ignorePatterns: ['build/'] }),
    lint: createLintConfig({
      workspaceRuntimes: {
        browser: ['apps/web/**'],
        node: ['packages/tooling/**'],
      },
    }),
  });
  ```

  Nine subpaths: `./fmt`, `./lint`, `./pack`, `./plugins`, `./run`,
  `./eslint-custom-rules`, `./eslint-base-custom-rules`, `./eslint-restrictions`
  and `./fixReactRouterAssets`.

  **Nothing here hardcodes a directory of ours.** Three things did, and each became
  an argument whose default is "none": the Oxlint workspace roster
  (`createLintConfig({ workspaceRuntimes })`), the StyleX source alias
  (`createReactRouterPluginsConfig({ stylexAliases })`) and the env files the
  `start` task sources (`createReactRouterRunConfig({ envFiles })`, defaulting to
  the app's own `.env` alone — a bare `react-router-serve` inherits no environment
  at all, which is the failure that option exists for).

  **Import boundaries are tables you pass in, not switches you turn on.**
  `createCustomRulesLintConfig` took `enforceUiPublicImportBoundary` /
  `enforceServerClientImportBoundary` booleans that enabled tables naming packages
  of ours; it now takes `publicImportBoundaryPatterns` and
  `serverOnlySyntaxRestrictions`. `./eslint-restrictions` publishes the generic
  tables to compose into them — barrels, state libraries, the test runner, the
  `node:` protocol and the `pg` driver. Compose rather than re-declare: ESLint flat
  config replaces a rule wholesale when a later block sets it again, so a second
  `no-restricted-syntax` block silently drops the first one's restrictions.

  **The peer list is long, and that is the honest cost.** Every ESLint and Vite
  plugin this composes is a peer, so a consumer never resolves a second copy of
  one; the five only `./plugins` reaches are optional peers. One trap:
  `./eslint-custom-rules` resolves its plugins from the consuming project's
  `tsconfigRootDir` rather than from this package, so the project running ESLint
  must declare the React plugin set itself. The declared ranges are the versions
  this package is exercised against.

  Published as compiled ESM (`.mjs` + `.d.mts`) with source maps, one output per
  source module, `"sideEffects": false`. The ESLint configs ship as JavaScript,
  because flat config is JavaScript; their declarations are generated from the
  source's JSDoc.

### Patch Changes

- Updated dependencies [c678c77]
- Updated dependencies [22c5efb]
  - @lcabrera/eslint-plugin@0.2.0
