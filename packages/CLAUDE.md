# Working inside `packages/`

Loads when you touch anything under `packages/`. The always-on framing — packages
are the product, the `@lcabrera/` vs `@repo/` scope split, the never-baseline rule
— is in the root [AGENTS.md](../AGENTS.md) §1. This file is the
**publishing contract** for the public packages. Which those are is not written
here: `vp run suppressions:packages` prints the roster, resolved from the
workspaces that gitignore `eslint-suppressions.json`, and that is the one answer
every check reads. A list in this paragraph would be a second one, and it would
be the copy nothing gates.

A published package's npm name and its workspace directory need not match, and
several already do not: `@lcabrera/eslint-plugin` lives in
`packages/eslint-local-rules`, `@lcabrera/node` in `packages/node-runtime` and
`@lcabrera/vite-config` in `packages/vite-configs`. Read the manifest, not the
path.

## Every one of these is pre-1.0, and that decides the bump

They are **beta**: still `0.x`, and the API of any of them can still change.
That is a statement about the release phase, not about the code's quality — it
says a consumer should expect breaks between releases and pin accordingly.

The rule it produces, when you write a changeset: **while a package is `0.x`, a
breaking change is a `minor`, never a `major`.** Changesets takes `major` on a
`0.x` package straight to `1.0.0`, so declaring one does not merely say "this
breaks" — it promotes the package out of beta and claims its API is stable, and
**an npm version is permanent**, so the claim cannot be walked back. The break
still belongs in the changeset body, spelled out for the consumer who has to act
on it; `1.0.0` is a separate decision, taken deliberately for that package, not
the automatic consequence of having broken something.

`publish-wiring.test.mjs` gates this, and it asks the **planned release** rather
than the changeset text — so no spelling evades it, and it also catches a
promotion nothing declares: a peer dependent dragged to `1.0.0` by the package it
peers on. A failure names the package, both versions, and the changeset that
declared the `major`, or says the promotion arrives through a peer edge when none
did:

```
@lcabrera/ui: 0.3.0 would become 1.0.0 — declared major in aggregate-columns
@lcabrera/devkit: 0.1.0 would become 1.0.0 — declared by no changeset, so it arrives through a peer edge
```

Taking a package to `1.0.0` is therefore a two-part change: make the declaration,
and add the package to `STABLE_PACKAGES` in that test **with the reason**. The
reason is the point — an allowlist entry records why a package left beta, where
an edited assertion would record nothing.

## Publishing invariants

All of them are **published on npm**. `private` is off and each has a configured
trusted publisher, so a merged version bump publishes on its own — there is no
longer a flag standing between a mistake and the registry, and **an npm version
is permanent**: it cannot be replaced, and unpublishing blocks reuse of the
number. (`vp run publish:verify` and `npm view <pkg> version` report the current
state — no version number is written down here, because a written one rots.)

Two things follow, and both cost a broken release to learn: a package's manifest
must declare `repository` or the provenance attestation is rejected (`E422`), and
`changeset publish` shells out to `pnpm publish`, so the release job has to put
pnpm on PATH itself.

What holds, verified by packing each package and reading the tarball rather than
by inspection:

- **Every package whose source is TypeScript builds, except `@lcabrera/ui`.** A
  `.ts` file inside `node_modules` is not loadable at all — Node refuses to strip
  types there (`ERR_UNSUPPORTED_NODE_MODULES_TYPE_STRIPPING`) — and Vite
  externalizes dependencies for SSR by default, so a source-shipping TypeScript
  package fails when a consumer's server _starts_, not when it typechecks. Those
  packages therefore run `vp pack` (tsdown) to `dist` with `.d.mts` and
  sourcemaps — which is also how you tell them apart in a manifest, since a
  `build` script is exactly what `publish:verify` and `attw:verify` key on. `ui`
  cannot: StyleX derives theme identity from the source path, so a consumer's own
  plugin has to compile it.
