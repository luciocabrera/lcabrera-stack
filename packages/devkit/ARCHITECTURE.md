# `@lcabrera/devkit` — architecture

Two capabilities that share nothing but a CLI: **measuring** whether a directory
can travel, and **moving** it into a consumer's tree.

## Modules

| Module                              | Responsibility                                                                                                                                                                   |
| ----------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `closure-extract.mjs`               | Pull references out of a file: markdown links, prose and command-line paths, shell commands, module imports.                                                                     |
| `closure-yaml.mjs`                  | Pull the actions, step scripts and secrets out of a workflow file. A narrow reader, not a parser. Pure.                                                                          |
| `closure-bins.mjs`                  | Pull out the executables a file invokes from the install's bin directory, named or bound to a variable. Pure.                                                                    |
| `closure-tasks.mjs`                 | Pull out the tasks a file runs through a package runner, and report the ones no shipped manifest task or command reference defines. Pure.                                        |
| `closure-skills.mjs`                | Pull out the skills a markdown file names, and report the ones no shipped file defines; map each file to the `app-files:` its skill declares. Pure.                              |
| `closure-classify.mjs`              | The one containment rule every resolver shares: does this reference travel? Pure.                                                                                                |
| `closure-artifacts.mjs`             | The escapes of the kinds that are not markdown — workflows, shell scripts and hooks, invoked executables, subagent definitions — and which of those resolvers read a file. Pure. |
| `closure.mjs`                       | Decide whether each reference escapes the directory being shipped, and name the files no resolver reads. Pure.                                                                   |
| `closure-exists.mjs`                | Whether a path a shipped file names is in the repository: on the disk and tracked by git, or on the disk alone where git tracks nothing.                                         |
| `closure-report.mjs`                | Walk a directory, run the analysis, render it.                                                                                                                                   |
| `config.mjs`                        | Resolve `devkit.config.json`, map an asset onto its destination, and answer both questions about a key. Pure.                                                                    |
| `ci-setup.mjs`                      | Render the consumer's extra CI steps into a shipped workflow, at the placeholder's own indentation. Pure.                                                                        |
| `frontmatter.mjs`                   | Read a shipped file's `requires:`, `peer:` and `app-files:` declarations, however they are spelled. Pure.                                                                        |
| `peer.mjs`                          | Resolve an installed peer's version, and decide whether it answers a declared range. Pure but for the resolution.                                                                |
| `manifest.mjs`                      | Hash files, and decide what happens to each on the next run. Pure.                                                                                                               |
| `tasks.mjs`                         | Merge the task block a consumer's manifest carries, one key at a time. Pure.                                                                                                     |
| `consumer-region.mjs`               | Split off, and put back, the part of a materialised file its consumer owns. Pure.                                                                                                |
| `accepted.mjs`                      | The record of which local edits the consumer said they meant, and what may go into it. Pure.                                                                                     |
| `retirement.mjs`                    | Decide which recorded files a run may retire, and refuse when a record or the asset set cannot be trusted.                                                                       |
| `sync.mjs`                          | Turn assets plus a manifest into a plan, layer acceptance over it, then apply it.                                                                                                |
| `init.mjs`                          | What `init` refuses, infers and wires, and when the run failed. Pure.                                                                                                            |
| `vite-tasks.mjs`                    | The tasks one package has in the graph `vp run --json` prints, from `run.tasks` and the manifest alike. Pure.                                                                    |
| `vite-tasks-read.mjs`               | Ask the Vite+ install a repository declares for that graph; no answer is no task.                                                                                                |
| `trunk.mjs`                         | Pick the branch `init` records as the trunk from the refs git has on disk. Pure but for the one git call.                                                                        |
| `skills-link.mjs`                   | Link the placed skills into the directory Claude Code reads, or say why it could not.                                                                                            |
| `command-materialise.mjs`           | The plan `sync`, `doctor` and `init` share, and the writer the latter two share.                                                                                                 |
| `command-init.mjs`                  | `init`'s filesystem half: read the repository, write the config and the tasks, apply the plan.                                                                                   |
| `command-closure.mjs`, `devkit.mjs` | The commands, and the dispatcher.                                                                                                                                                |

## Decisions worth not undoing

**The task block is merged, and a file is not.** A block is a map, so each key can
be judged on its own by the rule `classifyMaterialisation` already applies to a
file's content — which is why the manifest records a value per task beside a hash
per file. A prose seed has no such key, so it stays all-or-nothing: the two are
different problems, and this merge is not a first step towards merging markdown.

