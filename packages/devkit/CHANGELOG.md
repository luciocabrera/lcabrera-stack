# @lcabrera/devkit

## 0.18.3

### Patch Changes

- A repository this release creates declares each of these from the version released with it, so it cannot resolve an older one:

  - `@lcabrera/ui` `>=0.55.0 <1.0.0` (was `>=0.54.0 <1.0.0`) in the application manifest

  Until this release is a day old, these versions are younger than pnpm's minimum release age and no older version satisfies the floor, so an install takes them anyway and appends each to `minimumReleaseAgeExclude` in `pnpm-workspace.yaml`, which `devkit create` commits with the lockfile. Leave the delay on for that install: lifting it also lets young third-party versions into the lockfile, and a frozen install at the default age refuses that lockfile for a day.

## 0.18.2

### Patch Changes

- df4aa89: The `lcabrera-packages` skill says which tables ignore accents in a text filter.
- b7872cc: The `lcabrera-packages` skill names `viewSwitchKey`, with which a reader picks how a `Table` shows its rows.

- A repository this release creates declares each of these from the version released with it, so it cannot resolve an older one:

  - `@lcabrera/api` `>=0.7.4 <1.0.0` (was `>=0.7.3 <1.0.0`) in the application manifest
  - `@lcabrera/server` `>=0.32.0 <1.0.0` (was `>=0.31.0 <1.0.0`) in the application manifest
  - `@lcabrera/ui` `>=0.54.0 <1.0.0` (was `>=0.53.0 <1.0.0`) in the application manifest
  - `@lcabrera/utils` `>=0.10.0 <1.0.0` (was `>=0.9.0 <1.0.0`) in the application manifest

  Until this release is a day old, these versions are younger than pnpm's minimum release age and no older version satisfies the floor, so an install takes them anyway and appends each to `minimumReleaseAgeExclude` in `pnpm-workspace.yaml`, which `devkit create` commits with the lockfile. Leave the delay on for that install: lifting it also lets young third-party versions into the lockfile, and a frozen install at the default age refuses that lockfile for a day.

## 0.18.1

### Patch Changes

- eee4508: The `lcabrera-packages` skill names `cardFields`, the option of `@lcabrera/ui` that gives a list's cards fields, an order and content of their own.
- 824d5ec: The `lcabrera-packages` skill says where rows with no value stand in a sort, and how to change it with `emptyValues`.
- 2a44604: The `lcabrera-packages` skill tells how to sort a column by something other than its stored value: `sortValue` on a column of a table that has all its rows, `sortOrders` for a list the server pages.

- A repository this release creates declares each of these from the version released with it, so it cannot resolve an older one:

  - `@lcabrera/api` `>=0.7.3 <1.0.0` (was `>=0.7.2 <1.0.0`) in the application manifest
  - `@lcabrera/server` `>=0.31.0 <1.0.0` (was `>=0.30.0 <1.0.0`) in the application manifest
  - `@lcabrera/ui` `>=0.53.0 <1.0.0` (was `>=0.52.0 <1.0.0`) in the application manifest
  - `@lcabrera/utils` `>=0.9.0 <1.0.0` (was `>=0.8.1 <1.0.0`) in the application manifest

  Until this release is a day old, these versions are younger than pnpm's minimum release age and no older version satisfies the floor, so an install takes them anyway and appends each to `minimumReleaseAgeExclude` in `pnpm-workspace.yaml`, which `devkit create` commits with the lockfile. Leave the delay on for that install: lifting it also lets young third-party versions into the lockfile, and a frozen install at the default age refuses that lockfile for a day.

## 0.18.0

### Minor Changes

- d18af26: The `react-components` rule has a "Lists and Tables" section: a checklist to go through before a list is called done, covering cards, row actions, long values, sorting, filters, empty values and alignment. The `lcabrera-packages` skill names the `@lcabrera/ui` options that meet each point.

### Patch Changes

- e5bc145: The `lcabrera-packages` skill says that a reader sorts a `Table` from a header's label or from the column menu.
- 8e12935: The `lcabrera-packages` skill says how a list on a route gets its row actions, which features a static table needs before a reader can filter it, and that an empty value of a `boolean` column shows as an unticked box.
- 85dd682: The `lcabrera-packages` skill says that `TableRouteView` takes the options for cards. A list that loads page by page can use them too.
- d919ca2: The `lcabrera-packages` skill's standard for lists now names `quickFilters`, the table's own search box, for searching a list.
- 8459787: The `lcabrera-packages` skill tells how to declare the actions of a table row with `rowActions`.

- A repository this release creates declares each of these from the version released with it, so it cannot resolve an older one:

  - `@lcabrera/server` `>=0.30.0 <1.0.0` (was `>=0.29.0 <1.0.0`) in the application manifest
  - `@lcabrera/ui` `>=0.52.0 <1.0.0` (was `>=0.51.0 <1.0.0`) in the application manifest

  Until this release is a day old, these versions are younger than pnpm's minimum release age and no older version satisfies the floor, so an install takes them anyway and appends each to `minimumReleaseAgeExclude` in `pnpm-workspace.yaml`, which `devkit create` commits with the lockfile. Leave the delay on for that install: lifting it also lets young third-party versions into the lockfile, and a frozen install at the default age refuses that lockfile for a day.

## 0.17.16

### Patch Changes

- A repository this release creates declares each of these from the version released with it, so it cannot resolve an older one:

  - `@lcabrera/server` `>=0.29.0 <1.0.0` (was `>=0.28.1 <1.0.0`) in the application manifest
  - `@lcabrera/ui` `>=0.51.0 <1.0.0` (was `>=0.50.0 <1.0.0`) in the application manifest

  Until this release is a day old, these versions are younger than pnpm's minimum release age and no older version satisfies the floor, so an install takes them anyway and appends each to `minimumReleaseAgeExclude` in `pnpm-workspace.yaml`, which `devkit create` commits with the lockfile. Leave the delay on for that install: lifting it also lets young third-party versions into the lockfile, and a frozen install at the default age refuses that lockfile for a day.

## 0.17.15

### Patch Changes

- A repository this release creates declares each of these from the version released with it, so it cannot resolve an older one:

  - `@lcabrera/server` `>=0.28.1 <1.0.0` (was `>=0.28.0 <1.0.0`) in the application manifest
  - `@lcabrera/ui` `>=0.50.0 <1.0.0` (was `>=0.49.0 <1.0.0`) in the application manifest

  Until this release is a day old, these versions are younger than pnpm's minimum release age and no older version satisfies the floor, so an install takes them anyway and appends each to `minimumReleaseAgeExclude` in `pnpm-workspace.yaml`, which `devkit create` commits with the lockfile. Leave the delay on for that install: lifting it also lets young third-party versions into the lockfile, and a frozen install at the default age refuses that lockfile for a day.

## 0.17.14

### Patch Changes

- A repository this release creates declares each of these from the version released with it, so it cannot resolve an older one:

  - `@lcabrera/server` `>=0.28.0 <1.0.0` (was `>=0.27.0 <1.0.0`) in the application manifest
  - `@lcabrera/ui` `>=0.49.0 <1.0.0` (was `>=0.48.0 <1.0.0`) in the application manifest

  Until this release is a day old, these versions are younger than pnpm's minimum release age and no older version satisfies the floor, so an install takes them anyway and appends each to `minimumReleaseAgeExclude` in `pnpm-workspace.yaml`, which `devkit create` commits with the lockfile. Leave the delay on for that install: lifting it also lets young third-party versions into the lockfile, and a frozen install at the default age refuses that lockfile for a day.

## 0.17.13

### Patch Changes

- 02539fa: The React component rule now says that a component must be correct without the React Compiler. The compiler skips `node_modules`, so an installed package that ships source runs uncompiled unless the application opts in.

- A repository this release creates declares each of these from the version released with it, so it cannot resolve an older one:

  - `@lcabrera/ui` `>=0.48.0 <1.0.0` (was `>=0.47.0 <1.0.0`) in the application manifest

  Until this release is a day old, these versions are younger than pnpm's minimum release age and no older version satisfies the floor, so an install takes them anyway and appends each to `minimumReleaseAgeExclude` in `pnpm-workspace.yaml`, which `devkit create` commits with the lockfile. Leave the delay on for that install: lifting it also lets young third-party versions into the lockfile, and a frozen install at the default age refuses that lockfile for a day.

## 0.17.12

### Patch Changes

- A repository this release creates declares each of these from the version released with it, so it cannot resolve an older one:

  - `@lcabrera/ui` `>=0.47.0 <1.0.0` (was `>=0.46.1 <1.0.0`) in the application manifest

  Until this release is a day old, these versions are younger than pnpm's minimum release age and no older version satisfies the floor, so an install takes them anyway and appends each to `minimumReleaseAgeExclude` in `pnpm-workspace.yaml`, which `devkit create` commits with the lockfile. Leave the delay on for that install: lifting it also lets young third-party versions into the lockfile, and a frozen install at the default age refuses that lockfile for a day.

## 0.17.11

### Patch Changes

- A repository this release creates declares each of these from the version released with it, so it cannot resolve an older one:

  - `@lcabrera/vite-config` `>=0.23.0 <1.0.0` (was `>=0.22.0 <1.0.0`) in the workspace catalog
  - `@lcabrera/ui` `>=0.46.1 <1.0.0` (was `>=0.46.0 <1.0.0`) in the application manifest

  Until this release is a day old, these versions are younger than pnpm's minimum release age and no older version satisfies the floor, so an install takes them anyway and appends each to `minimumReleaseAgeExclude` in `pnpm-workspace.yaml`, which `devkit create` commits with the lockfile. Leave the delay on for that install: lifting it also lets young third-party versions into the lockfile, and a frozen install at the default age refuses that lockfile for a day.

## 0.17.10

### Patch Changes

- A repository this release creates declares each of these from the version released with it, so it cannot resolve an older one:

  - `@lcabrera/server` `>=0.27.0 <1.0.0` (was `>=0.26.0 <1.0.0`) in the application manifest
  - `@lcabrera/ui` `>=0.46.0 <1.0.0` (was `>=0.45.0 <1.0.0`) in the application manifest

  Until this release is a day old, these versions are younger than pnpm's minimum release age and no older version satisfies the floor, so an install takes them anyway and appends each to `minimumReleaseAgeExclude` in `pnpm-workspace.yaml`, which `devkit create` commits with the lockfile. Leave the delay on for that install: lifting it also lets young third-party versions into the lockfile, and a frozen install at the default age refuses that lockfile for a day.

## 0.17.9

### Patch Changes

- A repository this release creates declares each of these from the version released with it, so it cannot resolve an older one:

  - `@lcabrera/ui` `>=0.45.0 <1.0.0` (was `>=0.44.0 <1.0.0`) in the application manifest

  Until this release is a day old, these versions are younger than pnpm's minimum release age and no older version satisfies the floor, so an install takes them anyway and appends each to `minimumReleaseAgeExclude` in `pnpm-workspace.yaml`, which `devkit create` commits with the lockfile. Leave the delay on for that install: lifting it also lets young third-party versions into the lockfile, and a frozen install at the default age refuses that lockfile for a day.

## 0.17.8

### Patch Changes

- A repository this release creates declares each of these from the version released with it, so it cannot resolve an older one:

  - `@lcabrera/api` `>=0.7.2 <1.0.0` (was `>=0.7.1 <1.0.0`) in the application manifest
  - `@lcabrera/server` `>=0.26.0 <1.0.0` (was `>=0.25.0 <1.0.0`) in the application manifest
  - `@lcabrera/ui` `>=0.44.0 <1.0.0` (was `>=0.43.0 <1.0.0`) in the application manifest
  - `@lcabrera/utils` `>=0.8.1 <1.0.0` (was `>=0.8.0 <1.0.0`) in the application manifest

  Until this release is a day old, these versions are younger than pnpm's minimum release age and no older version satisfies the floor, so an install takes them anyway and appends each to `minimumReleaseAgeExclude` in `pnpm-workspace.yaml`, which `devkit create` commits with the lockfile. Leave the delay on for that install: lifting it also lets young third-party versions into the lockfile, and a frozen install at the default age refuses that lockfile for a day.

## 0.17.7

### Patch Changes