- **`@lcabrera/devkit` and `@lcabrera/repo-standards` ship `.mjs` source and do
  not build**, and that is not the `ui` exemption in another form. The hazard
  above is specific to type stripping; an `.mjs` file loads from `node_modules`
  as it is, so there is nothing for a build to fix. Having no `build` script puts
  them outside `publish:verify` and `attw:verify` by those gates' own filter —
  `vp run tarball:verify` is what answers for their packed artifact instead, and
  it goes further than either: it runs publint over each tarball at error level
  and runs `devkit init` out of the tarball in a scratch repository. What still reaches them is the API-surface ratchet, and it
  only does because their generated tsconfig sets `allowJs`: ts-morph resolves
  the entry file through that config, and without the flag it loads no `.mjs`,
  snapshots an empty surface, and passes. Untyped JavaScript still yields a real
  surface — export names, arity and inferred shapes — so the ratchet catches a
  removed or reshaped export. **Where the flag protects you and where it does
  not** is worth stating exactly, because the two look identical from a green
  run. Drop `allowJs` from a package whose committed snapshot already holds a
  surface and `api-surface:verify` fails, listing every export as removed —
  checked by deleting the key from `packages/repo-standards/tsconfig.app.json`
  and running the gate. Take the **first** snapshot of a new `.mjs` package
  without the flag and it records nothing, after which an empty surface and a
  correct one are the same file forever. So the thing to check when a package
  joins the roster is that its snapshot is not empty; nothing else will.
- **A package that ships a `bin` declares `engines.node`, and ships that bin as
  JavaScript.** A bin is the one published artifact a consumer's Node executes
  as it is, out of `node_modules/.bin`, so the runtime it needs is a
  precondition an installer can act on rather than a sentence in a README. A
  `.ts` bin is not a slower option, it is a broken one: Node refuses to strip
  types anywhere under `node_modules`
  (`ERR_UNSUPPORTED_NODE_MODULES_TYPE_STRIPPING`), and running the same file
  from the source directory is what makes the opposite look true. The floor is a
  floor and not a band — an upper bound on a published package is a breakage
  scheduled for whenever the next Node major ships. `vp run tarball:verify`
  reads the **packed** manifest and reports a package that declares bins with no
  floor. The decision is
  [ADR-111](../docs/decisions/ADR-111-ship-the-gate-bins-as-javascript-and-name-the-node-they-need.md).
- **Shipping source changes how `@lcabrera/ui` may import itself, and the rule is
  not cosmetic.** A consumer compiles _our_ files, so every self-reference in
  them resolves through our own `exports` map. A wildcard target is a directory
  or an extensionless path, neither of which `exports` resolution will complete —
  so the package-name form (`@lcabrera/ui/components/Button`) resolved for
  nobody, and the published package could not be imported at all. `packages/ui`
  now self-imports through `#ui/*`, declared in its `imports` field and
  unreachable from outside the package, and its `exports` names concrete files
  with no wildcard. **There is deliberately no `@lcabrera/ui/*` tsconfig alias**
  anywhere — its absence is what makes `vp run typecheck` check deep imports
  against the real map instead of short-circuiting it
  ([ADR-060](../docs/decisions/ADR-060-source-shipping-package-module-resolution.md)).
- **`exports` points at `src`; `publishConfig.exports` points at `dist`.** pnpm
  substitutes the latter at pack time, so no workspace in this repo ever has to
  build before it can typecheck, test or run. The cost is that the repo exercises
  the `src` map on every command and the `dist` map on none — a subpath added to
  one and forgotten in the other is invisible until someone installs the package.
  `vp run publish:verify` is what catches that: it packs each package with pnpm,
  reads the tarball back and imports the result from outside this repo, so it
  answers for the artifact rather than for the manifest. CI runs
  `packages:build` first, and with no `dist/` the gate **fails** — there is no
  artifact, so there is nothing it could have verified. `vp run publint:verify`
  runs after the same build and lints every public package's packed tarball
  with publint, so an export target the tarball does not hold fails at any
  condition depth.
- **The `publishConfig` swap is a pnpm extension, and the release path is what
  makes it real.** `npm pack` ignores field overrides entirely and produces a
  tarball whose `exports` still point at `./src/*.ts`, which a consumer cannot
  load. Nothing is broken today because `changeset publish` shells out to
  `pnpm publish` — a property of the release tooling, not of the manifest — so
  `publish:verify` asserts it: the root `pnpm-lock.yaml` (changesets picks its
  publish tool by detecting it), the `pnpm@` `packageManager` pin, and a release
  workflow that still runs `pnpm exec changeset publish` and no `npm publish`.
  Publishing one of these packages by hand with npm ships something no consumer
  can import, permanently
  ([ADR-073](../docs/decisions/ADR-073-publishing-gates-check-the-packed-tarball.md)).