**A file may name a region its consumer owns, and the hash never covers it.** It
is one top-level YAML key the shipped file does not carry — the default `catalog`
in `pnpm-workspace.yaml`, where the package manager writes a dependency a
consumer adds — and the exact-version items of one list the shipped file fills
with name patterns only, `minimumReleaseAgeExclude`, where it writes a version
younger than its release age. `planSync` hashes the file without either, and
`applySync` puts the items back after the list's last line and appends the key
under what it writes, so neither write leaves the file `modified` and a later kit
revision still reaches it. It is a region rather than a merge: an edit to a
kit-owned entry is still `modified`
([ADR-126](../../docs/decisions/ADR-126-the-default-catalog-is-a-region-the-consumer-owns.md),
[ADR-168](../../docs/decisions/ADR-168-an-exact-version-release-age-exclusion-is-the-consumers.md)).

**The tasks are planned in groups, and every group goes through the one plan.**
A group carries whether this run may establish it — `init` wires the gate tasks,
`create` writes the blueprint's — and which of its commands do not resolve here,
which withholds a task from a manifest that does not already hold it. A group a
run may not establish reaches only a manifest that provably took it: a record, or
a key holding exactly the command this kit ships. Removal is the one judgement
that is not per group, because a record is proof of authorship wherever it came
from — so it is read against every name the package ships at any profile, and a
narrower profile does not read the wider rung's tasks as withdrawn. A second
route that only added is what left half the block unreachable before.

**Planning is pure and separate from writing**, so `doctor` predicts exactly what
`sync` would do. A doctor computing its answer by a different route than the
command it describes is worse than no doctor, because it is believed. The count
`--check` exits on is the whole plan — what a run would write and what it would
leave alone, over the files and the task block alike. Drop either half of either
and the report still names what it found and then exits zero, which is the one
outcome a drift gate must not produce.

**`init` is `sync` plus wiring, and shares its writer.** Both go through
`applyPlan`, rather than each applying its own plan. Written twice the two
drift, and the way that shows up is an `init` whose files a later `doctor` does
not recognise: a repository reporting drift on the day it was set up. What
`init` adds is the config, the gate tasks, the skills link, and a refusal to report success over
a repository it did not set up — a plan that placed nothing, or a file held back
for a command the consumer never configured.

**The existence check is injected, not performed.** A path written in prose
carries no convention saying what it is relative to: `packages/devkit/CLASSIFICATION.md` means the
repository root while `references/advanced.md` two lines later means the file's
own directory. Only which one is actually present separates them, so the caller
supplies that check and a token matching neither reading is left unreported
rather than guessed at. Guessing produced false positives indistinguishable from
real findings — a skill's own reference file reported as an escape.

**Containment is judged against the package, not the directory.** A shipped file
may point at anything the package also ships, wherever it lands. The alternative
— every directory self-sufficient — forces a shared contract document to be
copied into each skill that reads it, and then they drift.

**A declared requirement is checked by two different questions, on purpose.**
`sync` asks `hasConfigKey` — does _this_ consumer have that key, so should this
file be written into _their_ tree. `closure` asks `allowedConfigKeys` — is the
key even part of what `devkit.config.json` is for, so could _any_ consumer have
it. A key that resolves here and sits outside the config's key space passes the
first and fails the second, which is the case worth catching: it works in the
repository that wrote it and travels nowhere.

**An unsatisfiable declaration is one state, not two.** A missing config key and
an unanswered peer range have the same outcome — nothing written, nothing
recorded — so both are `unmet`, and only the _wording_ of the report differs.
Two states would be two ways for `sync` and `doctor` to say the same thing, and
the second one is where they drift apart.

**A peer's version is resolved once per plan, in `buildPlan`.** Both commands
read that one plan, so neither can see a version the other did not; resolving
per asset would also make a peer named by twenty files cost twenty lookups.
Resolution is from _this package's_ manifest, not the consumer's cwd, because a
peer is satisfied by the tree that installed the kit.

**Absence is not an error.** The gate runtime is an optional peer — a consumer
who wants the prose and none of the gates simply has not installed it — so
`installedPeerVersion` answers `undefined` rather than throwing, and the range
decision takes the version as an argument. That is what keeps the deciding half
pure and testable with nothing on disk. Ranges are evaluated by `semver`: a
hand-rolled comparator inside a compatibility gate fails silently in exactly the
way the gate exists to prevent.