- A repository this release creates declares each of these from the version released with it, so it cannot resolve an older one:

  - `@lcabrera/api` `>=0.7.1 <1.0.0` (was `>=0.7.0 <1.0.0`) in the application manifest
  - `@lcabrera/server` `>=0.25.0 <1.0.0` (was `>=0.24.0 <1.0.0`) in the application manifest
  - `@lcabrera/ui` `>=0.43.0 <1.0.0` (was `>=0.42.0 <1.0.0`) in the application manifest
  - `@lcabrera/utils` `>=0.8.0 <1.0.0` (was `>=0.7.0 <1.0.0`) in the application manifest

  Until this release is a day old, these versions are younger than pnpm's minimum release age and no older version satisfies the floor, so an install takes them anyway and appends each to `minimumReleaseAgeExclude` in `pnpm-workspace.yaml`, which `devkit create` commits with the lockfile. Leave the delay on for that install: lifting it also lets young third-party versions into the lockfile, and a frozen install at the default age refuses that lockfile for a day.

## 0.17.6

### Patch Changes

- A repository this release creates declares each of these from the version released with it, so it cannot resolve an older one:

  - `@lcabrera/ui` `>=0.42.0 <1.0.0` (was `>=0.41.0 <1.0.0`) in the application manifest

  Until this release is a day old, these versions are younger than pnpm's minimum release age and no older version satisfies the floor, so an install takes them anyway and appends each to `minimumReleaseAgeExclude` in `pnpm-workspace.yaml`, which `devkit create` commits with the lockfile. Leave the delay on for that install: lifting it also lets young third-party versions into the lockfile, and a frozen install at the default age refuses that lockfile for a day.

## 0.17.5

### Patch Changes

- ba05c87: The `worktree-housekeeping` skill no longer loads for a question about one git command, such as how to create a worktree or delete a remote branch. Its description now says what it is for, the bulk cleanup after finished agent runs, in fewer git terms. What the skill does is unchanged.

- A repository this release creates declares each of these from the version released with it, so it cannot resolve an older one:

  - `@lcabrera/server` `>=0.24.0 <1.0.0` (was `>=0.23.0 <1.0.0`) in the application manifest
  - `@lcabrera/ui` `>=0.41.0 <1.0.0` (was `>=0.40.0 <1.0.0`) in the application manifest

  Until this release is a day old, these versions are younger than pnpm's minimum release age and no older version satisfies the floor, so an install takes them anyway and appends each to `minimumReleaseAgeExclude` in `pnpm-workspace.yaml`, which `devkit create` commits with the lockfile. Leave the delay on for that install: lifting it also lets young third-party versions into the lockfile, and a frozen install at the default age refuses that lockfile for a day.

## 0.17.4

### Patch Changes

- 95e8945: The "Client Action" example in the `react-router-framework-mode` skill reads the form data from `request.clone()`. The previous example read `request.formData()` and then called `serverAction()`, which reads the same body again, so a form built from it failed in the browser with "body stream already read" and posted nothing.

  If you copied that example, change your own code: in every `clientAction` that reads the body and then calls `serverAction()`, replace `request.formData()` with `request.clone().formData()`. The same applies to `request.json()` and `request.text()`. `devkit sync` updates the skill, not the code you wrote from it.

- A repository this release creates declares each of these from the version released with it, so it cannot resolve an older one:

  - `@lcabrera/ui` `>=0.40.0 <1.0.0` (was `>=0.39.0 <1.0.0`) in the application manifest

  Until this release is a day old, these versions are younger than pnpm's minimum release age and no older version satisfies the floor, so an install takes them anyway and appends each to `minimumReleaseAgeExclude` in `pnpm-workspace.yaml`, which `devkit create` commits with the lockfile. Leave the delay on for that install: lifting it also lets young third-party versions into the lockfile, and a frozen install at the default age refuses that lockfile for a day.

## 0.17.3

### Patch Changes

- A repository this release creates declares each of these from the version released with it, so it cannot resolve an older one:

  - `@lcabrera/server` `>=0.23.0 <1.0.0` (was `>=0.22.0 <1.0.0`) in the application manifest
  - `@lcabrera/ui` `>=0.39.0 <1.0.0` (was `>=0.38.0 <1.0.0`) in the application manifest

  Until this release is a day old, these versions are younger than pnpm's minimum release age and no older version satisfies the floor, so an install takes them anyway and appends each to `minimumReleaseAgeExclude` in `pnpm-workspace.yaml`, which `devkit create` commits with the lockfile. Leave the delay on for that install: lifting it also lets young third-party versions into the lockfile, and a frozen install at the default age refuses that lockfile for a day.

## 0.17.2

### Patch Changes

- A repository this release creates declares each of these from the version released with it, so it cannot resolve an older one:

  - `@lcabrera/ui` `>=0.38.0 <1.0.0` (was `>=0.37.0 <1.0.0`) in the application manifest

  Until this release is a day old, these versions are younger than pnpm's minimum release age and no older version satisfies the floor, so an install takes them anyway and appends each to `minimumReleaseAgeExclude` in `pnpm-workspace.yaml`, which `devkit create` commits with the lockfile. Leave the delay on for that install: lifting it also lets young third-party versions into the lockfile, and a frozen install at the default age refuses that lockfile for a day.

## 0.17.1

### Patch Changes

- A repository this release creates declares each of these from the version released with it, so it cannot resolve an older one:

  - `@lcabrera/server` `>=0.22.0 <1.0.0` (was `>=0.21.0 <1.0.0`) in the application manifest
  - `@lcabrera/ui` `>=0.37.0 <1.0.0` (was `>=0.36.0 <1.0.0`) in the application manifest

  Until this release is a day old, these versions are younger than pnpm's minimum release age and no older version satisfies the floor, so an install takes them anyway and appends each to `minimumReleaseAgeExclude` in `pnpm-workspace.yaml`, which `devkit create` commits with the lockfile. Leave the delay on for that install: lifting it also lets young third-party versions into the lockfile, and a frozen install at the default age refuses that lockfile for a day.

## 0.17.0

### Minor Changes

- 1bb33ae: `devkit closure` counts a file as present only when git tracks it, so an ignored file on one machine no longer fails the check. A shipped file that named a local environment file failed wherever that file existed and passed in a clean checkout of the same commit. A script you have not yet added to git now reads as missing; `git add` is enough to fix that. Outside a repository, or in one that tracks nothing yet, the check still goes by the disk. If git cannot read the repository, the check fails and prints git's message.
- d2d6056: `devkit sync` places an `AGENTS.md` at the repository root, at every profile, and a `CLAUDE.md` that imports it. It says which path rule covers which file and when to open which skill, so an agent that does not load `.claude/rules/` by itself is told to read them. Write your project's own instructions in `PROJECT.md`: the placed file sends every agent there, says it wins, and `sync` never writes it. A file of yours that is already at either path stays as it is, and the other one is still placed. `sync` and `doctor` print yours as `owned`, and `doctor --check` does not count it as drift. If you keep your own `CLAUDE.md`, add the line `@AGENTS.md` to it; if you keep your own `AGENTS.md`, add a line that points at `.claude/rules/`. `paths.instructions` moves both files.
- d827479: `devkit sync` places three more path rules in `.claude/rules/`: `typescript.md`, `react-components.md` and `testing.md`, at every profile. Until now `routes-data.md` was the only one, so an agent in a consumer repository had no written TypeScript or component standard to follow. A repository that already has a file at one of those paths keeps it: `sync` reports it as a conflict and `devkit doctor --check` fails until you either delete your file and sync again, or keep it with `devkit doctor --accept <path> --reason "<why>"`.

### Patch Changes

- 15d9201: The orders route test placed at the `monorepo` and `full` profiles no longer fails on a busy machine. It gave the first render one second to finish, which a loaded runner can exceed. It now waits for the render itself, and only a render that hangs for 30 seconds times out. A new `monorepo` tree also passes its own `vp check` again: a test there declared a default its type rules out.

- A repository this release creates declares each of these from the version released with it, so it cannot resolve an older one:

  - `@lcabrera/server` `>=0.21.0 <1.0.0` (was `>=0.20.0 <1.0.0`) in the application manifest
  - `@lcabrera/ui` `>=0.36.0 <1.0.0` (was `>=0.35.0 <1.0.0`) in the application manifest
  - `@lcabrera/repo-standards` `>=0.14.0 <1.0.0` (was `>=0.13.3 <1.0.0`) in the toolchain ranges `devkit create` writes

  Until this release is a day old, these versions are younger than pnpm's minimum release age and no older version satisfies the floor, so an install takes them anyway and appends each to `minimumReleaseAgeExclude` in `pnpm-workspace.yaml`, which `devkit create` commits with the lockfile. Leave the delay on for that install: lifting it also lets young third-party versions into the lockfile, and a frozen install at the default age refuses that lockfile for a day.

## 0.16.0

### Minor Changes

- 9fb6a42: New `store-pattern` skill, placed with the other skills at every rung. It tells an agent working in an application how shared UI state is built on `@lcabrera/ui`: a store from `useStore` that lives outside React, owned by a provider whose context carries the store rather than the state; components that read one slice through a selector hook built on `useStoreSelector` and write through an action hook that takes one snapshot per run; one folder per domain with its types, constants, context, provider, selectors and actions; `ProvideStoreContext` for a provider whose state type is a type parameter; when to split a store by rate of change; a review checklist; and what the pattern is not for, such as one component's own state, a loader's data or a form's fields. It loads on its own for a file under a `contexts` folder.

  The `react-19` skill's rule against a plain `createContext` for shared state now names the `store-pattern` skill as the place that says how.

### Patch Changes

- 2a1fd77: The `workspace` blueprint no longer writes the `minimatch@10` override. ESLint, typescript-eslint and ts-morph now ask for the patched major themselves, so a new repository gets it without the override.
- ec4d83f: The `react-router-framework-mode` skill says when a link takes `viewTransition`, how `useViewTransitionState` names only the item being opened, and that an application on `@lcabrera/ui` uses `pageTransitionStyles` instead of its own CSS. The `store-pattern` skill now says that `useStoreSelector` uses the server snapshot on the server and while hydrating, and that the inline context value in its examples stays the same object because of React Compiler.
- 1097444: The `lcabrera-packages` skill names the `@lcabrera/ui` README sections that cover a whole page, the reading page and the list item that grows into its page, and points at the `store-pattern` skill for shared interface state.
- 8f3af37: The `workspace` blueprint pins Vite+ 1.12.0 with its `vite` alias on `@voidzero-dev/vite-plus-core@8.4.5000`, the core that Vite+ release depends on. `vitest` stays on 5.1.2, the Vitest it bundles. The CI workflow a created repository gets pins `voidzero-dev/setup-vp` to the v1.23.2 commit.

- A repository this release creates declares each of these from the version released with it, so it cannot resolve an older one:

  - `@lcabrera/vite-config` `>=0.22.0 <1.0.0` (was `>=0.21.0 <1.0.0`) in the workspace catalog
  - `@lcabrera/server` `>=0.20.0 <1.0.0` (was `>=0.19.0 <1.0.0`) in the application manifest
  - `@lcabrera/ui` `>=0.35.0 <1.0.0` (was `>=0.34.0 <1.0.0`) in the application manifest
  - `@lcabrera/repo-standards` `>=0.13.3 <1.0.0` (was `>=0.13.2 <1.0.0`) in the toolchain ranges `devkit create` writes

  Until this release is a day old, these versions are younger than pnpm's minimum release age and no older version satisfies the floor, so an install takes them anyway and appends each to `minimumReleaseAgeExclude` in `pnpm-workspace.yaml`, which `devkit create` commits with the lockfile. Leave the delay on for that install: lifting it also lets young third-party versions into the lockfile, and a frozen install at the default age refuses that lockfile for a day.

## 0.15.9

### Patch Changes

- A repository this release creates declares each of these from the version released with it, so it cannot resolve an older one:

  - `@lcabrera/api` `>=0.7.0 <1.0.0` (was `>=0.6.5 <1.0.0`) in the application manifest
  - `@lcabrera/server` `>=0.19.0 <1.0.0` (was `>=0.18.1 <1.0.0`) in the application manifest
  - `@lcabrera/ui` `>=0.34.0 <1.0.0` (was `>=0.33.0 <1.0.0`) in the application manifest

  Until this release is a day old, these versions are younger than pnpm's minimum release age and no older version satisfies the floor, so an install takes them anyway and appends each to `minimumReleaseAgeExclude` in `pnpm-workspace.yaml`, which `devkit create` commits with the lockfile. Leave the delay on for that install: lifting it also lets young third-party versions into the lockfile, and a frozen install at the default age refuses that lockfile for a day.

## 0.15.8

### Patch Changes