- **A breaking change to the published _type surface_ is a gate, not a review
  call.** `publish:verify` checks subpath parity but never reads the types, so a
  removed export, a changed signature or a reshaped union inside a surviving
  subpath ships silently — the harness only ever compiles _in-repo_ consumers,
  and these packages' consumers are external. `vp run api-surface:verify`
  diffs each package's exported surface against a tracked snapshot under
  `reports/api-surface/` (built `dist` for all but `ui`, which ships `src`) and,
  against the base ref, requires a changeset for a breaking change;
  `vp run attw:verify` confirms the published types actually resolve for a
  consumer. Both run after `packages:build` in `check-safe.yml`. The snapshot
  convention, the `ui`-vs-built split and the boundaries are
  [ADR-046](../docs/decisions/ADR-046-public-api-surface-snapshot.md).
- **Each carries its own `LICENSE`** (MIT). npm only includes a `LICENSE` sitting
  in the package directory, so the root one does not reach a consumer — this is
  deliberate duplication, same reasoning as
  [ADR-039](../docs/decisions/ADR-039-duplicate-over-undeclared-edges.md).
- **`files` is `["src", "!src/**/*.test.*", "!src/**/*.md"]`**, with `"dist"`
  added for every built package, and the source directory named as it actually is
  — the two `.mjs` packages keep theirs under `scripts`, and `@lcabrera/devkit`
  adds `assets`, the files it exists to copy. Without `files` npm ships whatever
  is in the directory: `@lcabrera/server` was shipping its whole test suite plus
  its tsconfigs and `eslint.config.mjs`, and `@lcabrera/ui` its whole internal
  documentation set. The second negation is why the markdown beside the source —
  `INVENTORY.md`, `PATTERNS.md`, every system `ARCHITECTURE.md` — stays in the
  repository: those documents are written for someone who has the repository
  cloned, and in an install they are pages of references to a decisions directory
  the reader has no access to. What a consumer needs is stated in the README.
  Every package carries it, including the ones with no such markdown today: it
  is inert there and it is the only guard that makes a new
  `src/ARCHITECTURE.md` fail to ship rather than merely be likely to trip
  `vp run shipped-docs:verify` on its way out. `@lcabrera/devkit`'s `assets`
  are the deliberate exception — that markdown IS what the package exists to
  copy, so the negation names the source directory and never `assets`.
  `vp run shipped-docs:verify` holds the same line from the other side, over the
  packed tarball. The negated pattern is honoured by pnpm
  pack. `src` stays in the built packages only because they emit sourcemaps — it
  is unreachable through the published `exports` map, so it exists purely to let
  a consumer step into the original TypeScript.
- **Framework singletons are `peerDependencies`, not `dependencies`** — `react`,
  `react-dom`, `react-router`, `@stylexjs/stylex` in `@lcabrera/ui`. As ordinary
  dependencies a consumer would resolve a second copy of React, which breaks
  hooks outright. They are also listed in `devDependencies` so the workspace
  still resolves them for typecheck and tests. `@react-router/node` is an
  **optional** peer: only the `./entry/*` SSR helpers import it, so a
  browser-only consumer should not be forced to install it.
  `@lcabrera/vite-config` is the same shape at a larger scale — every ESLint and
  Vite plugin it composes is a peer, so a consumer never resolves a second copy
  of one. Each is reached by only some of its subpaths, so all of them are
  optional peers and `vite-plus` is the one required peer: a project that lints
  with Oxlint alone installs no ESLint package.
- **A `.mjs` source is still a built entry.** `@lcabrera/vite-config` ships
  ESLint flat configs, which are JavaScript; tsdown builds them like any other
  entry, but emits their `.d.mts` only when the workspace's **generated**
  tsconfig sets `allowJs` — a `dts.compilerOptions` build option is silently
  ignored and the build fails with "tsgo did not generate dts file". Without the
  declarations the subpath resolves untyped and `attw:verify` fails; and because
  they are then inferred, an option defaulting to `[]` publishes as `never[]`
  unless the source carries a JSDoc `@param`.
