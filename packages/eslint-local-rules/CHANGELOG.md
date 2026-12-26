# @lcabrera/eslint-plugin

## 0.4.5

### Patch Changes

- 8f3af37: The `@typescript-eslint/utils` dependency raises its floor to `^8.77.0`.

## 0.4.4

### Patch Changes

- e6973de: The `@typescript-eslint/utils` dependency raises its floor to `^8.76.0`.

## 0.4.3

### Patch Changes

- 7bd227a: The `@typescript-eslint/utils` dependency raises its floor to `^8.75.0`.

## 0.4.2

### Patch Changes

- b547ba3: The `@typescript-eslint/utils` dependency moves from `^8.73.0` to `^8.74.0`.

## 0.4.1

### Patch Changes

- 8565832: The `@typescript-eslint/utils` dependency moves from `^8.72.2` to `^8.73.0`.

## 0.4.0

### Minor Changes

- 3117ab4: Add `no-raw-ui-primitives`. It reports the raw intrinsic JSX forms of `table`, `select`, `button`, `input`, `textarea`, `h1`, `h2` and `h3`, so an application renders them through its component library. A component is never reported, whatever it renders. An `<input>` whose `type` is the string literal `"hidden"` is not reported either, because it draws no control. The rule is opt-in like every rule in the plugin: enable it for application code, not for the component library that renders these elements.

### Patch Changes

- 2efb4f3: The `@typescript-eslint/utils` dependency moves from `^8.72.1` to `^8.72.2`. No rule changes behaviour.

## 0.3.5

### Patch Changes

- 7b50e16: `@lcabrera/eslint-plugin` now declares `@typescript-eslint/utils` at `^8.72.1`. In a repository it writes, `@lcabrera/devkit` now pins Node 26.13.0 in `.node-version`, pnpm 12.16.1 in the root manifest's `packageManager`, and Vite+ 1.4.0 with the matching `vite` core alias in the `workspace` blueprint's catalog. The CI workflow `init` writes sets up Vite+ with `voidzero-dev/setup-vp` at the v1.22.0 commit.
- c1faee8: Internal modules no longer export bindings that nothing outside their own file imports. No subpath named in any package's `exports` changes, and every published entry point keeps the same surface.

  - `@lcabrera/devkit`: the internal git runner that throws on failure is now `runGitOrThrow`, so its name says how it differs from `@lcabrera/repo-standards`' `runGit`, which returns `undefined` on failure. The peer-status constants, the profile-flag literal and two closure-artifact predicates are module-private.
  - `@lcabrera/repo-standards`: the finding formatters behind `repo-verify-conflict-markers` and `repo-verify-departed-names` are `formatConflictMarker` and `formatDepartedName`. Several module-level constants and helpers are module-private, and `conformance-triggers.cjs` no longer exports `MINIMUM_DESCRIPTION_WORDS`. That file is not one of the package's `exports` subpaths.
  - `@lcabrera/eslint-plugin`: `ruleDocsUrl` is private to `create-rule.ts`; rule documentation URLs are unchanged.
  - `@lcabrera/ui`: internal Table barrels stop re-exporting a selector, a fold utility and three types that every caller imports from the defining file, and the unused `DesignSystemStyle` type is gone. None of them was reachable from the package's public entry points.

## 0.3.4

### Patch Changes

- 1369e4c: `@lcabrera/server` now declares `zod` at `^4.6.7`, and `@lcabrera/eslint-plugin` declares `@typescript-eslint/utils` at `^8.71.2`. In a repository it writes, `@lcabrera/devkit` now pins Node 26.12.0 in `.node-version` and pnpm 12.14.0 in the root manifest's `packageManager`, and the CI workflow `init` writes sets up Vite+ with `voidzero-dev/setup-vp` at the v1.21.2 commit.

## 0.3.3

### Patch Changes