- A repository this release creates declares each of these from the version released with it, so it cannot resolve an older one:

  - `@lcabrera/api` `>=0.6.5 <1.0.0` (was `>=0.6.4 <1.0.0`) in the application manifest
  - `@lcabrera/server` `>=0.18.1 <1.0.0` (was `>=0.18.0 <1.0.0`) in the application manifest
  - `@lcabrera/ui` `>=0.33.0 <1.0.0` (was `>=0.32.0 <1.0.0`) in the application manifest
  - `@lcabrera/utils` `>=0.7.0 <1.0.0` (was `>=0.6.0 <1.0.0`) in the application manifest

  Until this release is a day old, these versions are younger than pnpm's minimum release age and no older version satisfies the floor, so an install takes them anyway and appends each to `minimumReleaseAgeExclude` in `pnpm-workspace.yaml`, which `devkit create` commits with the lockfile. Leave the delay on for that install: lifting it also lets young third-party versions into the lockfile, and a frozen install at the default age refuses that lockfile for a day.

## 0.15.7

### Patch Changes

- A repository this release creates declares each of these from the version released with it, so it cannot resolve an older one:

  - `@lcabrera/ui` `>=0.32.0 <1.0.0` (was `>=0.31.0 <1.0.0`) in the application manifest

  Until this release is a day old, these versions are younger than pnpm's minimum release age and no older version satisfies the floor, so an install takes them anyway and appends each to `minimumReleaseAgeExclude` in `pnpm-workspace.yaml`, which `devkit create` commits with the lockfile. Leave the delay on for that install: lifting it also lets young third-party versions into the lockfile, and a frozen install at the default age refuses that lockfile for a day.

## 0.15.6

### Patch Changes

- A repository this release creates declares each of these from the version released with it, so it cannot resolve an older one:

  - `@lcabrera/server` `>=0.18.0 <1.0.0` (was `>=0.17.0 <1.0.0`) in the application manifest
  - `@lcabrera/ui` `>=0.31.0 <1.0.0` (was `>=0.30.0 <1.0.0`) in the application manifest

  Until this release is a day old, these versions are younger than pnpm's minimum release age and no older version satisfies the floor, so an install takes them anyway and appends each to `minimumReleaseAgeExclude` in `pnpm-workspace.yaml`, which `devkit create` commits with the lockfile. Leave the delay on for that install: lifting it also lets young third-party versions into the lockfile, and a frozen install at the default age refuses that lockfile for a day.

## 0.15.5

### Patch Changes

- A repository this release creates declares each of these from the version released with it, so it cannot resolve an older one:

  - `@lcabrera/ui` `>=0.30.0 <1.0.0` (was `>=0.29.0 <1.0.0`) in the application manifest

  Until this release is a day old, these versions are younger than pnpm's minimum release age and no older version satisfies the floor, so an install takes them anyway and appends each to `minimumReleaseAgeExclude` in `pnpm-workspace.yaml`, which `devkit create` commits with the lockfile. Leave the delay on for that install: lifting it also lets young third-party versions into the lockfile, and a frozen install at the default age refuses that lockfile for a day.

## 0.15.4

### Patch Changes

- 15466cc: `doctor --check` no longer reports `pnpm-workspace.yaml` as modified when the only change is the exact-version entries pnpm appends to `minimumReleaseAgeExclude`, so a tree `create` makes on the day of a release passes `devkit:check`. An entry is read as yours when it names a package and one or more exact versions, `name@1.2.3` or the `name@1.2.3 || 1.2.4` form pnpm rewrites it to, for any package name. `sync` and `init --upgrade` write those entries back after the kit's own patterns. A name pattern you add, and a shipped pattern you change or remove, is still reported as an edit.

  An acknowledgement recorded for `pnpm-workspace.yaml` while the file held such entries no longer matches. If they were the only edit the file is now `current`; otherwise accept it again with `devkit doctor --accept pnpm-workspace.yaml --reason "<why>"`.

- A repository this release creates declares each of these from the version released with it, so it cannot resolve an older one:

  - `@lcabrera/ui` `>=0.29.0 <1.0.0` (was `>=0.28.0 <1.0.0`) in the application manifest

  Until this release is a day old, these versions are younger than pnpm's minimum release age and no older version satisfies the floor, so an install takes them anyway and appends each to `minimumReleaseAgeExclude` in `pnpm-workspace.yaml`, which `devkit create` commits with the lockfile. Leave the delay on for that install: lifting it also lets young third-party versions into the lockfile, and a frozen install at the default age refuses that lockfile for a day.

## 0.15.3

### Patch Changes

- 3acc4d1: The created tree's test for its persist-cookie route now submits the `language` cookie, one the action writes. It used to submit a cookie name the action did not build, which the action now refuses with a `400`, so the test failed in every tree created against the current `@lcabrera/ui`.

- A repository this release creates declares each of these from the version released with it, so it cannot resolve an older one:

  - `@lcabrera/server` `>=0.17.0 <1.0.0` (was `>=0.16.0 <1.0.0`) in the application manifest
  - `@lcabrera/ui` `>=0.28.0 <1.0.0` (was `>=0.27.0 <1.0.0`) in the application manifest

  Until this release is a day old, these versions are younger than pnpm's minimum release age and no older version satisfies the floor, so an install takes them anyway and appends each to `minimumReleaseAgeExclude` in `pnpm-workspace.yaml`, which `devkit create` commits with the lockfile. Leave the delay on for that install: lifting it also lets young third-party versions into the lockfile, and a frozen install at the default age refuses that lockfile for a day.

## 0.15.2

### Patch Changes

- A repository this release creates declares each of these from the version released with it, so it cannot resolve an older one:

  - `@lcabrera/server` `>=0.16.0 <1.0.0` (was `>=0.15.0 <1.0.0`) in the application manifest
  - `@lcabrera/ui` `>=0.27.0 <1.0.0` (was `>=0.26.0 <1.0.0`) in the application manifest

  Until this release is a day old, these versions are younger than pnpm's minimum release age and no older version satisfies the floor, so an install takes them anyway and appends each to `minimumReleaseAgeExclude` in `pnpm-workspace.yaml`, which `devkit create` commits with the lockfile. Leave the delay on for that install: lifting it also lets young third-party versions into the lockfile, and a frozen install at the default age refuses that lockfile for a day.

## 0.15.1

### Patch Changes

- A repository this release creates declares each of these from the version released with it, so it cannot resolve an older one:

  - `@lcabrera/ui` `>=0.26.0 <1.0.0` (was `>=0.25.0 <1.0.0`) in the application manifest

  Until this release is a day old, these versions are younger than pnpm's minimum release age and no older version satisfies the floor, so an install takes them anyway and appends each to `minimumReleaseAgeExclude` in `pnpm-workspace.yaml`, which `devkit create` commits with the lockfile. Leave the delay on for that install: lifting it also lets young third-party versions into the lockfile, and a frozen install at the default age refuses that lockfile for a day.

## 0.15.0

### Minor Changes

- fc0d589: New `lcabrera-packages` skill, placed with the other skills at every rung. It tells an agent working in an application that installs the `@lcabrera/*` packages what each package is for, where its documentation is, how to install and upgrade the packages together, how to check a package before writing a component or helper in the application, and how to file a bug report or a feature request with the repository that publishes them, written in the package's words rather than the application's. The issue tracker and its template are read from the installed package's manifest, so the skill names no repository.

### Patch Changes

- 5ad1b4a: The Vite config of the application the `monorepo` and `full` rungs place now takes its pre-bundling settings from `createSourceLibraryOptimizeDepsConfig` in `@lcabrera/vite-config/optimizeDeps`. With an empty Vite cache, the dev server pre-bundles what the component library's components import before the first page loads, instead of finding those dependencies in the browser and optimizing them mid-session.

- A repository this release creates declares each of these from the version released with it, so it cannot resolve an older one:

  - `@lcabrera/vite-config` `>=0.21.0 <1.0.0` (was `>=0.20.0 <1.0.0`) in the workspace catalog
  - `@lcabrera/api` `>=0.6.4 <1.0.0` (was `>=0.6.3 <1.0.0`) in the application manifest
  - `@lcabrera/server` `>=0.15.0 <1.0.0` (was `>=0.14.0 <1.0.0`) in the application manifest
  - `@lcabrera/ui` `>=0.25.0 <1.0.0` (was `>=0.24.0 <1.0.0`) in the application manifest
  - `@lcabrera/utils` `>=0.6.0 <1.0.0` (was `>=0.5.1 <1.0.0`) in the application manifest

  Until this release is a day old, these versions are younger than pnpm's minimum release age and no older version satisfies the floor, so an install takes them anyway and appends each to `minimumReleaseAgeExclude` in `pnpm-workspace.yaml`, which `devkit create` commits with the lockfile. Leave the delay on for that install: lifting it also lets young third-party versions into the lockfile, and a frozen install at the default age refuses that lockfile for a day.

## 0.14.2

### Patch Changes

- 3675b36: The README no longer advises lifting pnpm's minimum release age for the first install. With the delay lifted, young third-party versions reach the committed lockfile and a frozen install at the default age refuses it for a day. Left on, pnpm appends only the new `@lcabrera/*` versions to `minimumReleaseAgeExclude`, and `create` commits that file with the lockfile.

- A repository this release creates declares each of these from the version released with it, so it cannot resolve an older one:

  - `@lcabrera/server` `>=0.14.0 <1.0.0` (was `>=0.13.0 <1.0.0`) in the application manifest
  - `@lcabrera/ui` `>=0.24.0 <1.0.0` (was `>=0.23.0 <1.0.0`) in the application manifest

  Until this release is a day old, these versions are younger than pnpm's minimum release age and no older version satisfies the floor, so an install takes them anyway and appends each to `minimumReleaseAgeExclude` in `pnpm-workspace.yaml`, which `devkit create` commits with the lockfile. Leave the delay on for that install: lifting it also lets young third-party versions into the lockfile, and a frozen install at the default age refuses that lockfile for a day.

## 0.14.1

### Patch Changes

- 93e163d: `devkit create` now amends its initial commit after a successful install, so the lockfile and the files the `prepare` task generates are tracked and `git status` is clean straight after the run. Ignored files, including the copied environment file, stay out of the commit, and so does `node_modules`. A failed install or a failed amend leaves the initial commit as it was, and the summary says that what the install wrote is uncommitted.

- A repository this release creates declares each of these from the version released with it, so it cannot resolve an older one:

  - `@lcabrera/ui` `>=0.23.0 <1.0.0` (was `>=0.22.0 <1.0.0`) in the application manifest

  Until this release is a day old, these versions are younger than pnpm's minimum release age and no older version satisfies the floor, so a plain install takes them anyway and appends each to `minimumReleaseAgeExclude` in `pnpm-workspace.yaml`. A repository created in that window keeps that file unchanged by running its first install as `pnpm_config_minimum_release_age=0 pnpm install`.

## 0.14.0

### Minor Changes

- 7fd3533: At the `full` rung, `db:up` now runs `db-port.mjs`, a script the rung places in the tree's root `scripts` directory, before compose starts the database. When another process already holds `DB_PORT` on `127.0.0.1`, the task stops with a message that names the port and says to set `DB_PORT` in `docker/local/.env`, the file the compose file, the application's seed and its server all read. Docker's own report of the same collision is a failed port forward that names neither. A port held by the tree's own running database is not refused, so `db:seed` can still run `db:up` while the database is up. A `DB_PORT` that is not a port is refused by name. An unset one is left to compose, which already names it. A tree that has not edited its `db:up` task picks up the new command on its next `sync`, and the script arrives with it.

### Patch Changes

- 7fd3533: The README's install-hook section now gives the commands for moving a created tree to TypeScript 7. Editing the `build` catalog group makes `devkit doctor --check` report `pnpm-workspace.yaml` as modified. The section shows how to acknowledge that edit with `devkit doctor --accept` and a reason, says to do it after the install because an install can rewrite the same file, and notes that a later `sync` holds back the acknowledged file.
- 7fd3533: The install hook's refusals now open with a short first line, `.pnpmfile.cjs:` followed by the glob or the package it refused, and put the explanation on the next line. pnpm prints a hook failure as one long line followed by a stack trace, so the subject now comes before the detail. A `typescript` peer range the hook cannot read used to fail the install with the range reader's own message, which named neither the hook nor the package; it now names both, and keeps the reader's message as the cause.
- 7fd3533: The `typescript-config` workspace the `monorepo` rung places now takes `@lcabrera/tsconfig`, `@types/node`, `typescript`, `vite-plus` and `vitest` from the catalog groups in `pnpm-workspace.yaml` instead of pinning each one as a literal range. Before, moving a group left that workspace behind: with the `build` group on TypeScript 7, the workspace's own `typecheck` still ran TypeScript 6, and a `vite-plus` bump left it on the previous release beside every other workspace. A tree whose own `pnpm-workspace.yaml` was kept on a conflict has to declare the kit's catalog groups, which the application workspace placed beside it already required.

