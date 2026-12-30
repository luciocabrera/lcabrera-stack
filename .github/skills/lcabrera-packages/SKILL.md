---
name: lcabrera-packages
description: Install, upgrade and use the published @lcabrera/* packages (ui, api, server, utils, node and the repository toolchain) in an application that consumes them, and send a bug report or a feature request to the repository that publishes them. Use when adding or bumping an @lcabrera dependency, when an import from @lcabrera/ui or @lcabrera/server fails or a peer warning names one of them, when a component or helper lacks an option the application needs, or before writing a table, form, loader, SQL helper or login flow the packages may already ship. Not for editing the packages' own source.
user-invocable: true
---

# Working with the @lcabrera packages

Your application installs the `@lcabrera/*` packages from npm. They are
published from one repository, and the people and agents who maintain them
read that repository's issues and nothing else. This skill says how to install
and upgrade the packages, how to find what they already do before you write it
yourself, and how to ask for a change so that it gets built.

Other applications, and other agents, consume the same packages at the same
time. Their requests are released in waves together with yours, so the shape below
is what gets a request picked up rather than sent back for rewriting.

## The packages

Two product lines ship, split by who installs them. An application installs
the first line; a repository installs the second.

| Package                    | Runs in         | What it is for                                                                                     |
| -------------------------- | --------------- | -------------------------------------------------------------------------------------------------- |
| `@lcabrera/ui`             | browser and SSR | React components: the data table, forms, the app shell, charts, dialogs, notices, theme and tokens |
| `@lcabrera/api`            | browser and SSR | HTTP building blocks: the API base URL, validated JSON fetching, paged filter options              |
| `@lcabrera/server`         | Node only       | SQL builders, column filters, credentials, sessions, rate limiting, audit SQL, backups             |
| `@lcabrera/utils`          | anywhere        | pure helpers: formatters, comparisons, chart maths, errors                                         |
| `@lcabrera/node`           | Node only       | process lifecycle for a long-running service                                                       |
| `@lcabrera/devkit`         | repository      | the agent setup: skills, rules, templates, workflows, hooks, placed and kept in sync               |
| `@lcabrera/repo-standards` | repository      | the gates: commit, branch, pull request, issue, coordination and release checks, as commands       |
| `@lcabrera/vite-config`    | repository      | Vite, lint, format, pack and run configuration factories                                           |
| `@lcabrera/tsconfig`       | repository      | strict tsconfig factories and the generator that writes them                                       |
| `@lcabrera/eslint-plugin`  | repository      | the custom lint rules                                                                              |

Each package's README is its documentation, and it is installed with the
package: open the README inside the package's directory under your
`node_modules`. The `@lcabrera/ui` README has a section per use, from a table
given rows to a form that posts to its route; the `@lcabrera/server` README
lists every export. Read the installed copy, not a copy from memory: the
packages move weekly.

## Five rules

1. **The packages are read-only from here.** Never edit a file under
   `node_modules`, never copy a component or a helper out of a package to
   change it, never patch a package in an install hook. When a component
   cannot do what the application needs, that is a request (below), and the
   application carries the smallest local workaround until the release lands.
2. **`@lcabrera/ui` ships TypeScript source and compiles in your build, with
   StyleX.** It requires React, React Router in framework mode, StyleX and a
   Vite build; its README says what the bundler has to do under "Before you
   install", and lists the peers under "Peer dependencies". A repository
   without that stack was never a consumer of this package.
3. **The packages ship English and nothing of your application.** No text,
   brand, colour, route, path, environment variable or connection detail is
   built in. Texts come from `translations` or from props, styles from the
   tokens and `customStylex`, paths and connections from options. Your
   application owns its other languages and passes them in.
4. **`@lcabrera/server` owns no table.** It generates SQL and provides helpers
   that take your schema and table names; the application owns the migrations
   and runs them.
5. **Check the package before you build.** A table, a form control, a loader,
   a filter parser, a login check or a backup script that every application
   would write the same way belongs in a package, and several already are
   there. Writing it in the application is the last option, not the first.

## Before you write it yourself

1. Read the installed README's inventory section ("What's in it" in the ui
   README, "Exports" in the others) and the usage section nearest your need.
   A page is often covered whole, not only its parts. For a page whose document
   scrolls, the ui README has "A reading page: header, progress line and
   back-to-top button", and for a list that opens into a detail page, "A list
   item that grows into the page it opens". Shared interface state has its own
   skill, `store-pattern`.
2. List the public entry points. Everything importable is named in the
   package's `exports`, with no wildcard, so a path that is not listed does not
   resolve:

   ```bash
   npm view @lcabrera/ui exports
   ```

3. Check whether a newer version already ships it. Compare the installed
   version with the registry, and read the shipped `CHANGELOG.md` inside the
   package directory between the two:

   ```bash
   npm ls @lcabrera/ui
   npm view @lcabrera/ui version
   ```

4. Nothing covers it, or a component covers it except for one option: file a
   request as described under "Asking for a change", then write the smallest
   local version the application can live with.

## Building a list

The "Lists and Tables" section of the `react-components` rule is the standard
for a list, with the checklist to go through before you call one done. These are
the options of `@lcabrera/ui` that meet it. The README of the installed version
has the details and wins where the two differ.

- **Cards.** `layout='static'` with `compactLayout='cards'`. `compactBelow` sets
  the width, and `compact` on a column its place in the card. `cardFields` lists
  the fields instead, when a card needs another order, another label or a component
  of its own. `viewSwitchKey` lets the reader pick table, cards or both in the
  table's settings, and saves it. `quickActions` puts that choice in a small menu
  on the settings button. Under 480 pixels of its own width the table always shows
  cards. `TableRouteView` takes these too, for a list the server pages: it loads
  the next page as the reader scrolls. The virtual layout has no cards. It suits a
  list of thousands of rows, because the static layout keeps every loaded row in
  the document.
- **Row actions.** `rowActions` on a column with the key `actions`, which the
  table puts last: a function from the row to a list of actions, each with an
  `id`, a `label` and an `onSelect` or a `to`, and optionally an `icon`,
  `isDanger`, `isHidden` and a `disabledReason`. `rowLabel` on the same column names
  the row for a screen reader when the value that heads the card does not. One
  visible action is a button, two or more are the ⋮ menu, together with the items of
  `crud`. On a card the menu ends the title row and a single button is under the
  fields. In the virtual layout give the column a `width` that fits a single button.
  If the installed version has no `rowActions`, update `@lcabrera/ui` rather than
  draw buttons in `render`.
- **Row actions on a route.** `rowActions` is a function, so it is lost in loader
  data, and `TableRouteView` has no prop for it: the actions do not show, without an
  error. Call `useTableRoutePage` in the route's component and give its result to
  `TableLayout`, with the `actions` column added to `columnsState.columns` there. The
  README has the code under "Actions on a row". `crud` in the loader's `meta` works
  on `TableRouteView` as it is.
- **Long values.** A `render` or a `cell` renderer that shows the short form, and
  a `SidePanel` for the details. On `TableRouteView` use `cell` with
  `cellRenderers`, because `render` is a function too.
- **Sorting.** A `Table` given all its rows sorts them in memory, by the value
  under the column's `key` or by the column's `sortValue`, for example the word a
  code is shown as. A list the server pages sorts in its query, through
  `createTableRouteLoader` or your own loader, and `sortOrders` of
  `createTablePageReader` sorts a column there by a list of codes or a collation.
  `isSortable: false` marks a column the query cannot sort. A reader sorts from a
  header's label or its column menu, and with `sortMode='multiple'`, the default,
  each further column is added to the sort. A static table needs
  `features={{ columnMenu: true }}` before a reader can sort it, as a table and as
  cards.
- **Filters.** The table's own column filters. A static table needs
  `features={{ settings: true, toolbar: true }}` before a reader can reach them, as a
  table and as cards. For a search box above the rows, bind `quickFilters` to a text
  column, which may be hidden, instead of building a form; it needs none of those
  `features`. A `Table` given all its rows ignores accents in a text filter; a list
  the server pages does so with `ignoreAccents` of `createTablePageReader`, whose
  README names the index a big table needs. If the page keeps a filter form of its own, set `isFilterable: false`
  on the columns that form covers.
- **Empty values and alignment.** Give the row `null` or `undefined` for a
  missing value; an empty string sorts as text. The table shows nothing for a missing
  value. A `Table` given all its rows sorts it last in both directions, or first with
  `emptyValues: 'first'` on the column. A list the server pages does that only with
  `emptyValues` of `createTablePageReader`, whose README names the index it needs.
  A `boolean` column of the wide table shows an unticked box for it, the same as for
  `false`: where the two must differ, draw the cell yourself. `dataType` aligns a
  column, and `align` overrides it.

When the installed version cannot meet a point, look for it in a newer version,
then ask for it as described under "Asking for a change".

## Installing a package

Add the package with your package manager. Where the repository keeps its
`@lcabrera/*` ranges in a pnpm catalog, add the new range there and point the
manifest at the catalog, so every workspace moves together on the next upgrade.

Install the peers it declares, at a version inside the declared range:

```bash
npm view @lcabrera/ui peerDependencies
```

For `@lcabrera/ui`, do what its README says under "Before you install": the
build compiles the package's TypeScript from `node_modules` and runs the StyleX
plugin over it. The `./plugins` entry of `@lcabrera/vite-config` builds that plugin list.

Then run the install, the checks, the tests and the build, and read the peer
warnings the install prints. A warning naming an `@lcabrera` package means a
peer is outside its range; fix the range, do not silence the warning.

## Upgrading

Move every `@lcabrera/*` package in one change. The packages are released
together, and `@lcabrera/ui`, `@lcabrera/api` and `@lcabrera/server` share the
wire contract between the table and its server; a version of one with an older
version of another is a combination nothing tests.

Read each package's `CHANGELOG.md` from the installed version to the new one
before you install. A minor entry can rename a prop or change a default, and
the entry says what to change in the application. The upgrade pull request
carries only the upgrade and what the changelog entries require; a wider
migration, such as a lint rule that now fires everywhere, goes in its own pull
request stacked on it.

A version published less than a day ago is held back by pnpm's minimum release
age. While the range still admits an older version, the install resolves that
one without a word, so compare the lockfile with the version you asked for.
Once the manifest or the catalog names the new version and nothing older
satisfies it, pnpm installs it anyway and appends it to
`minimumReleaseAgeExclude` in the pnpm workspace file; commit that file with
the lockfile. Do not lift the delay with `pnpm_config_minimum_release_age=0`:
that also admits every young third-party version, the lockfile then pins them,
and the lockfile-bound install at the default age, which CI runs, refuses it
until they are a day old.

After a `@lcabrera/devkit` upgrade, run the `devkit:sync` task through your
repository's task runner, so the skills, rules and templates you have not
edited move with it, then the `devkit:check` task. A file you edited is kept
and reported on every run; accept the edit with
`devkit doctor --accept <path> --reason "<why>"` when it is deliberate. Then
fill in the configuration a newer version can infer, which leaves your values
alone:

```bash
npx --no -- devkit init --upgrade
```

Then run the check, the tests and the build. A failure
whose fix the changelog does not name is a report (below), with both versions
in it.

## Asking for a change

Every package answers to one issue tracker:

```bash
npm view @lcabrera/ui bugs
```

An issue there is the only channel. A note in the application's code, a
comment in a pull request of the application or a question in chat reaches
nobody who can change the package.

### Before you file

- Confirm the need on the latest published version, not on the installed one.
- Search open and closed issues for the same need. Another application's
  agent may have filed it this week; add your case as a comment there instead
  of opening a second issue:

  ```bash
  gh issue list --repo <owner>/<name> --state all --search "<words>"
  ```

  `<owner>/<name>` are the two path segments of the URL that command
  printed.

### Write it in the package's words

The maintainers build what the issue says, so an issue that says "the orders
page needs a reviewed tick box" gets sent back; "export a checkbox control with a
visible label tied to it" gets built. Leave out your application's name,
its column and route names, its brand and its texts. Describe the generic need
and the generic shape, with the configuration the package would need so that
no text, route or path is built in.

### The issue itself

The repository's issue template is required, and every section of it is filled
in; "None" and "Not a defect" are answers, a deleted heading is not. Fetch it:

```bash
gh api "repos/<owner>/<name>/contents/.github/ISSUE_TEMPLATE/standard_issue.md" -H "Accept: application/vnd.github.raw+json"
```

Title it as a Conventional Commit with the package's short name as the scope:
`feat(ui): export a checkbox control with a visible label`,
`fix(server): filter a timestamp column by whole days`.

A bug report carries the installed version, the smallest code that shows it,
what you expected, what happened, and whether the production build and the dev
server differ. A styling difference seen only on a dev server is measured on a
fresh server with an empty cache directory before it is reported as a package
bug.

A feature request carries the component or function, the prop or option and its
default, why the existing props do not cover the need, acceptance criteria a
test could check, and what the application does meanwhile.

One need per issue. Several related pieces go in one parent issue that lists
each piece, so the maintainers can order them into waves and release after
each.

### After you file

Do not wait for it. Write the smallest workaround outside the package, name
the issue in the pull request that adds it, and tell the person you work for
what you filed and where. The fix arrives as a new version on npm whose
changelog entry names the issue; the upgrade that takes it also removes the
workaround.

## When something fails

| What you see                                                                       | What to check                                                                                                                                                                                                                                                                                                    |
| ---------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Cannot find module `@lcabrera/ui/components/...`                                   | The subpath is not in `exports`. List them with `npm view @lcabrera/ui exports` and import from the one that holds it, or from the root barrel.                                                                                                                                                                  |
| A peer dependency warning naming an `@lcabrera` package                            | A peer is outside its range. `npm view <package> peerDependencies` prints the ranges; move the peer, not the package.                                                                                                                                                                                            |
| Styles missing on the first dev load, the production build is fine                 | The dev server found the source-compiled library mid-load and reloaded. Pre-bundle what the library imports: the application entries and the library component files in `optimizeDeps.entries`, StyleX and the compiler runtime in `optimizeDeps.include`. Check with an empty cache directory before reporting. |
| Type errors inside the installed `@lcabrera/ui` source                             | Your tsconfig compiles the package. It is written against the strict options the factories in `@lcabrera/tsconfig` emit; a looser set can fail inside it.                                                                                                                                                        |
| A `@lcabrera/repo-standards` gate fails on a commit, branch, pull request or issue | Read the message; it names the rule and the fix. Do not weaken or skip the gate. A gate that fires on something correct is a `fix(repo-standards)` report.                                                                                                                                                       |
| `devkit doctor` reports a file as modified                                         | You edited a shipped file. Keep the edit and accept it with a reason, or restore the file by deleting it and running the sync.                                                                                                                                                                                   |
| `EBADDEVENGINES` from an `npx` or `devkit` run                                     | The shell's Node differs from the version the repository pins. Use the pinned version, and run devkit through the `devkit:sync` and `devkit:check` tasks rather than bare.                                                                                                                                       |

## Never

- Edit, copy or fork a package's source to change it.
- Upgrade one `@lcabrera` package and leave the others.
- Leave a TODO, a chat message or a code comment where an issue is needed.
- Name your application, its routes, its columns or its texts in a request.
- Silence a peer warning, a lint finding or a gate instead of fixing the cause.
