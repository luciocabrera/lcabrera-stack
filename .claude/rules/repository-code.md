---
paths:
  [
    '**/*.ts',
    '**/*.tsx',
    '**/*.mts',
    '**/*.cts',
    '**/*.jsx',
    '**/*.test.mjs',
    '**/*.test.cjs',
  ]
---

# Code standards that hold only in this repository

`typescript.md`, `react-components.md`, `testing.md` and `routes-data.md` are placed here by `devkit sync` from `packages/devkit/assets/rules/`, and every consumer receives the same files. Change a standard there, then run `vp run devkit:sync`. What names this repository's packages, commands or records goes in this file.

## Before writing a component

Read `packages/ui/src/PATTERNS.md` and the nearest `INVENTORY.md` (`packages/ui/src/INVENTORY.md`, `apps/showcase/src/INVENTORY.md`, `packages/server/src/INVENTORY.md`). Invoke `table-stores` as well as `store-pattern` when the store is the Table's.

- Flat composition: model it after `packages/ui/src/components/Card/`.
- Stateful composition: model it after `packages/ui/src/components/Table/` and its `ARCHITECTURE.md`. For self-connected delegates, `Table/TableSettingsDrawer/ColumnOrderSection/` is the canonical implementation and `packages/ui/src/PATTERNS.md` → "Thin Shell + Self-Connected Delegates" has the full rules.
- Unused barrel re-exports are removed (ADR-007); fallow reports them as `unused-types`. Fallow's unit-size check covers a long component body.
- `PropsWithChildren` is blocked by `no-restricted-imports`.
- Do not add a rule against inline handlers in JSX: it asks for the hand-optimisation [ADR-004](../../docs/decisions/ADR-004-react-compiler.md) rejects (#993).
- Persist a value to a cookie through `usePersistCookieAction`, which submits to `/_action/persist-cookie` ([ADR-010](../../docs/decisions/ADR-010-cookie-persistence-server-action.md)). It replaced three divergent implementations; do not add another.

## Styling

Inside `packages/ui`, import tokens as `#ui/design-system/tokens/…`. The StyleX example in `react-components.md` shows the consumer's spelling, `@lcabrera/ui/design-system/tokens/…`, which `apps/showcase` uses too.

## File names

- `packages/server`, `packages/api` and `packages/utils` are built from domain folders throughout, so a new file there takes the folder's name without exception. `packages/ui/src/PATTERNS.md` owns the spelling inside an artifact folder.
- The `lint:eslint` pass runs `local-rules/domain-folder-filename` and `local-rules/filename-convention` in every workspace, so a misnamed file fails the build.
- A route tree is exempt from the first of those and covered by `vp run route-names:verify`: a route folder's shared module is named after an artifact the folder holds. The lists live in `packages/repo-standards/scripts/route-artifacts.mjs`, and its test asserts they match the rule's defaults.
- `@lcabrera/utils` names its `.util` files in kebab-case, through the `suffixCase` option in its eslint config. Everywhere else they are camelCase.
- The case of `*.service`, `*.api` and `*.schema` files is not enforced; each needs a convention decision first.
- `packages/ui/src/entry/` is the example of one util per file.

## Array operations

[ADR-054](../../docs/decisions/ADR-054-array-operation-hierarchy.md) says what the table in `typescript.md` does and does not license. `node scripts/bench-array-operations.mjs` prints the current numbers on your machine. Do not quote a figure from either into new prose.

## Imports

Import order is enforced and fixed by the eslint pass (`sort-imports` and `sort-modules` from `eslint-plugin-perfectionist`), not by Oxlint, so `vp lint . --fix` alone does not touch it. Run `vp run lint` in the workspace, or `vp run lint:all` from the root.

No published package is generated with an `@/` alias (`packages/ts-configs/tsconfig.entries.ts`), so tsc rejects such an import. Do not add the alias back; rewrite the import. What to write instead depends on whether the package ships source:

| Package                            | Self-import form                                        | Why                                                                                                       |
| ---------------------------------- | ------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `@lcabrera/api`, `server`, `utils` | the package's own name — `@lcabrera/server/db/db.types` | They ship `dist`; tsdown resolves internals at build time, so the specifier never reaches a consumer      |
| `@lcabrera/ui`                     | **`#ui/…`** — `#ui/components/Button`                   | It ships **source**, so a consumer compiles our files and every self-reference hits our own `exports` map |

[ADR-060](../../docs/decisions/ADR-060-source-shipping-package-module-resolution.md) has the probe behind the second row. Two rules follow from it:

- **Never add a wildcard to `packages/ui`'s `exports`.** Every entry names a concrete file. A wildcard resolves in this repo and fails on npm.
- **Never restore an `@lcabrera/ui/*` tsconfig alias.** Its absence is what makes `vp run typecheck` check deep imports against the real export map.

## Tests

- Run them from the workspace under test with `vp run test`; one file is `vp run test -- --reporter=verbose <path/to/file.test.tsx>`. The `vite-plus/test` import is [ADR-045](../../docs/decisions/ADR-045-vite-plus-test-imports.md).
- `vp lint` checks assertions in `*.test.ts`, `*.test.tsx`, `*.test.mjs` and `*.test.cjs` with Oxlint's `vitest` plugin ([ADR-042](../../docs/decisions/ADR-042-oxlint-config-at-the-root.md)). The plugin does not follow `require`, so write a new test file as an ES module that `import`s its test functions; a `.test.cjs` file is checked only where it calls the global `it`/`test`.
- Playwright specs live in `apps/showcase/e2e/`, import from `@playwright/test` and run with `vp run --filter showcase test:e2e`. Load and reload a grid through `openGrid` and `reloadGrid` in `e2e/grid.ts`, never a bare `page.goto` or `page.reload`: React reveals a streamed Suspense boundary after the `load` event, so until then a strict `table` locator resolves both the skeleton and the parked table ([#1436](https://github.com/luciocabrera/lcabrera-stack/issues/1436)).
- For a temp directory, use a helper that records what it made and drains it: `createFixtureRoots` in `packages/repo-standards/scripts/repo-fixtures.mjs` (root `scripts/` tests import it too), `scratchDirectories` in `packages/devkit/scripts/create-fixtures.mjs`, and `inScratchDirectory` in `evals/agent-sessions.mjs` for an eval runner's session. Restore a directory made `chmod 000` in a `finally` before the drain, or `rmSync` cannot list it.
- Store tests use `createMockStore` from `packages/ui/src/utils/tests/createMockStore.util.ts`.
- Script tests (`*.test.mjs` / `*.test.cjs` under `scripts/`) sit next to the script or under `scripts/lib/` and run with `vp run test:scripts`. [`scripts.md`](./scripts.md) covers the scripts themselves.