- A repository this release creates declares each of these from the version released with it, so it cannot resolve an older one:

  - `@lcabrera/vite-config` `>=0.20.0 <1.0.0` (was `>=0.19.0 <1.0.0`) in the workspace catalog
  - `@lcabrera/server` `>=0.13.0 <1.0.0` (was `>=0.12.0 <1.0.0`) in the application manifest
  - `@lcabrera/ui` `>=0.22.0 <1.0.0` (was `>=0.21.0 <1.0.0`) in the application manifest
  - `@lcabrera/repo-standards` `>=0.13.2 <1.0.0` (was `>=0.13.1 <1.0.0`) in the toolchain ranges `devkit create` writes

  Until this release is a day old, these versions are younger than pnpm's minimum release age and no older version satisfies the floor, so a plain install takes them anyway and appends each to `minimumReleaseAgeExclude` in `pnpm-workspace.yaml`. A repository created in that window keeps that file unchanged by running its first install as `pnpm_config_minimum_release_age=0 pnpm install`.

## 0.13.0

### Minor Changes

- 8c9a2a6: The `monorepo` and `full` rungs now place a pnpm install hook, `.pnpmfile.cjs`, with the two modules it requires, `eslint-typescript.cjs` and `semver-range.cjs`. Once the `build` catalog names TypeScript 7 or later, every install gives TypeScript 6 in place of the `typescript` peer to each package that declares an ESLint peer, and to each package whose `typescript` peer excludes the `build` catalog's version. While the catalog names a TypeScript below 7, as a created tree's does, the hook changes nothing. A tree can then move its catalog to TypeScript 7, with `tsc` and Vite+ on it, and the ESLint config `@lcabrera/vite-config` ships still loads typescript-eslint and its plugins. `create`, `init` and `sync` write the three files like every other seed. The hook is temporary: once typescript-eslint supports TypeScript 7 (typescript-eslint#10940) and the plugins that load the compiler API accept it, a release stops shipping the files and `sync` retires them.

- A repository this release creates declares each of these from the version released with it, so it cannot resolve an older one:

  - `@lcabrera/vite-config` `>=0.19.0 <1.0.0` (was `>=0.18.0 <1.0.0`) in the workspace catalog
  - `@lcabrera/server` `>=0.12.0 <1.0.0` (was `>=0.11.1 <1.0.0`) in the application manifest
  - `@lcabrera/ui` `>=0.21.0 <1.0.0` (was `>=0.20.1 <1.0.0`) in the application manifest

  Until this release is a day old, these versions are younger than pnpm's minimum release age and no older version satisfies the floor, so a plain install takes them anyway and appends each to `minimumReleaseAgeExclude` in `pnpm-workspace.yaml`. A repository created in that window keeps that file unchanged by running its first install as `pnpm_config_minimum_release_age=0 pnpm install`.

## 0.12.3

### Patch Changes

- A repository this release creates declares each of these from the version released with it, so it cannot resolve an older one:

  - `@lcabrera/vite-config` `>=0.18.0 <1.0.0` (was `>=0.17.0 <1.0.0`) in the workspace catalog

  Until this release is a day old, these versions are younger than pnpm's minimum release age and no older version satisfies the floor, so a plain install takes them anyway and appends each to `minimumReleaseAgeExclude` in `pnpm-workspace.yaml`. A repository created in that window keeps that file unchanged by running its first install as `pnpm_config_minimum_release_age=0 pnpm install`.

## 0.12.2

### Patch Changes

- 2267bbb: Rewrites two fallbacks for an absent `scripts`, `files` or `tasks` entry so they read the entry where it is used. `create` and `serialiseManifest` still treat a missing or `null` entry as empty, so nothing changes at runtime.

- A repository this release creates declares each of these from the version released with it, so it cannot resolve an older one:

  - `@lcabrera/vite-config` `>=0.17.0 <1.0.0` (was `>=0.16.0 <1.0.0`) in the workspace catalog
  - `@lcabrera/api` `>=0.6.3 <1.0.0` (was `>=0.6.2 <1.0.0`) in the application manifest
  - `@lcabrera/server` `>=0.11.1 <1.0.0` (was `>=0.11.0 <1.0.0`) in the application manifest
  - `@lcabrera/ui` `>=0.20.1 <1.0.0` (was `>=0.20.0 <1.0.0`) in the application manifest
  - `@lcabrera/utils` `>=0.5.1 <1.0.0` (was `>=0.5.0 <1.0.0`) in the application manifest
  - `@lcabrera/repo-standards` `>=0.13.1 <1.0.0` (was `>=0.13.0 <1.0.0`) in the toolchain ranges `devkit create` writes

  Until this release is a day old, these versions are younger than pnpm's minimum release age and no older version satisfies the floor, so a plain install takes them anyway and appends each to `minimumReleaseAgeExclude` in `pnpm-workspace.yaml`. A repository created in that window keeps that file unchanged by running its first install as `pnpm_config_minimum_release_age=0 pnpm install`.

## 0.12.1

### Patch Changes

- c23e29a: `devkit closure` no longer reports a skill's mention of a file its framework places in the application. A skill lists those files under `app-files:` in its `SKILL.md` frontmatter, and closure skips a backticked path in that skill's markdown only when it equals an entry exactly, so a misspelt path is still reported. The shipped `react-router-framework-mode` skill declares `app/root.tsx`, `app/routes.ts`, `app/entry.client.tsx` and `app/entry.server.tsx`, which an application on the agent profile saw as seven escapes.
- 3aa97e2: `init` reads the tasks a Vite+ repository defines in `vite.config` under `run.tasks`, by asking the installed Vite+ for its task graph (`vp run --json`). A `test` task defined there, with no `test` script in `package.json`, now makes `commands.test` `vp run test` instead of `vp test run`. A repository that does not declare Vite+, has not installed it, or whose config does not load is inferred as before.

- A repository this release creates declares each of these from the version released with it, so it cannot resolve an older one:

  - `@lcabrera/vite-config` `>=0.16.0 <1.0.0` (was `>=0.15.0 <1.0.0`) in the workspace catalog
  - `@lcabrera/ui` `>=0.20.0 <1.0.0` (was `>=0.19.0 <1.0.0`) in the application manifest

  Until this release is a day old, these versions are younger than pnpm's minimum release age and no older version satisfies the floor, so a plain install takes them anyway and appends each to `minimumReleaseAgeExclude` in `pnpm-workspace.yaml`. A repository created in that window keeps that file unchanged by running its first install as `pnpm_config_minimum_release_age=0 pnpm install`.

## 0.12.0

### Minor Changes

- 11e37ec: `devkit init` now leaves an existing app in a state where its agents find the skills and the recorded commands run:

  - It links `.claude/skills` to the skills it places, because Claude Code looks for skills there and not in `.github/skills`. Anything already at `.claude/skills` is left as it is, and the run names the skills that are not found and says what to do. `devkit create` makes the link too.
  - `commands.test` no longer names a `test` script the manifest does not have. Without one it is `vp test run` under Vite+, otherwise the `vitest` or `jest` the manifest declares, otherwise `bun test` or `node --test`. With Bun and a `test` script it is now `bun run test`, since `bun test` runs Bun's own test runner instead of the script.
  - `conventions.defaultBranch` is the remote's default branch, then an existing `main` or `master`, and only then the branch checked out. Before, running `init` on a topic branch recorded that topic branch.

  The shipped `routes-data` rule and `react-19` skill sent an agent to a `store-pattern` skill this package does not ship. They now state the rule themselves: shared or complex UI state goes in an external store read through `useSyncExternalStore`.

  `devkit closure --shipped` fails on a shipped markdown file that names a skill the profile does not place. `analyseClosure` from `@lcabrera/devkit/closure` takes the shipped names as an optional `allowedSkills`, and checks no skill without it.

  If you already ran `init`, `devkit sync` brings the corrected rule and skill, unless you edited them. `devkit init --upgrade` adds the link. It keeps the trunk and every command you have set, and prints the commands it would infer differently, so correct `conventions.defaultBranch` or `commands.test` by hand if an earlier run recorded the wrong one.

- A repository this release creates declares each of these from the version released with it, so it cannot resolve an older one:

  - `@lcabrera/api` `>=0.6.2 <1.0.0` (was `>=0.6.1 <1.0.0`) in the application manifest
  - `@lcabrera/server` `>=0.11.0 <1.0.0` (was `>=0.10.0 <1.0.0`) in the application manifest
  - `@lcabrera/ui` `>=0.19.0 <1.0.0` (was `>=0.18.0 <1.0.0`) in the application manifest
  - `@lcabrera/utils` `>=0.5.0 <1.0.0` (was `>=0.4.0 <1.0.0`) in the application manifest

  Until this release is a day old, these versions are younger than pnpm's minimum release age and no older version satisfies the floor, so a plain install takes them anyway and appends each to `minimumReleaseAgeExclude` in `pnpm-workspace.yaml`. A repository created in that window keeps that file unchanged by running its first install as `pnpm_config_minimum_release_age=0 pnpm install`.

## 0.11.6

### Patch Changes

- e6973de: A repository devkit creates now pins Node 26.15.1 in `.node-version` and pnpm 12.30.1 in the root manifest's `packageManager`. The `workspace` blueprint pins Vite+ 1.11.1 with its `vite` alias on `@voidzero-dev/vite-plus-core@8.4.4001`, the core that Vite+ release depends on. `vitest` stays on 5.1.2, the Vitest it bundles. The CI workflow a created repository gets pins `voidzero-dev/setup-vp` to the v1.23.1 commit.

- A repository this release creates declares each of these from the version released with it, so it cannot resolve an older one:

  - `@lcabrera/vite-config` `>=0.15.0 <1.0.0` (was `>=0.14.0 <1.0.0`) in the workspace catalog
  - `@lcabrera/ui` `>=0.18.0 <1.0.0` (was `>=0.17.0 <1.0.0`) in the application manifest

  Until this release is a day old, these versions are younger than pnpm's minimum release age and no older version satisfies the floor, so a plain install takes them anyway and appends each to `minimumReleaseAgeExclude` in `pnpm-workspace.yaml`. A repository created in that window keeps that file unchanged by running its first install as `pnpm_config_minimum_release_age=0 pnpm install`.

## 0.11.5

### Patch Changes

- 519721f: The table body grid now packs its rows at the top (`align-content: start`). It has a fixed height, and while a server-rendered page was still being parsed, the rows received so far were stretched across that height and then jumped into place, which counted as layout shift.

  `stylexCssHref` is now optional on `AppDocument` and `createHandleRequest`. Link the app stylesheet from a route `links` descriptor with `precedence` instead. Without the href, production renders no second stylesheet link and sends no hand-built preload header. `createHandleRequest` now forwards the `Link` header React reports through `onHeaders`, which names a `precedence` stylesheet when the shell is still waiting on data.

  A workspace `devkit` creates no longer ships an empty `stylex.css`: StyleX output lands in `index.css`, which `root.links.ts` links with `precedence: 'default'`.

- A repository this release creates declares each of these from the version released with it, so it cannot resolve an older one:

  - `@lcabrera/ui` `>=0.17.0 <1.0.0` (was `>=0.16.0 <1.0.0`) in the application manifest

  Until this release is a day old, these versions are younger than pnpm's minimum release age and no older version satisfies the floor, so a plain install takes them anyway and appends each to `minimumReleaseAgeExclude` in `pnpm-workspace.yaml`. A repository created in that window keeps that file unchanged by running its first install as `pnpm_config_minimum_release_age=0 pnpm install`.

## 0.11.4

### Patch Changes

- 7bd227a: A repository devkit creates now pins Node 26.15.0 in `.node-version` and pnpm 12.29.0 in the root manifest's `packageManager`. The `workspace` blueprint pins Vite+ 1.10.0 with its `vite` alias on `@voidzero-dev/vite-plus-core@8.4.2000`, the core that Vite+ release depends on. `vitest` stays on 5.1.2, the Vitest it bundles. The CI workflow a created repository gets pins `voidzero-dev/setup-vp` to the v1.22.1 commit.

- A repository this release creates declares each of these from the version released with it, so it cannot resolve an older one:

  - `@lcabrera/vite-config` `>=0.14.0 <1.0.0` (was `>=0.13.0 <1.0.0`) in the workspace catalog
  - `@lcabrera/repo-standards` `>=0.13.0 <1.0.0` (was `>=0.12.0 <1.0.0`) in the toolchain ranges `devkit create` writes

  Until this release is a day old, these versions are younger than pnpm's minimum release age and no older version satisfies the floor, so a plain install takes them anyway and appends each to `minimumReleaseAgeExclude` in `pnpm-workspace.yaml`. A repository created in that window keeps that file unchanged by running its first install as `pnpm_config_minimum_release_age=0 pnpm install`.

## 0.11.3

### Patch Changes

- 51ae3a0: A repository devkit creates now pins Node 26.14.0 in `.node-version` and pnpm 12.26.0 in the root manifest's `packageManager`. The `workspace` blueprint pins Vite+ 1.9.0 with its `vite` alias on `@voidzero-dev/vite-plus-core@8.4.0`, the core that Vite+ release depends on, and moves `vitest` to 5.1.2, the Vitest it bundles.

  The blueprint's `minimumReleaseAgeExclude` replaces `@yuku-core/binding-*` with `@yuku-toolchain/*`: Vite+ 1.9.0 reaches its parser through `yuku`, which pins its per-platform binaries exactly under that scope.

## 0.11.2

### Patch Changes

- b547ba3: A repository devkit creates now pins pnpm 12.23.0 in the root manifest's `packageManager`. The `workspace` blueprint pins Vite+ 1.8.0 with its `vite` alias on `@voidzero-dev/vite-plus-core@8.3.8001`, the core that Vite+ release depends on, and moves `vitest` to 5.1.1, the Vitest it bundles.

## 0.11.1

### Patch Changes

- 8565832: A repository devkit creates now pins pnpm 12.21.0 in the root manifest's `packageManager`, and the `workspace` blueprint pins Vite+ 1.7.0 with its `vite` alias on `@voidzero-dev/vite-plus-core@8.3.8000`, the core that Vite+ release depends on. The blueprint's `minimumReleaseAgeExclude` adds `@tsrs/*`, the platform binaries of the TypeScript compiler Vite+ 1.7 installs, so a fresh install on its release day leaves the file unchanged.

  The blueprint drops its `peerDependencyRules` allowance for `vite` and `vitest`. It existed because the old core alias version did not satisfy plugins' `vite` peer ranges; core 8.3.8000 does, and the created tree installs with no unmet peer without it.

## 0.11.0

### Minor Changes

- 2efb4f3: The `workspace` blueprint's catalog declares `jsdom` `^31.0.0`, so a repository devkit creates starts its DOM tests on jsdom 31 instead of 30.

  `devkit create` copies the environment template exactly as before. Predicates internal to the closure and create commands are renamed, and `hasConfigKey` from `./config` returns the same result for every input.

- 4bf0ef8: `includesRung` from `./config` is now `doesProfileIncludeRung`. It takes the same `{ profile, rung }` argument and returns the same boolean: `true` when `profile` is `rung` or a rung above it, and `false` for a name off the ladder on either side.

  **This is the breaking part:** `includesRung` is removed, with no alias. An import of it from `@lcabrera/devkit/config` fails until it names `doesProfileIncludeRung` instead.

### Patch Changes

- 937d571: The workspace `pnpm-workspace.yaml` that devkit writes into a new tree overrides `minimatch@10` to `^11.0.1`, which clears GHSA-g3hv-75wg-m249. eslint, typescript-eslint and ts-morph all bring in minimatch 10, and no 10.x release carries the fix, so a new tree used to fail its own `deps:audit` on the day it was created. The override has to sit in the installing root's file, because pnpm ignores overrides declared by a dependency.
- 36e2848: In a repository it writes, `@lcabrera/devkit` now pins Node 26.13.1 in `.node-version`, and the `workspace` blueprint pins Vite+ 1.6.0 with the matching `vite` core alias and Vitest 5.1.0.
- d956ffa: A repository devkit creates now pins pnpm 12.18.0 in the root manifest's `packageManager`. This package's `semver` dependency moves from `^7.8.5` to `^7.8.6`.

## 0.10.0

### Minor Changes

- 746c121: `devkit closure --shipped` now reports a task that a shipped file runs but the shipped set never defines. The task is read after `npm run`, `pnpm run`, `yarn run`, `bun run`, `vp run`, `{{commands.run}}` or the configured `commands.run` value, in markdown inline code, a fenced shell block, a workflow `run:` step or a shell script's commands, and never in a comment. A task is defined when the profile wires it into the manifest, when a value in the configured `commands` block runs it, or when the shipped `COMMANDS.md` spells it as a run and the kit wires it at no rung. A task the kit wires only at a higher rung is reported below that rung. Any other task is printed as `runs the undefined task <name>`, and the command exits non-zero. Before this, the runner resolved and the task was never looked at, so an instruction to run a task the receiving repository does not have passed.

  An invocation that passes the runner an option before the task, such as `--filter` or `-w`, names a workspace's task and is not checked. `devkit closure <dir>` does not check tasks, because the tasks a named directory may run are the ones its own repository defines.

  `analyseClosure` from `@lcabrera/devkit/closure` takes two new optional arguments: `allowedTasks`, which turns the check on, and `runPrefixes`, the runner spellings to read. Without `allowedTasks` it reports what it did before.

- 37b8ee8: `devkit closure` now reads shell scripts. Any file whose first line is an `sh`, `bash`, `dash` or `zsh` shebang, or a file in the `paths.hooks` directory with no shebang and no extension, has its commands, paths and run scripts resolved the way a workflow `run:` step's are. A hook that runs `node scripts/<file>.mjs` now fails closure when that script is outside the shipped set (`needs`) or exists nowhere (`runs nonexistent`). Comments in the script are not read. A README or a hook with another interpreter in that directory is not read as shell.

  Closure also names the files it did not read. Under each `--shipped` profile, and under each directory in the directory form, a file that no resolver for its kind reads is listed as `unchecked  <path>  no resolver for its kind`. Markdown, JavaScript and TypeScript source, workflows, shell scripts and subagent definitions are read; a JSON or JSONC config, a stylesheet, SQL, an env template or a non-workflow YAML file is not. The `--shipped` header now reads `<n> shipped file(s), <r> read, <u> unchecked` instead of `self-contained`. An unchecked file is not a finding and does not change the exit code. The link, inline-command and bin scans still run over every file, unchecked ones included.

  A YAML file is now treated as a workflow only when it has a top-level `jobs:` key. Any other YAML file, such as a compose file or a workspace manifest, is no longer read as one and is listed as unchecked.

- ab7d6ae: `devkit closure` now reports a script that a shipped file runs but that exists nowhere. When `node`, `bash` or `sh` is told to run a path, in inline code, a fenced shell block or a workflow `run:` step, and that path is neither in the shipped set nor in the repository being checked, closure prints `runs nonexistent <path>` and exits non-zero. Before this, such a path was dropped without a finding, so a reference left behind by a moved or deleted script passed.

  A path that is only named in prose is still not checked this way. Operands that hold `$`, `<`, `>`, `{`, `}` or `*` are treated as placeholders and skipped. A repository whose shipped files run a script that is not there will now fail `devkit closure`. To fix it, correct the reference or ship the script.

- f22a9c1: New `worktree-housekeeping` skill, placed with the other skills. It runs the gate runtime's `repo-housekeeping-prune` with the pull request list on stdin, shows the plan, applies it once the user confirms, and saves a patch for each dirty worktree it leaves in place. It needs `@lcabrera/repo-standards` 0.10.0 or later. An older `repo-housekeeping-prune` ignores the flags it does not know: `--apply` still carries out that release's narrower plan, without superseded worktrees, detached worktrees on the default branch or containers, and `--include-superseded` changes nothing. `--hint` is ignored too, so the bin waits for a pull request list on stdin and then prints a full dry run instead of the one-line count.

### Patch Changes

- 52b5562: The workspace templates no longer run Vitest by its `node_modules` path. The `typescript-config` package's `test` script is `vitest run`, and the `full` application's `test:smoke` is `SMOKE_DB=1 vitest run .smoke.`. That script no longer passes the compose environment file to `node`: the application's `vite.config.ts` already loads it when Vitest reads the config, and it does not override a variable the shell already set. The application's `test` task comes from `@lcabrera/vite-config`, which now runs `vp test run`.

  One created tree now runs two Vitest binaries. The application's `test` task runs the Vitest that `vite-plus` depends on. `test:smoke` and the `typescript-config` package's `test` run the tree's own `vitest`. Keep the `vitest` entry in the `test` catalog at the version `vp toolchain vitest` prints, so the two stay the same release.

- 3def0df: The `docs/agents/dependency-advisories.json` that `devkit init` and `devkit create` place at the `monorepo` rung now starts with no allowances. Its one entry covered GHSA-vfj7-8cjw-p6xm in `braces`, and that advisory has been withdrawn, so the entry matched nothing and a created tree's `deps:audit` failed on it as a stale allowance. The register and the gate that reads it are unchanged.
- c26e01d: The `workspace` blueprint's `pnpm-workspace.yaml` now lists name patterns under `minimumReleaseAgeExclude` for the per-platform binaries its toolchain pins at exact versions: `@biomejs/cli-*`, `@oxfmt/binding-*`, `@oxlint/binding-*`, `@oxlint-tsgolint/*`, the `@voidzero-dev/vite-plus-<os>-*` packages, `@yuku-core/binding-*` and the `lightningcss-<os>-*` packages.

  Each of these binaries is published a few minutes after the package that pins it. pnpm holds back any version younger than a day. When `minimumReleaseAge` is left at its default, pnpm is not strict about it: if a parent was a day old but one of its binaries was not, a fresh install took the parent, installed the binary anyway and appended `name@version` to `minimumReleaseAgeExclude`. A newly created tree then showed `pnpm-workspace.yaml` as modified after its first install. With the patterns in place, the binaries install without being written to the file. The parent packages still wait a day.

- 73e7edb: The root tasks the `monorepo` and `full` profiles write now pass `--fail-if-no-match` to every filtered run: `build`, `dev`, `start`, `tsconfig:generate` and `db:seed`. Without the flag, a `vp run --filter` that matches no workspace prints a warning and exits 0, so a renamed application or config workspace left these tasks passing having run nothing. Now they exit non-zero. `devkit sync` updates a task the tree still holds as this kit wrote it, and reports one the repository has edited rather than overwriting it.
- 84c3876: The `full` template's orders loader test no longer clears its mocked reader in a `beforeEach` hook. The Vitest release the template's `test` catalog pins clears every mock's call history before each test by default (`clearMocks: true`), and the template does not turn that off, so the hook repeated what the runner already does.
- 7b50e16: `@lcabrera/eslint-plugin` now declares `@typescript-eslint/utils` at `^8.72.1`. In a repository it writes, `@lcabrera/devkit` now pins Node 26.13.0 in `.node-version`, pnpm 12.16.1 in the root manifest's `packageManager`, and Vite+ 1.4.0 with the matching `vite` core alias in the `workspace` blueprint's catalog. The CI workflow `init` writes sets up Vite+ with `voidzero-dev/setup-vp` at the v1.22.0 commit.
- c1faee8: Internal modules no longer export bindings that nothing outside their own file imports. No subpath named in any package's `exports` changes, and every published entry point keeps the same surface.

  - `@lcabrera/devkit`: the internal git runner that throws on failure is now `runGitOrThrow`, so its name says how it differs from `@lcabrera/repo-standards`' `runGit`, which returns `undefined` on failure. The peer-status constants, the profile-flag literal and two closure-artifact predicates are module-private.
  - `@lcabrera/repo-standards`: the finding formatters behind `repo-verify-conflict-markers` and `repo-verify-departed-names` are `formatConflictMarker` and `formatDepartedName`. Several module-level constants and helpers are module-private, and `conformance-triggers.cjs` no longer exports `MINIMUM_DESCRIPTION_WORDS`. That file is not one of the package's `exports` subpaths.
  - `@lcabrera/eslint-plugin`: `ruleDocsUrl` is private to `create-rule.ts`; rule documentation URLs are unchanged.
  - `@lcabrera/ui`: internal Table barrels stop re-exporting a selector, a fold utility and three types that every caller imports from the defining file, and the unused `DesignSystemStyle` type is gone. None of them was reachable from the package's public entry points.

## 0.9.0

### Minor Changes

- d4f8a54: The `workspace` blueprint pins `vite-plus` and the Vite core alias at `1.3.0`, and `vitest` at `5.0.5`, in the catalog and in the typescript-config package it writes. The `vite` and `vitest` overrides are keyed `vite@*` and `vitest@*`. A bare key also matches a `catalog:` reference, and `vp up` then rewrites that reference to a concrete version.

  The `tinypool@2` override is gone. Vite+ 1.3.0 installs `oxfmt` 0.73.0, which depends on `tinypool` 2.2.0 exactly, past the 2.1.2 floor that override existed to reach.

  The blueprint gitignore ignores `.vitest/`. Vitest 5 writes that directory, and without the entry a created repository reports it as untracked.

  **Action needed:** a repository this release creates installs Vite+ 1.3 and Vitest 5. `devkit sync` refreshes an unedited blueprint to the same pins and the same gitignore.

### Patch Changes

- 0333a26: The `full` and `workspace` blueprints now pass `allowDeclareFields: true` to `@babel/preset-typescript` in the web app's Vite config. Without it, preset 7 removes a class field that has no initializer, so a field such as `b: string | undefined;` was missing from the built class even though `tsc` with `useDefineForClassFields` keeps it. A tree created from either blueprint now builds such a field the way `tsc` compiles it. `sync` updates that config if you have not touched it. If you have edited it, it is left alone and reported as `modified`, so add the option to the preset yourself.
- 1369e4c: `@lcabrera/server` now declares `zod` at `^4.6.7`, and `@lcabrera/eslint-plugin` declares `@typescript-eslint/utils` at `^8.71.2`. In a repository it writes, `@lcabrera/devkit` now pins Node 26.12.0 in `.node-version` and pnpm 12.14.0 in the root manifest's `packageManager`, and the CI workflow `init` writes sets up Vite+ with `voidzero-dev/setup-vp` at the v1.21.2 commit.
- 4bf2cc6: `commitIdentityArgs`, which `devkit create` uses for its first commit, states its condition positively. It returns the same arguments for every identity as before.

## 0.8.0

### Minor Changes

- 6a48007: `devkit init` and `devkit create` now place `docs/agents/dependency-advisories.json`, the register the dependency audit reads, at the `monorepo` rung, where `deps:audit` is wired. It carries one allowance, dated to 2026-11-03, for GHSA-vfj7-8cjw-p6xm in `braces`. No patched `braces` exists, and it reaches that rung only through `@stylexjs/eslint-plugin`, a peer of `@lcabrera/vite-config`. Without the register, a tree made today fails its own `deps:audit` on that advisory.

  The file is yours to edit like any other placed file. `devkit sync` refreshes it until you edit it, and keeps your edits once you have.

### Patch Changes

- 0ae748a: `@lcabrera/server` now declares `pg` at `^8.23.1`, and `@lcabrera/eslint-plugin` declares `@typescript-eslint/utils` at `^8.71.0`. `@lcabrera/devkit` pins pnpm 12.9.1 in the `packageManager` of the repository it writes, and the `full` rung's app declares `pg` at `^8.23.1`.
- 9ac517f: The `workspace` blueprint's `pnpm-workspace.yaml` now overrides `tinypool@2` to `^2.1.2`. The `vite-plus` release the blueprint pins installs an `oxfmt` that pins `tinypool` exactly at 2.1.0, which carries two critical advisories (GHSA-5gmw-xhrv-c9v3, GHSA-85c8-ppgw-ccpr). Without the override a freshly created tree fails its own `deps:audit` task on first install.

## 0.7.0

### Minor Changes

- ada2dc2: `devkit create` with no `--profile` places the `full` rung, and finishes the setup itself after its commit. At `full` it writes `docker/local/.env` from the template beside it, naming the compose project after the repository. It installs with `vp install`, or with the package manager that ran it when `vp` is not on PATH. When Docker is running it then runs `db:up`, waits until Postgres answers, and runs `db:seed`. The summary prints only the steps left, which after a full run are `cd <directory>` and the `dev` task.

  A step the machine cannot take (no `vp` or package manager, no `docker`, Docker not running) is printed as a command to run later, and the run exits 0. A step that ran and failed exits 1 and says the repository is in place. `--no-install` skips the install and the database; `--no-db` skips the database.

  The `full` rung's application now ships its own `vite.config.ts`, which loads the compose environment file for the development server and sources it for `start`. Before this, both answered 500 in a created tree because nothing put the database settings into the server's environment.

  **Action needed:** pass `--profile monorepo` to keep the previous default, and `--no-install` where a pipeline installs the tree itself.

- fc1738d: A repository `devkit create` makes declares `@lcabrera/devkit` from the version of the kit that created it, read from the kit's own manifest, and every `@lcabrera/*` range the shipped workspace declares now starts at the version released with it. A repository created by a release can no longer resolve a package older than that release.

  **Action needed within a day of a release:** pnpm installs no version younger than its minimum release age, a day by default. Until this release is a day old, no version the created tree's floors admit can be installed, so the tree's first install fails. Run it as `pnpm_config_minimum_release_age=0 pnpm install`. After the day has passed, a plain install works.

- 72cc8c9: The `full` profile now places its own asset group, so it no longer prints "nothing above `monorepo` ships". On top of everything `monorepo` places it adds a local Postgres lane: a `docker-compose.yml` in docker/local and its `.env.example` template, the `enterprise_orders` DDL with a deterministic 1,000-row demo seed, and a seed runner in the application (`seed-db.mjs`). The runner uses `pg` directly, creates the database when it is missing, and applies the DDL in one transaction. The application declares `@lcabrera/server` and gains `seed` and `test:smoke` tasks. Its database tests gate themselves on `SMOKE_DB`, so a run with no database skips them. `create --profile full` writes four root tasks, tagged to the `full` rung: `db:up`, `db:down`, `db:status` and `db:seed`. A tree that holds the blueprint and syncs at `full` gains the same four. The template holds placeholders only, the compose file has no default for a credential, and the workspace `.gitignore` now ignores `.env` and `.env.*` but keeps `.env.example`. Two files are replaced at the same path under `full`: the application's `package.json` and `COMMANDS.md`, which documents the database tasks. A new `paths.full` key places the group, and it defaults to the repository root. `placementNotice` and `rungPlacedAs` in `./config` take an optional profile map as a second argument.
- 955f68d: At the `full` profile the application's page reads its table from Postgres. The loader passes the request's sort, filters and grouping to `@lcabrera/server`'s table-page reader, so `ORDER BY` and `WHERE` resolve them, and every column the read accepts offers sorting and filtering. A resource route answers each further page from a keyset cursor. A group row opens that group's rows in a dialog, and each row's menu deletes the row through an action, after which the page reads again. The page's column declarations, row type, loader, page reader, view, route table and its two tests replace the `monorepo` files at the same paths. `RUNG_RETIREMENTS` in `./config` now retires the `monorepo` page's module of rows and the test of its reader at `full`, so a tree moved up removes both when it has not edited them. The route ships four tests: two that run under `test:all` with the read mocked and fail on a loader that drops the sort or the filters, a column test, and one gated on `SMOKE_DB` that holds the sorted, filtered, paged, drilled and deleted answers to plain SQL over the seeded table. At `monorepo` every column still declares sorting and filtering off.
- b4d6b92: A higher rung now supersedes a lower rung's file. Where two groups a profile holds map onto one target path, `sync` plans one entry, the higher rung's, so moving a tree up a rung updates an untouched file instead of writing both and reporting the loser on every run. A recorded file that no rung of this version ships any more now retires. If unedited, it is deleted (`retired`). If edited, it is left in place and reported (`kept`). In both cases its record leaves the manifest, and `doctor --check` fails while a retire is pending. A rung can also declare asset paths it retires (`RUNG_RETIREMENTS` in `config.mjs`, read through `retiredAssetsFor`). A declaration applies only while the profile includes that rung, so a run at a lower profile leaves the file alone. Running at a lower profile retires nothing a higher rung still ships. A record is retired only if it resolves inside the repository, symbolic links included; any other record is reported as `outside` and never read or deleted. An install whose asset set is empty or missing a group retires nothing, and `sync`, `init` and `doctor --check` exit non-zero saying why. A recorded path holding anything other than a readable regular file (a directory, a FIFO, a socket, a device, or an unreadable file) is `kept` without being opened and never deleted; only a path where nothing exists counts as gone. `DEFAULT_CONFIG`, `KIT_GROUPS`, `PROFILE_LADDER` and `PROFILES` from `./config` are now frozen, so a mutation through the export throws instead of changing what a run trusts. Every `paths.*` base must now be a repository-relative directory with no `..` segment, the rule `paths.hooks` already followed; every command refuses a config that breaks it and names the key.

## 0.6.0

### Minor Changes

- 5898a4f: `devkit create` with no `--profile` now places the `monorepo` rung instead of
  `agent`. A flagless run leaves a workspace with an application, its configs and
  its tasks, ready to install. The created `devkit.config.json` records
  `"profile": "monorepo"`, so a later `sync` or `doctor` without the flag keeps to
  that rung. `pnpm create lcabrera-stack` forwards to `devkit create` and gets the
  same default. Pass `--profile agent` for the previous tree.

  `devkit init` and `devkit sync` are unchanged: with no flag they use the
  `profile` in `devkit.config.json`, and `agent` when the config names none.

- 05b5e85: Adding a dependency with `vp add` no longer makes `devkit doctor --check` report
  `pnpm-workspace.yaml` as modified. The package manager writes the new version
  under the default `catalog:` key. The kit never ships that key, so the recorded
  hash now leaves it out. `devkit sync` still updates the kit's part of the file,
  including the named `catalogs:`, and keeps the default catalog as you left it. A
  change to anything the kit ships is still reported.

  If you acknowledged `pnpm-workspace.yaml` earlier and the file holds a default
  `catalog:` block, that acknowledgement no longer matches, because the hash now
  leaves the block out. If the default catalog was your only edit, the file is
  simply up to date. Otherwise it is reported again. Acknowledge it once more
  with:

  ```bash
  devkit doctor --accept pnpm-workspace.yaml --reason "<why this edit is deliberate>"
  ```

  An acknowledgement of a file with no default catalog still matches.

- d00a8d8: The hooks a created repository ships now run without a manual `git config`.
  `devkit create` sets `core.hooksPath` to the hooks directory it placed, after
  the initial commit, and its summary says so instead of printing the command.

  From the `monorepo` rung up, `prepare` also runs a `hooks-path.mjs` script,
  which the rung now places. After a clone and one install, git runs the hooks. The
  script reads the hooks directory from `devkit.config.json`. It does nothing
  outside a repository whose work tree starts at the install root, when the hooks
  directory is missing, when the clone already set `core.hooksPath` to another
  directory, or when `CI` is set, so a workflow that commits or pushes from its
  checkout runs no hook. In each of those cases the install still exits 0. The script imports
  only Node's own modules. It runs git from the fixed install directories first,
  then from PATH, and skips any `node_modules` directory on PATH, so a
  dependency's `git` bin never runs in its place.

  The task block is reconciled key by key, so `sync` updates an untouched
  `prepare` in a repository already at the rung. `devkit init` and `devkit sync`
  still never change git config themselves.

  `paths.hooks` in `devkit.config.json` must now be a non-empty path inside the
  repository, relative to its root. An absolute path, one that climbs out with
  `..`, or one starting with a prefix git expands (`~`, `%(prefix)`,
  `:(optional)`) was materialised under the repository but read by git somewhere
  else, and an empty or non-string value placed the hooks where the `prepare`
  script did not look, so in each case the shipped hooks never ran. Every command
  and the `prepare` script now refuse such a value with an error naming the key. A
  config that already names a plain relative directory is unaffected.

  The `prepare` script also leaves the hooks off when the hooks directory resolves
  outside the repository through a symlink, and unsets `core.hooksPath` if it
  already pointed there.

- 9af96cf: The `monorepo` rung's root manifest now has `dev`, `build` and `start` tasks. Each one hands off to the application workspace's task of the same name, so `vp run dev`, `vp run build` and `vp run start` work from the repository root. The shipped `COMMANDS.md` documents all three, which keeps `commands:verify` green. A repository already on the rung picks them up on its next sync, next to its own tasks. A root task of the same name that the repository already declares is reported and left alone.

### Patch Changes

- 5ca7b6a: A `monorepo`-rung tree now installs with no unmet peer. Its catalog pinned
  `@babel/preset-typescript` to a major newer than the `@babel/core` that
  `vite-plugin-babel`, which runs the preset, peers on. The install resolved one
  `@babel/core` for both, and `pnpm peers check` reported every Babel package
  under the preset. The catalog now pins the preset to the major that matches
  that core, and the web application's Vite config passes that major's options
  (`allExtensions` and `isTSX` in place of `ignoreExtensions`), so every file the
  Babel pass includes still parses as TSX.

  This needs a `@lcabrera/vite-config` whose peer range admits that preset major.
  The blueprint's range for that package picks the release up once it is
  published.

- 60e1d19: Every command in the `commands` map of a tree `devkit create` makes at the
  `monorepo` profile now runs in that tree. Under Vite+, `test` and `audit` stand
  for tasks: `test` runs `vp run test:all` and `audit` runs `vp run deps:audit`
  wherever the manifest holds that task after the run. Where it does not, `test`
  stays `vp run test` and `audit` is `vp pm audit --level moderate`, which
  any Vite+ repository can run.

  `deps:audit` is a new gate task at the `monorepo` profile:
  `vp pm audit --json | repo-verify-deps-audit`. It is wired only where the
  blueprint is, like `commands:verify`, and only where `repo-verify-deps-audit` is
  installed or declared. It fails on an advisory at `moderate` or above, and on a
  report that walked no dependencies, so an unreachable registry fails it.

  Previously the map named `vp run test` and `vp run deps:audit`, and a created
  tree defined neither task, so the check workflow, the dependency-audit workflow
  and the pre-push hook all failed.

  A tree created by an earlier version keeps the commands it has. `devkit init
  --upgrade` wires `deps:audit`, which makes its `audit` command run, and prints
  `test: kept "vp run test" (would infer "vp run test:all")` so you can correct
  `test` by hand.

- 7e8d034: `devkit create` now declares the toolchain the created tree calls. The root
  manifest lists `@lcabrera/devkit` and `@lcabrera/repo-standards` at every rung,
  each as a floor with a bound below the next major. Every gate task the rung owns
  is wired in the same run, because the manifest declares its binary. After one install, the hooks, the workflows and the gate tasks
  find what they call, and `devkit init --upgrade` has nothing left to add.

  Previously the manifest declared neither package. The hooks and workflows
  failed on a missing binary, and the closing message sent you to
  `devkit init --upgrade`, where no `devkit` binary was installed to answer it.
  That message is gone.

  `devkit init` in an existing repository is unchanged: it still wires a gate task
  only when its binary is installed.

- 4867b22: `devkit create` now ends with the commands that start the new repository: `cd`
  into it, a plain install with the repository's package manager, and the `dev`
  task when the profile wires one. The install is not `commands.install`, which
  is the lockfile-bound CI form and fails in a repository that has no lockfile
  yet. A directory name that is not a plain path is named rather than printed as
  a `cd` command, because no single quoting is read literally by every shell. When
  the runner is Vite+, the summary says `vp` is installed once per machine and
  where to get it. It also says `devkit` is a dev dependency, not a global
  command, and names the `devkit:check` and `devkit:sync` tasks that run it.

  `devkit init --upgrade` no longer tells you to run `git config core.hooksPath`
  when git already runs the hooks from that directory, however the path is
  spelled (`./.githooks`, `.githooks/`, absolute, or through a symlink). It still says so when the key
  is unset or names another directory.

## 0.5.1

### Patch Changes

- 02f0092: `create` now pins `pnpm@12.6.0` in the root manifest it writes, the release the
  rest of the toolchain is verified against; it wrote a pnpm one major behind. The
  Node and pnpm pins it emits are now held to the toolchain's own by test, so a
  future refresh cannot leave either behind.
- 827c977: `@lcabrera/server` now declares `zod` at `^4.6.5`, and `@lcabrera/eslint-plugin`
  declares `@typescript-eslint/utils` at `^8.70.1`. `@lcabrera/devkit` pins Node
  26.10.0 in the `.node-version` it writes into a new repository, and the CI
  workflow it writes sets up Vite+ with `voidzero-dev/setup-vp` at the v1.21.1
  commit.

## 0.5.0

### Minor Changes

- 49d794e: Reconcile the whole task block in a consumer's root manifest instead of writing
  it once. Every run now merges it key by key — the gate tasks and, from the
  `monorepo` profile up, the blueprint's — against the record of what this kit last
  wrote there: a task it wrote and you have not touched is updated in place, a task
  you changed is reported and kept as you have it, a task it no longer ships is
  removed, and one it has added since arrives, beside your own tasks, which it
  never touches. Wiring a task where the manifest holds none is still only `init`'s
  job for the gate tasks and `create`'s for the blueprint's, and a task whose
  binary is not installed is still never written into a manifest that lacks it. The
  record lives in a new `tasks` block in `.devkit-manifest.json`.

  A task the run left alone counts as divergence, so `doctor --check` fails on a
  block that has diverged. It reports what it counts either way; counting only the
  tasks a run would write would have made a check that names your changed task and
  then exits zero.

  The shipped `COMMANDS.md` now documents every task the kit wires, and
  `commands:verify` is wired from the `monorepo` profile up so a consumer's own gate
  holds the two together.

  **Configure `commands.run`** — the prefix your repository runs a task by, such as
  `npm run`. It is new, the shipped command reference carries a placeholder for it,
  and a file whose placeholders cannot all be answered is not written: without the
  key `COMMANDS.md` is reported as `unresolved` rather than materialised. `devkit
  init --upgrade` adds it and keeps everything else you set — and `sync` and
  `doctor --check` now say so themselves, instead of sending you to the one command
  that cannot write a config key.

- c0fc143: The workspace rung now emits a running application, not an empty directory
  where one should be.

  `create --profile monorepo` places a React Router application in framework mode
  — root, a page route, an action route, error boundaries, entry files and route
  config — whose page renders a table from rows the module holds. There is nothing
  behind that page to ask for a second one, so the set is sized to the one page
  the loader reads and the row count the table reports is the row count it can
  show. It has no server, no database and no fetch, so the rung it belongs to is
  falsifiable on its own: the tree it produces builds, serves a page, and passes
  its own typecheck, test, lint and format tasks.

  Every column that page declares turns sorting and filtering off. Both are
  resolved by whatever answers the read rather than in the browser, and a page
  assembled from a module answers the same rows to every request — so a header
  offering a sort would take a click and change nothing. The grid offers what this
  rung can answer instead: pinning, hiding, column widths, column order, the
  settings panel and the theme. Deleting the two flags from a column is what turns
  them back on, and it belongs with a loader that reads a page it can sort.

  The action route answers the fixed path the component library submits a grid's
  persisted state to — a sort, a column width, a pin, a global preference, the
  theme — and the page route exports the library's revalidation predicate beside
  its loader. Without that route the application still builds and serves, and the
  first pin or column resize then submits to a path the router cannot match: the
  not-found lands on the page and its error boundary takes the place of the
  table.

  Every stack package the application names is declared as a semver range resolved
  from the registry, and the packed tarball gate now fails any produced file
  carrying a `workspace:` specifier — one of those resolves a directory of the
  workspace it was written in, so it installs where it was authored and nowhere
  else. The ranges are written as a floor bounded at the next major rather than as
  a caret, because below 1.0.0 a caret admits no minor above the one it names: a
  release would fall outside the range on the day it shipped, with every gate
  still green.

  Three settings in the emitted Vite config follow from the component library
  publishing TypeScript source rather than a build, and none of them is optional.
  StyleX is given an alias resolved from the installed package so it can see the
  library's own files, the client bundler is told not to pre-bundle them past that
  plugin, and the server build is told not to externalise them — Node refuses to
  strip types under `node_modules`, so that last one fails when the server starts
  rather than when it builds.

### Patch Changes

- 01100d3: `@lcabrera/server` now declares `zod` at `^4.6.1`; a consumer installing it
  resolves that release or later. `@lcabrera/devkit` pins Node 26.8.2 in the
  `.node-version` it writes into a new repository, and derives the install band
  from that pin.
- 95817db: The workspace the monorepo profile places now catalogs `@lcabrera/vite-config`
  and `@lcabrera/tsconfig` as `>=<current> <1.0.0` rather than a caret. Below
  1.0.0 a caret range ends at the next minor, so a repository created after either
  package released one resolved the version before it — an install that succeeded
  and quietly left the release behind. A repository created now resolves what is
  current on the day it is created, and keeps doing so as those packages release.

## 0.4.0

### Minor Changes

- fce7e03: Both packages now declare `engines.node`. A bin is executed by your Node
  straight out of `node_modules/.bin`, with none of this toolchain in front of it,
  so the runtime it was written for is something your installer can act on instead
  of something you find out from a syntax error on the first run. The floor is a
  floor and not a band: no upper bound, so the next Node major will not refuse an
  install nobody has looked at.

  The size ceiling follows the file rather than the extension, and so does the
  mid-stream-exit gate. `repo-verify-script-size`
  measured `.mjs` and `.cjs` alone, which meant a tooling script left the ceiling
  by being renamed and nothing reported it — a gate reading fewer files passes
  exactly like a clean tree. It now also measures a `.js`, `.ts`, `.mts` or `.cts`
  under a `scripts/` directory. `repo-verify-script-exits` had the same narrow
  selection and now shares the one predicate, so the two select the same
  extensions. They still keep separate directory skip lists, and only the size gate
  reads `gates.scriptSize.skipDirs`. Expect a finding on a repository that keeps an oversized script
  there under one of those extensions, or one that calls `process.exit()`; nothing
  else changes about what either gate decides.

  `files` in both packages excludes a colocated test by name rather than by
  extension, so a test beside a script never reaches your install regardless of
  what it is written in. `repo-standards` does the same for its fixture modules.

- b0320db: `closure` now reads the shipped files that are not markdown. A workflow's
  actions, its step scripts and its secret expressions; the executables any shipped
  file invokes out of the install's bin directory; and the paths a definition in
  your `paths.agents` directory names in its frontmatter or its plain prose are all
  resolved against what the package places.

  Until now a file with no markdown structure had nothing for `closure` to read, so
  it reported the same clean pass as a file that was genuinely self-contained.
  Expect new findings on a tree that has such files: a step running a script the
  install does not carry, a local action that does not travel, an executable no
  gate task places, and a secret only a repository's own settings could supply. A
  secret that something after its own `||` answers is not one of them, and neither
  is the token the platform sets itself.

  Two new escape kinds appear in the report, `bin` and `secret`, alongside `link`,
  `command`, `import` and `requires`. Reading a workflow file is unconditional, and
  that is the release. The two new `analyseClosure` options widen what else it can
  answer, and each is inert when omitted: `allowedBins` is the roster of
  executables the install places, and without it no invocation is resolved;
  `agentDirectory` names the directory whose definitions are read as prose, and
  without it none is.

- a5a9e32: `devkit create <directory> [--profile <name>]` makes a repository that does not
  exist yet. It creates the directory, runs `git init` on the trunk branch the
  shipped gates expect, writes a minimal manifest, materialises the selected
  profile through the same plan `sync` and `doctor` read, and leaves an initial
  commit.

  `init` is unchanged, including both of its refusals. `create` mirrors them from
  the other side: it refuses a target that is not empty, a target nested inside an
  existing git repository, and a profile that is not on the ladder — each naming
  what to run instead.

  No gate task is wired by a `create` run, because nothing is installed in a
  repository made a second ago. Install, then run `devkit init --upgrade` there to
  add the tasks whose binaries have arrived.

- ac9ef21: **The `monorepo` rung places a workspace, not a description of one.**

  `devkit create <dir> --profile monorepo` now emits the workspace itself: a pnpm
  workspace file with a catalog and `engineStrict`, the exact Node pin beside the
  band an install may proceed in, the root Vite+ lint and format config, a Biome
  config, and a tsconfig roster with the generator wired to it. On that path, one
  install leaves a tree that lints, formats, type-checks and tests, and the install
  is what writes every tsconfig — none of them is written by hand.

  **That last sentence is about `create` and only `create`.** The root manifest is
  the one file this rung does not materialise, so `sync` and `init` never write the
  task block, the dependencies or the engine pin into a repository that already
  exists. What makes the tsconfigs appear is `prepare`, and `prepare` is part of
  that manifest.

  **Breaking, landing as a `minor` because this package is pre-1.0.** A repository
  whose config says `"profile": "monorepo"` or `"profile": "full"` receives files
  it did not receive before, and `sync` will place them on the next run. Set
  `"profile": "repo"` to keep receiving exactly what you received before.

  A tree that already holds a `pnpm-workspace.yaml`, a `vite.config.ts` or a
  `biome.jsonc` of its own sees each reported as `conflict` and left alone, and
  that is the end of it: nothing the rung places stops working because your file
  was kept. Acknowledge one with
  `devkit doctor --accept <path> --reason "<why>"`, or move yours aside and let
  `sync` place the seed. The `typescript-config` workspace the rung writes under
  your `packages/` directory pins its own dependencies outright rather than through
  `catalog:`, so it installs whether or not your workspace file declares the
  catalogs. The catalog is for the packages you author.

  **Moving an existing repository up to this rung leaves it half-configured, and
  nothing says so.** Flip `"profile": "repo"` to `"profile": "monorepo"` and run
  `sync`: every file lands as `added`, `doctor --check` reports everything up to
  date, and the install succeeds. There is no conflict here and no warning — that
  is what makes this one worth reading twice. But your root manifest still has no
  `prepare`, no task block and no `vite-plus`, so nothing runs the generator, and
  the workspace the rung just placed carries a `typecheck` task pointing at a
  `tsconfig.app.json` that was never written:

  ```
  error TS5058: The specified path does not exist: 'tsconfig.app.json'.
  ```

  The placed workspace's `test` task is broken for the same reason, and reports it
  differently — it cannot resolve `@lcabrera/vite-config` or `vite-plus` from the
  root `vite.config.ts`, because only the root manifest declares them.

  `devkit init --upgrade` does not close this, and the reason is not that the
  binaries are missing: with `vp` and `devkit` both installed it still adds only
  `devkit:check` and `devkit:sync`. The workspace task block belongs to no rung of
  the gate-task table at all, so no set of installed binaries reaches it. Run
  `devkit create` into a scratch directory with this profile and copy the
  `scripts`, `devDependencies`, `engines` and `packageManager` fields out of its
  root `package.json` into yours, then install again; that one step fixes both
  tasks.

  Neither this nor the catalog case above is something the materialiser can express
  yet. Every precondition it understands is a claim about your config or your
  installed packages — never about another file in the same plan, and never about
  the root manifest, which is not one of the files it places.

  The root manifest is the one file the rung does not materialise, because it
  carries the repository's own name: its task block, engine band, package manager
  pin and dependencies are written by `create`, once, and are never rewritten
  afterwards. `init` leaves an existing repository's manifest alone, as it always
  has.

  An asset named `gitignore` now lands as `.gitignore`. A file spelled that way in
  the package is dropped from the tarball by the packer, so it reached nobody while
  reading, in a source checkout, exactly like one that shipped.

  `analyseClosure` takes a new optional `allowedPackages`: from this rung up a
  shipped file may import a package the tree it is emitted into declares, and such
  an import is no longer reported as an escape.

- 1510ddd: **Breaking, landing as a `minor` because this package is pre-1.0: the profile
  that placed the harness is now called `repo`, and `full` names a larger rung.**

  The profiles are a ladder of four rungs, each containing the one below it:
  `agent` (what an agent reads), `repo` (adds what CI and git run: the workflows,
  the hooks, the templates and `COMMANDS.md`), `monorepo` and `full`. `repo`
  places exactly what `full` placed before. `monorepo` and `full` are accepted,
  and in this version place what `repo` places; a run under either prints the
  line saying so, and the line goes away when the rung places a group of its own.

  A config with `"profile": "full"` still resolves, to the top rung, so nothing
  breaks and nothing different is materialised today. It will widen when the
  rungs above `repo` fill in. If the harness is what you wanted, set
  `"profile": "repo"`: that is the rename. No runtime notice singles the old name
  out beyond the placement line every rung above `repo` prints, because the name
  is still valid and its meaning is what changed.

  The `decisions` group, the ADR template and its home README, moves down to
  `agent`: a record template and the README describing its home are prose a
  directory holds, needing neither git nor a runner. A repository on `agent` that
  already holds its own copies of both sees them reported as `conflict` on the
  next `doctor`; acknowledge each with
  `devkit doctor --accept <path> --reason "<why>"`, or let `sync` place the seeds
  where the directory is empty.

  `PROFILE_LADDER`, `includesRung`, `rungPlacedAs` and `placementNotice` are new
  exports of `./config`; `PROFILES` now has four keys.

### Patch Changes

- 4744b8a: `create` writes the root manifest in the order the formatter sorts a manifest
  into, so the repository it leaves passes its own `format:check` before anything
  has been edited in it. The keys were previously written alphabetically, which
  made the first task a consumer runs fail on the file `create` had just written.

  The order cannot be delegated to the formatter — `create` runs before anything
  is installed in the target, so there is none there to call — and it is now
  stated in one place rather than emerging from object literals in two modules. A
  field with no place in it is refused rather than written somewhere.

## 0.3.0

### Minor Changes

- 9b58238: Make the ADR gate read the record rather than only its name.

  Every ADR now opens with a `---` block declaring `governs` — workspace directory
  names, or the single value `repository` when the decision constrains no one
  workspace — and `repo-verify-adrs` fails a record that omits it, names a
  workspace the roster does not answer to, or is missing `## Context`,
  `## Decision`, `## Consequences` or one of the two alternatives sections. A
  heading whose only content is a template prompt counts as missing. The gate does
  not judge what a section says, and its success line says so.

  `repo-verify-adrs --list --package <workspace>` prints the decisions governing
  one workspace, separated from the repository-wide ones it inherits.

  **Upgrading an existing decision home takes two commands, and the gate is red
  until you run them.** Every record already in the home predates the block, so on
  first run each one fails on `no metadata block` and on whichever sections it
  lacks. `repo-verify-adrs --adopt` writes the baseline once from exactly those
  failures, grandfathering them; `repo-verify-adrs --write` then regenerates the
  index. After that the gate is green, and only NEW records are held to the rules.
  `--adopt` refuses to overwrite a baseline that is already there, so running it
  blind either writes the first one or fails — it will not quietly replace yours.
  That is not a claim that nothing can grandfather afresh: deleting the file and
  adopting again is an ordinary thing to be able to do. What holds either way is
  the bound above.

  Records written before the block are grandfathered in that baseline rather than
  edited into shape. The gate guarantees one thing about it: the list
  may hold at most `maxEntries` entries, and every exemption beyond that count
  fails. A count rather than a number window, because a sequence has gaps and a
  record taking a retired number falls inside any window. `--write` only prunes,
  lowers the bound to what it kept, and refuses to rewrite a baseline that has
  already grown; it regenerates the indexes and then still fails on any record
  finding it cannot fix, so the command the gate names never reports a tree clean
  that a plain run rejects.

  It is not proof against an editor, and it exempts filenames rather than records:
  the list pins how many records escape the content rules, not which. A slot freed
  by classifying one record can be spent on another, and a record can be rewritten
  under a name already on the list without the list moving. Review the records'
  diffs alongside the register's. The path is `registers.adrContentBaseline`.

  `@lcabrera/devkit` ships the template carrying the block with generic
  placeholders, so a scaffolded record fails the gate until its author says what
  the decision governs.

### Patch Changes

- ad03a24: Make the published READMEs readable with only the installed package on disk.
  Every relative link that escaped the package directory is now the absolute URL
  the other READMEs already use, the two-package split states its reasoning
  instead of only citing the ADR that holds it, and the three references to files
  that travel in the repository but not in an install say so.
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

## 0.2.1

### Patch Changes

- 24d1643: The generated ADR index now says something true for the number of homes the
  repository actually declares.

  `adrHomes` defaults to **one**, and the index rendered a paragraph about "two of
  them" and "no two homes" regardless — not false, but vacuous, and it reads as
  though the reader has missed a second directory. The cross-home sentence is still
  rendered when several homes are declared, because that is where the invariant it
  states is load-bearing. A single-home index now carries the fact that is
  load-bearing there instead — and its limit: `nextFreeNumber` takes the highest
  number in use and adds one, so a gap is never filled and a retired number stays
  retired, **unless** the retired ADR was the highest, in which case the next one
  takes that number back. That exception is stated rather than glossed because the
  index is generated into repositories whose readers will act on it without
  re-deriving it (#974 is about closing the hole).

  `renderIndex` gains an optional `homeCount` option defaulting to the configured
  register, so every existing caller renders exactly as before.

  `@lcabrera/devkit`'s seeded `docs/decisions/README.md` is regenerated to match,
  so a freshly initialised repository's index does not fail its own `adr:verify` on
  the first run.

  The uniqueness sentence is also conditioned on `adrGrandfatheredDuplicates`. The
  duplicate check is home-agnostic, so a declared exemption lets one number name two
  ADRs inside a single home — a repository that declares one was being handed a
  generated page that contradicted its own directory.

- 6070e1f: The shipped `react-19` seed now teaches compiler-first memoization (not an
  absolute ban) and no inline `onClick={() =>`. It stays self-contained — project
  law is restated rather than linked — so a consumer repository gets no dead
  pointers.
- 0be6483: Shipped documentation names React Router rather than the major it is on.

  `@lcabrera/devkit`'s seeded `rules/routes-data.md`, `@lcabrera/ui`'s Form
  `ARCHITECTURE.md` and `INVENTORY.md`, and a `SelectField` comment all stated a
  major version as a present fact — as the shorthand `RR7` in most cases — and every
  one was a full major out of date, because the catalog has pinned the next one for
  some time.
  Nothing checks a version written into prose, which is why it went wrong quietly
  and why the wording is now the framework's name and its mode ("React Router
  framework mode"), which stays true across a major.

  A version still belongs in prose where it is a floor a reader must clear, such as
  the middleware reference's `requires v7.9.0+`; those are unchanged.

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

- 0596ec7: The shipped CI workflows can now install on every runner, not just two of five.

  A shipped workflow starts on an empty runner, and the install step named
  whatever `init` inferred — which is right in your terminal and wrong there. On
  GitHub's `ubuntu24` image, after `actions/setup-node`, only `npm` and `yarn` are
  on PATH. `pnpm` and `bun` are not, and neither is `vp`, which is the sharper
  case: it is a project dependency, so installing it is the step that was about to
  run. Every workflow failed at that step with `exit 127`.

  Two changes fix it:

  - **Every workflow now enables corepack** before installing, which supplies the
    package manager `packageManager` pins, at that exact version. This is
    unconditional and harmless where Node already ships the manager.
  - **A new optional `ci.setup`** in `devkit.config.json` carries the extra steps a
    runner needs that corepack cannot supply. `init` fills it in for vite-plus and
    bun — pinned to a commit sha — and leaves it out for everyone else, so most
    repositories never see the key.

  The value is YAML lines, indented into place wherever a workflow carries
  `{{ci.setup}}`. An absent value resolves to no steps rather than to a missing
  key, so no file is ever held back for it — but a `ci.setup` that is present and
  is not an array of strings now fails when the config is read, naming the entry,
  rather than resolving to no steps and taking the hook out of every workflow.

  **If you already ran `init`,** the upgrade path is now one command:

  ```bash
  devkit init --upgrade && devkit sync
  ```

  `--upgrade` gets past the already-initialised refusal and adds only what is
  missing — here, the `ci` block your runner needs — while keeping every command
  you corrected and every block another package owns. It reports which of your
  values it left alone, printing what it would have inferred beside them — which is
  how a bumped action sha reaches a consumer who keeps their own `ci` block.

  Use `--upgrade`, not `--force`. `--force` also gets past the refusal, but it
  rewrites the config from the current inference: it would re-guess the commands
  this same command told you to check and correct.

- 9b28dc6: The agent-setup materialiser is now a published package, `@lcabrera/devkit`.

  It copies one repository's agent setup — skills, path rules, subagent
  definitions and the contracts they bind to — into another, and reports what has
  diverged since. `devkit init` turns an empty repository into a working one;
  `devkit sync` takes an upstream update without discarding a local edit;
  `devkit doctor` reports the difference.

  ```bash
  npm install --save-dev @lcabrera/devkit
  npx devkit init --profile agent
  ```

  Two properties are worth knowing before you install it.

  **It ships `.mjs` and does not build.** The `exports` map names the source files
  directly, because an `.mjs` file loads from `node_modules` as it is. There is no
  `dist`, and nothing to build before you can read what you installed.

  **`@lcabrera/repo-standards` is an optional peer.** A skill can declare a `peer:`
  range in its frontmatter; `sync` refuses to materialise that skill when the
  declared peer is absent or out of range, and reports it rather than writing a
  file whose instructions would not resolve. Skills with no such declaration
  materialise regardless, so the peer is only needed for the ones that name it.