**An acknowledged edit is keyed to the file's hash, and lives in its own file.**
Keying it to the path alone would be a permanent opt-out: every later edit to
that file silently unreported, which is the failure the manifest exists to catch.
Keying it to the on-disk hash costs nothing to maintain — a further edit
invalidates the entry by itself — and is why re-surfacing needs no command.
It is `.devkit-accepted.json` rather than a field in `.devkit-manifest.json`
because `sync` rewrites the manifest on every run through a reduce that knows
only about `files`, so a field beside it is one unrelated change to manifest
writing away from being dropped without a word.

**Acceptance is layered over the classification, not folded into it.**
`classifyMaterialisation` stays a function of three hashes, so the acceptance
record cannot change what `modified` means and a consumer who has acknowledged
nothing gets exactly the plan they got before — the same separation
`manifestAfter` already keeps from `planSync`. The relabelling happens in
`buildPlan`, which is what stops `sync` and `doctor` disagreeing about which
files are quiet — the same place, and for the same reason, a peer's version is
resolved once.

**A file's mode is decided by its group, not read off the shipped file.** A git
hook that is not executable is not a hook: git skips it without a word, which is
the same clean run as a hook that passed. The mode therefore has to survive the
journey, and the file's own mode does not — `pnpm pack` writes every entry
`0644`, so an installed copy of this package holds no executable file at all.
`isExecutableAsset` answers from the group directory in the asset's path, which
is inside the tarball and survives any packer; `readAssets` applies it, and every
entry carries the result, including a refused one, so nothing downstream has to
know which group a path came from.

This was the other way round, reading the bit with `statSync` in
`readFilesUnder`. That worked in this repository and in no installed copy:
`workspace:*` resolves the source directory, where the bit is set. Consumers
received hooks git silently skipped — a `commit-msg` accepted a message
violating every rule and the commit landed with exit 0. Only the packed-tarball
gate can see it, which is why that gate now asserts the mode and treats finding
no hooks at all as a finding.

The bit is set _after_ the write rather than passed to it, because
`writeFileSync`'s mode applies only when it creates the file: an update over a
file that had lost the bit would otherwise keep it lost for ever.

**Writing and setting the mode cover different sets, on purpose.** The mode is
corrected on every `isRecorded` entry, not every `isWritten` one, because a
`current` file has the package's exact bytes and may still have arrived without
its bit — from a tarball, a copy, or a clone on a filesystem that carries none.
Nothing else would put it back: the mode is not in the hash, so `sync` reports
everything up to date and `doctor` reports nothing while git skips the hook.
`isRecorded` is the right line because it is exactly the set whose content is
provably the package's; a `conflict` or a `modified` file belongs to the
consumer, and so does its mode.

**The closure gate measures the plan, and every profile.** The content it reads is
the plan's, not the copy on disk: they are the same file wherever this repository
materialises a group, and only the plan exists for a group it does not — the
scaffolding seeds, which this repository holds its own versions of and must never
overwrite. Reading from disk there would measure the repository's file and report
the seed as checked. Running it per profile catches the mistake profiles make
possible: a file in the small profile pointing at one only the wider profile
places resolves for a consumer who took everything and dangles for the one who
did not, so it can only be seen by checking the smaller set on its own.

**The application the monorepo rung places is an asset, not a thing `create`
writes.** The root manifest is written by `create` because it carries the
repository's own name; the application's carries nothing a consumer's tree
decides, so it ships verbatim and the manifest records its hash — which is what
lets `sync` update it and `doctor` report a local edit to it. The task block it
declares is what forces the split: a seed may not carry this repository's runner
word, so a manifest naming `vp` could not ship at all. Its tasks therefore name
binaries directly, and the tasks that do want the runner live in the Vite config
beside it, where the shipped-seed rule does not reach.

**Its `@lcabrera/*` ranges are floors bounded at the next major, never carets.**
Below 1.0.0 a caret admits no minor above the one it names, so `^0.7.0` excludes
`0.7.1`'s successor the day it is published and a repository created afterwards
resolves the older one — with nothing to report it, because the range stays
syntactically valid and every gate stays green. A range is checked here for
admitting the minor above its own floor, so writing a caret fails rather than
merely ages.