- **`catalog:` and `workspace:*` need no special handling _on the pnpm publish
  path_** — pnpm substitutes both at pack time, in `peerDependencies` as well as
  `dependencies` (verified by packing and reading the tarball's manifest). Read
  that as narrowly as it is written: the substitution is pnpm's, exactly like
  the `publishConfig` swap above, so a tarball produced by `npm pack` carries
  the literal `catalog:lint` and a
  consumer installing it gets an unresolvable range. That is not hypothetical —
  `@lcabrera/eslint-plugin@0.1.0` is on the registry in that state, with `.ts`
  `exports` and `catalog:` dependencies, which is what an `npm publish` of a
  pnpm workspace produces (#730). Release through changesets, which shells out
  to `pnpm publish`.
- **What each of the two becomes is not the same thing**, and the difference
  decides what a consumer installs. `catalog:` publishes the **range** the
  catalog declares for that entry. **`workspace:*` publishes the exact version**
  the workspace happened to be on — a pin, not a range; `workspace:~` and
  `workspace:^` are the forms that keep one. A literal range is passed through
  untouched, which is why a published range meant to outlive a single release is
  written out by hand: `@lcabrera/devkit`'s peer on `@lcabrera/repo-standards`
  is that case, and
  [ADR-110](../docs/decisions/ADR-110-publish-the-unscoped-initializer-as-a-shim.md)
  is the case for taking the pin instead and letting the release tooling
  republish.
- **`publishConfig.access: "public"`** on each. npm defaults a scoped package to
  restricted and a free org cannot host private packages, so without it the first
  publish fails on permissions without naming the missing field.
- **Never rename a published package, and never move a `*.stylex.ts`.** StyleX
  derives every custom-property name from
  `packageName:pathRelativeToPackageRoot`, computed without reading the file, so
  either one silently renames the variables and breaks a consumer's
  `createTheme`. `packages/ui/src/stylex-module-paths.test.ts` guards the paths;
  nothing guards the package name but this sentence.

## `@lcabrera/server` error contract

**`@lcabrera/server` never lets a raw `pg` error out, and every executor takes an
optional `tx`.** A driver message names tables, columns and indexes and its
`detail` line quotes the offending values, so the executors translate it into
typed errors
([ADR-050](../docs/decisions/ADR-050-server-error-translation-and-result-contract.md))
— error **classes** stay server-only, and what crosses a loader/action boundary
is a plain serializable union, because React Router single fetch drops functions
silently.

`withTransaction` is the seam for a multi-step write
([ADR-051](../docs/decisions/ADR-051-with-transaction-and-tx-executor-option.md)),
with one trap worth knowing before you use it: an executor called _without_ `tx`
inside the block runs on a different connection, **outside** the transaction, and
nothing detects that.

## Runtime split

`api` and `server` split on **runtime**, and the tsconfigs enforce it in both
directions — `@lcabrera/api` gets no `node` types, `@lcabrera/server` gets no DOM
lib. `packages/ui`'s `check:public-api` enforces the invariant that **a
client-safe package may only depend on workspace packages that are themselves
client-safe**. They were one package until the cost showed up: `@lcabrera/ui`
depended on the combined package for two fetch helpers and so pulled the
Postgres driver into every consumer's dependency graph. Full topology, and what
each tsconfig denies:
[ADR-038](../docs/decisions/ADR-038-public-package-topology-by-runtime.md),
which supersedes the combined package that carried both runtimes.

`utils` and `node` split on purity: `@lcabrera/utils` guarantees pure,
side-effect-free helpers, so anything that must touch the process (signal
handlers, exit paths) belongs in `@lcabrera/node` (`packages/node-runtime`).
Publishing did not merge them, and did not fold `@lcabrera/node` into
`@lcabrera/server` either — that would drag `pg` into a consumer that only
wanted a shutdown handler
([ADR-069](../docs/decisions/ADR-069-publish-the-shared-toolchain.md)).

Release mechanics (Changesets, the manual first publish, `private: true`) are in
the **`releasing` skill**.