- 0ae748a: `@lcabrera/server` now declares `pg` at `^8.23.1`, and `@lcabrera/eslint-plugin` declares `@typescript-eslint/utils` at `^8.71.0`. `@lcabrera/devkit` pins pnpm 12.9.1 in the `packageManager` of the repository it writes, and the `full` rung's app declares `pg` at `^8.23.1`.

## 0.3.2

### Patch Changes

- 827c977: `@lcabrera/server` now declares `zod` at `^4.6.5`, and `@lcabrera/eslint-plugin`
  declares `@typescript-eslint/utils` at `^8.70.1`. `@lcabrera/devkit` pins Node
  26.10.0 in the `.node-version` it writes into a new repository, and the CI
  workflow it writes sets up Vite+ with `voidzero-dev/setup-vp` at the v1.21.1
  commit.

## 0.3.1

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

## 0.3.0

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

## 0.2.0

### Minor Changes

- c678c77: New rule `domain-folder-filename` — enforces **where** a shared `*.types.ts` /
  `*.constants.ts` may live and what it must be called, so a codebase's folder
  convention is asserted rather than remembered.

  Three folder shapes exist and only one takes the rule: a **domain** folder,
  whose name _is_ the subject, names the file after the folder
  (`filters/filters.types.ts`); an **artifact** folder, holding one component,
  context or route module, names it after the artifact
  (`TableConfig/TableConfigContext.types.ts`); a **catch-all** folder names a
  _kind_, not a subject, so the file is named after its own subject
  (`types/theme.types.ts`). "Exactly one `*.constants.ts` per domain folder" then
  follows from the naming rather than being counted, because two files in one
  folder cannot both be `<folder>.constants.ts`.

  Telling the shapes apart from the path is the whole difficulty, and the obvious
  discriminator is not enough: PascalCase separates a component folder from a
  domain folder but not a route one — `trigger-scan/` and `group-query-builder/`
  are both kebab-case, and only the first may name a file after its contents. So
  the rule treats a PascalCase folder as an artifact folder and exempts an
  `artifactFolders` subtree (default `routes`) outright. It deliberately does not
  stat the filesystem for a marker file: that is neither hermetic nor cheap in a
  lint rule, and on the codebase this was measured against, path-only
  classification matched the directory-reading version exactly.

  Three options, each replacing its default wholesale rather than extending it:
  `artifactFolders`, `catchAllFolders`, and `pairedSuffixes` (default
  `['constants', 'types']`).

  This ships as a **separate rule** rather than an option on
  `filename-convention`, so upgrading does not change what an existing consumer's
  build reports: a new rule is opt-in, a widened one is not.

- 22c5efb: The repo's custom ESLint rules are now a published package,
  `@lcabrera/eslint-plugin`. It carries the rules that enforce conventions no other
  linter checks: filename case per type suffix, clean internal import paths,
  readonly `*Props` members, one component per component file, `Args`/`Props` type
  suffixes, object parameters past two arguments, and separated type imports.

  Flat-config only, `eslint` v9+ as a peer. The plugin is registered under a key
  you choose, so the rule prefix is yours rather than the package name's:

  ```js
  import localRules from '@lcabrera/eslint-plugin';

  export default [
    {
      files: ['**/*.ts', '**/*.tsx'],
      plugins: { 'local-rules': localRules },
      rules: { 'local-rules/readonly-props': 'error' },
    },
  ];
  ```

  There is deliberately no `recommended` preset. Several of these rules encode a
  house style rather than a correctness property, and a preset would imply the set
  travels together when it does not — `clean-import-paths` strips import
  extensions, which is wrong in any project compiling with tsc under NodeNext,
  where they are required.

  The two rules that previously hardcoded this repository's own conventions now
  take options with those conventions as defaults, so behaviour is unchanged here
  and configurable everywhere else: `clean-import-paths` gained `aliasPrefixes`
  (default `['@/']`), and `filename-convention` gained `deprecatedSuffixes`
  (default `{ errorBoundary: 'error-boundary' }`).