**It declares a route for every path the library it renders submits to, and
that set is not derivable from the application's own source.** The component
library persists a grid's state by submitting to one fixed path, from the sort,
the resize, the pin, the global preferences and the theme alike; the path is the
library's, not the application's, so nothing in the emitted tree mentions it
except the route that answers it. Leaving it undeclared costs no build error and
no failing type — the application serves, renders and then replaces its table
with an error boundary on the first interaction, because the router has nothing
to match the submission against. The route is therefore part of the rung rather
than an example a consumer adds, and what checks it is a test over the emitted
tree here plus one inside the application that submits through the library's own
hook and asserts the router answered.

**The grid it renders offers only what the read behind it answers.** Every
capability on the component library's column type defaults to on, so a column
that says nothing offers sorting and filtering and the grid draws the controls
for both. Neither is resolved in the browser. At the `monorepo` rung the page is
assembled from a module, so both would take a click and change nothing, and the
columns declare them off. At the `full` rung the loader hands both to a read
against Postgres, the columns declare neither flag, and the read accepts exactly
the columns the page declares
([ADR-121](../../docs/decisions/ADR-121-the-blueprint-offers-only-what-its-rung-delivers.md)).
What checks it is a test here that loads each rung's declarations rather than
reading the file as text, plus tests inside the application: at `monorepo` that
a rendered header announces no sort, and at `full` that the loader passes the
request's sort and filters to the read.

**The `full` rung replaces files of the rung below at the same path, retires
two, and adds the rest.** The command reference has to change with the task
block, because the consumer's `commands:verify` fails on a task it does not
document and on a documented task the tree does not have, so no one copy serves
both rungs. The application's manifest has to change because the seed needs the
driver and the database tests need the server package. Both copies are held by a
test to the lower rung's file plus exactly what the rung adds, so an edit to one
cannot leave the other behind. The page route is replaced the same way: its
column declarations, row type, loader, reader, view and route table move from a
module of rows to the database, and `RUNG_RETIREMENTS` removes the rows module
and the test of the reader that served them, which nothing at `full` imports. A
test here assembles the tree a `full` consumer receives and checks that every
route module it declares is placed, that none it places is undeclared, and that
no placed file imports a retired one. The database tasks join the blueprint's
task group rather than forming their own, so a tree that took the blueprint
gains them on its first run at `full`.

**The install hook is a seed this repository runs from the asset tree.** The
root `.pnpmfile.cjs` requires `assets/workspace/scripts/lib/eslint-typescript.cjs`
in place, the way `config.mjs` imports the shipped `hooks-path.mjs`, so the rules
pnpm applies here and the rules a consumer receives are one file. The hook itself
cannot be shared, because pnpm reads it at the root and it resolves its helper
relative to itself, so the root copy differs from `assets/workspace/.pnpmfile.cjs`
only in that `require` path. `scripts/pnpmfile-shipped.test.mjs` fails on any
other difference. It is temporary: when typescript-eslint and the plugins that
load the compiler API accept TypeScript 7
([typescript-eslint#10940](https://github.com/typescript-eslint/typescript-eslint/issues/10940)),
deleting the three assets and the root hook is the whole removal, because a
file no rung ships is retired by the next `sync`
([ADR-139](../../docs/decisions/ADR-139-typescript-7-everywhere-with-typescript-6-for-eslint.md)).

**A seed refers to its own directory relatively, so the layout is never
interpolated.** There is no `{{paths.*}}` placeholder and none is needed: the
register's README ships _into_ the register, so it links `tasks/_TEMPLATE.md`;
the close-claim workflow inspects the whole tree rather than the register
directory, because the step before it is the only thing that touched the
checkout. A second substitution namespace would need its own failure semantics —
every path key has a default, so it could never be `unresolved` the way a command
is — for a need no seed actually has.

## Assets

`assets/<group>/…` where the group name is the `paths` key that places it, so
adding a group is a data change rather than a code change. `root` is the group
that lands at the repository root, and every spelling of that — `.`, `""`, `./` —
resolves to a bare path, because the manifest key, the acceptance key and
closure's containment check are all string comparisons and one file must not
become two. The `/`-prefixed form is the one worth naming: `join` still writes it
where it belongs, so the only symptom is closure reporting the file as an escape
from a shipped set it is in.

A profile is a rung on a ladder of those groups, each rung holding the one
below it: `agent` is what an agent reads, `repo` adds what CI and git run,
`monorepo` adds the workspace, and `full` adds the database lane. Each gate task
names the rung it lands on, and one containment check answers both which groups
a profile places and which tasks it writes. A group named by a rung with no
`paths` entry is dropped from the plan without a word, which is why a test
asserts every grouped name is placed.
