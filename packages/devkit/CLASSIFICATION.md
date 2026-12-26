# What ships, what is parameterised, and what stays

The verdict for every harness file in this repository — every skill, path rule,
subagent definition, workflow, scaffolding seed, blueprint file and root script
— and the reason behind each one. A later reader must be able to tell
"considered and kept back" from "not looked at", which is why nothing here is
left off the table.

Three questions are answered per file, and none of them implies another:

1. **Does it ship**, and in what form — the ship verdict.
2. **Which rung** of the profile ladder it lands on.
3. **How it updates** once it has arrived — as a seed, or as code in a package.

The rosters are read from disk rather than from this file: `ls .github/skills`,
`ls .claude/rules`, `ls .claude/agents`, `ls .github/workflows`, and the
`scripts` block of the root `package.json`. A row here answering to no file is a
stale row; a file with no row has not been classified. That is the check to run
against this document, and it is the reason no count appears in it.

For the files the package ships, the check runs as a gate: `vp run
classification:verify` fails on a file under `assets/` that no row covers, and
on a row path that matches no file there. A row covers a shipped file through a
backticked path or glob in its first cell, written relative to `assets/` — `*`
stays within one directory, `**` spans any number. A row for a file named
differently in this repository gives both names, the repository's first and the
shipped path after an arrow.

## How these verdicts were reached

Not by grepping for this repository's names. A file can name nothing and still
depend on plenty — `epic` mentions no repository path and cannot run without
several files outside its own directory — so the instrument is a closure probe
that resolves references instead of counting mentions:

```bash
devkit closure .github/skills/epic .claude/rules .claude/agents
```

It reports four kinds of escape, because they fail differently for a consumer:
a **link** is a file they will not have, a **command** is a tool their shell may
not resolve, an **import** is a module their install will not provide, and a
**requires** is a config key outside what `devkit.config.json` is for, so no
consumer could set it. Re-run it rather than trusting this table's age; the
verdicts are judgements, the escapes underneath them are measurements.

Two things it deliberately does not treat as a dependency: a repository name
appearing in an example, and a path that is only named and resolves nowhere.
Both were false positives in earlier hand surveys. A path that `node`, `bash` or
`sh` is told to run is the exception: when it resolves nowhere it is reported as
**missing**, because a script the file runs is a dependency whether or not
anything still holds it.

Every reason below is derived from the file it names. A reason that only makes
sense by reading the row above it is a defect, not a shorthand: it hides which
files were opened, and the promise at the top of this document is that a reader
can tell those apart.

The second instrument is `vp run usage:report`, which says how the harness is
actually used here. It never settles a verdict on its own — see
[Zero usage](#zero-usage) for what a zero is allowed to mean.

## Ship verdicts

| Verdict           | Meaning                                                                                                                                                   |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **portable**      | Ships as it stands. Its closure is empty, or the only escapes are tools every consumer has.                                                               |
| **parameterise**  | Ships once its escapes become one of the three allowed forms — a file that travels with it, a bin from a declared peer, or a key in `devkit.config.json`. |
| **repo-specific** | Does not ship. It describes something true only here.                                                                                                     |
| **blocked**       | Would ship, but its runtime is not published. Distinct from repo-specific: the verdict is about availability, not fit.                                    |

## The profile ladder

The rungs are `agent`, `repo`, `monorepo` and `full`, each strictly containing
the one below and each falsifiable by one gate (#1073). What each rung hands a
file, and may be assumed by anything placed there:

| Rung       | What is present                                                                              |
| ---------- | -------------------------------------------------------------------------------------------- |
| `agent`    | A directory of files an agent reads. No git, no code host, no manifest, no runner.           |
| `repo`     | Adds git, a code host with CI, one package manifest and a task runner. One package.          |
| `monorepo` | Adds workspaces: several packages, a catalog, task fan-out, gates that read across packages. |
| `full`     | Adds the application and its database.                                                       |

All four rungs are accepted. `PROFILES` in
`packages/devkit/scripts/config.mjs` is derived from the ladder, `withProfile`
refuses any other name, and each gate task in `init.mjs` names the rung it lands
on. Every rung places a group of its own: `full` adds the database lane, and
`db:up`, `db:down`, `db:status` and `db:seed` are tagged to it in `workspace.mjs`.
Where two held groups map onto one path, the
higher rung's file is the one placed, and a recorded file no rung ships any
more, or one a held rung declares it retires, is retired
([ADR-127](../../docs/decisions/ADR-127-a-higher-rung-supersedes-a-lower-rungs-file.md)).
The `decisions` group sits at
`agent`, where both `decisions/*` seeds are classified below: a record template
and its home README are prose a directory holds, and neither needs git or a
runner.

The task rows below and `GATE_TASKS` in `init.mjs` have not converged.
`branch:verify`, `commit:verify`, `coordination:verify`, `coordination:close`
and `devkit:check` are tagged `agent` in the code, so a run under that profile
writes them; the rows below place them at `repo`. Where the two disagree the
code is what a run does today, and the table is the placement a later issue
executes.

**The sorting rule: a file lands on the lowest rung whose preconditions it can
assume.** Ask what it would do with only the rung below. If it still does its
whole job, it belongs lower. A workflow needing a pnpm workspace is `monorepo`,
not `repo`; a skill needing a database is `full`.

Three corollaries, each of which decided rows below.

**Nothing executable lands on `agent`.** That rung places prose. There is no
runner to invoke a bin and no gate to fail, so a verifier starts at `repo` even
when the register it reads is placed at `agent`. The ADR template is `agent`;
`adr:verify` is `repo`. `init.mjs` does not hold to this yet: the verifier rows
named under the ladder are tagged `agent` there.

**Publishing is a flag on `monorepo`, not a rung.** A bootstrapped repository is
a leaf by default — no changesets, no release workflow, no API-surface gate, no
`publish:verify` at any rung. That is settled on #1073 and is not re-decided
here. Release and publishing assets therefore land on no rung, and the reason
column says so rather than parking them at `full`.

**An asset bound to an external account or a hosted board is not a rung
question.** Credentials and project keys do not become available further up the
ladder, so those files do not ship at any rung.

A `—` in the profile column means the file lands on no rung. On a **portable**
row it does not mean the file stays behind: it arrives with the publishing flag
instead of at a rung, its update path is recorded like any other shipping row's,
and only a `—` in the update column means "does not ship". For a **blocked** row
the rung is recorded, and the ship verdict carries the blocker.

## Seed or package

The second axis: how a file that ships stays current. The criterion and its two
corollaries are
[ADR-109](../../docs/decisions/ADR-109-decide-a-shipped-files-update-path-by-who-may-edit-it.md).

| Update      | Meaning                                                                                                              |
| ----------- | -------------------------------------------------------------------------------------------------------------------- |
| **seed**    | Materialised once. `sync` reports a local edit and keeps it (ADR-081). Divergence from upstream is the point.        |
| **package** | Resolved from `node_modules` and moved only by a version bump. A local edit is not merged because it is not allowed. |
| **—**       | Does not ship, so the question does not arise.                                                                       |

**The sorting rule: ask who may edit it after it arrives.** Prose a consumer is
meant to adapt is a seed. Code that decides pass or fail is a package. The test
that separates the two is a question about failure — a consumer edits this file
and the edit is wrong, who finds out? If the answer is "nobody, and the run goes
green anyway", it is a package.

**A path-discovered file is a seed by necessity, and necessity is not
permission.** Git finds a hook at `.git/hooks/`, GitHub finds a workflow at
`.github/workflows/`, an agent finds a skill at `.github/skills/`. Every one of
those is `seed` in the tables below. A path-discovered file that **runs** — a
hook, a workflow — is a shell invoking a package bin, and carries no decision of
its own. One that is **read** — a skill, a rule, a template — is a seed carrying
its own content, and adapting it is what the consumer is for.

**A root script is a package; the manifest line that names it is a seed.** So a
task whose whole body is a tool invocation or a workspace fan-out — `format:all`,
`test:ci` — is `seed`, because the line is the whole artifact and the consumer
owns which gates their chain runs. A task naming a verifier is `package`.

## Hard and soft dependencies

A third, independent reading of the same rows. It is **not** a verdict and does
not split `parameterise`: hard-vs-soft never decides whether something ships,
only how strictly `sync` enforces it once shipped.

| Dependency | Meaning                                                                                                                            |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| **hard**   | Its output is _wrong_ without the config, not merely generic — it names a file nobody named, or runs a step nobody defined.        |
| **soft**   | It degrades gracefully. Something reads as generic that could have been specific, and every instruction in it is still followable. |
| —          | Not a `parameterise` row, so the question does not arise: it either needs no config at all, or does not ship.                      |

A **hard** row is the one that earns a `requires:` declaration in its
frontmatter, which is what makes `sync` refuse to write it into a consumer who
cannot satisfy it. Adding those declarations is each skill's own
parameterisation, not this table's job — the table says which rows will need one.

## What a shipped file may not contain

A verdict answers whether something _fits_ a consumer. This answers what it may
say once it does, and it is the constraint the `parameterise` reasons above keep
invoking.

**A shipped file may not cite a record internal to building this toolchain.** No
ADR number, no issue or pull request number, no `docs/decisions/` or
`docs/product/` path, no link into this repository's history. A bootstrapped
project has none of those records and never will. It writes its own, which is why
the ADR and coordination registers ship as an empty template plus a README rather
than as this repository's contents.

The distinction is between a register and its entries. The register scaffolding
travels. The entries are this repository's reasoning about its own construction,
and to a consumer they are dead links wearing the authority of a citation.

This document is not one of those files. It is excluded from the package's
`files` list, stays in the source repository, and therefore cites ADRs and issue
numbers freely.

Half of the rule is gated and half is not, and the split is worth knowing before
trusting a green run. `devkit closure` catches a citation written as a **link**,
because the target resolves outside the shipped set. It does not catch a citation
written as **prose**: "the hierarchy decided in ADR-054" and "the rationale in
#962" have no path to resolve, so nothing looks at them. `seeds:verify` catches
neither, because it forbids a seed naming this repository's identity — its slug,
owner, workspaces, secrets and task runner — and a record number is none of
those.

So an unlinked citation reports exactly the clean pass a file citing nothing
reports. That is the half held by review, and it is the half a writer reaches for
naturally, because prose citations read better than links.

## Skills

Every skill that ships is prose an agent reads at a discovered path, so every
shipping row is `seed`. The executable half a skill drives — a convention spec, a
report producer — is classified with the root scripts below.

| Skill                                                                   | Profile | Update | Verdict           | Dependency | Reason                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| ----------------------------------------------------------------------- | ------- | ------ | ----------------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `codebase-explorer` → `skills/codebase-explorer/**`                     | `agent` | seed   | **portable**      | —          | Closure is empty. Investigation procedure with no repository in it, and no runner behind it.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `lcabrera-packages` → `skills/lcabrera-packages/**`                     | `agent` | seed   | **portable**      | —          | Closure is empty: the only commands it runs are `npm`, `npx`, `gh` and the two devkit tasks the `agent` rung wires, and the paths it names are inside a consumer's `node_modules`. It names the published packages by their registry names, which `seeds:verify` allows in every seed (ADR-167), and nothing of this repository: the issue tracker is read from the installed manifest's `bugs` field, and the issue template is fetched from the repository that field names. It lands at `agent` because a consumer of the packages at any rung needs it, and consumers of the packages sit at the `agent` and `repo` rungs. |
| `store-pattern` → `skills/store-pattern/**`                             | `agent` | seed   | **portable**      | —          | Closure is empty: it runs no command and names no path outside an application's own `src/contexts` folder. It names `@lcabrera/ui/hooks` and the exports it teaches, which `seeds:verify` allows in every seed (ADR-167). It lands at `agent` because an application at any rung holds shared UI state, and the Table-internal companion skill stays in this repository.                                                                                                                                                                                                                                                       |
| `react-19` → `skills/react-19/**`                                       | `agent` | seed   | **portable**      | —          | Closure is empty. React 19 and compiler patterns, framework-level throughout. Prose only, so it needs no rung above `agent` even though React arrives at `full`.                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `react-router-framework-mode` → `skills/react-router-framework-mode/**` | `agent` | seed   | **portable**      | —          | Closure is empty, and nothing in it names this repository — the reference material is React Router's own documentation. It carried one example citing this repo's app manifest until that example was generalised.                                                                                                                                                                                                                                                                                                                                                                                                             |
| `worktree-housekeeping` → `skills/worktree-housekeeping/**`             | `agent` | seed   | **portable**      | —          | Closure is empty: it runs git, `gh` and the gate runtime's `repo-housekeeping-prune` bin, and names no repository. It lands with the skills group at `agent`, where a tree without the gate runtime or a linked worktree has nothing for it to act on. Without `gh` or Docker the bin keeps what needs them and says why.                                                                                                                                                                                                                                                                                                      |
| `typescript-api-engineering`                                            | `agent` | seed   | **parameterise**  | **soft**   | Already split into a generic half and a project half — the shape everything else is being moved toward. The generic half ships; the project half stays.                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `unslop`                                                                | `agent` | seed   | **parameterise**  | **hard**   | The three levels and the calibration procedure are general. Its voice files are not: `repo-voice.md` is derived from this repository's own prose, and `style-profile.md` quotes the maintainer directly and must never ship. Step 1 mandates reading a voice file, so a consumer needs one generated from theirs before the skill runs at all.                                                                                                                                                                                                                                                                                 |
| `product-requirement`                                                   | `agent` | seed   | **parameterise**  | **hard**   | The register discipline travels: one file per requirement, a declared state, acceptance a machine can decide. The register it drives does not. A consumer has no `docs/product/`, so the README, the vision page and the requirement template ship as seeds the way the ADR and coordination registers do, and the named examples become generic ones.                                                                                                                                                                                                                                                                         |
| `epic`                                                                  | `repo`  | seed   | **parameterise**  | **hard**   | Drives issues, branches and pull requests, so it assumes a code host. Needs its orchestration contract, the coordination README and both subagent definitions — all of which ship with it. Its reference to the root agent document becomes a config key, since a consumer's is named by them.                                                                                                                                                                                                                                                                                                                                 |
| `refactor-verified`                                                     | `repo`  | seed   | **parameterise**  | **soft**   | Reads an issue, branches, and opens and edits a pull request, so it assumes a code host. Two contract documents travel with it, and it dispatches `commit-and-pr` and `quality-gate-workflow`, which ship alongside.                                                                                                                                                                                                                                                                                                                                                                                                           |
| `commit-and-pr`                                                         | `repo`  | seed   | **parameterise**  | **hard**   | Commits, branches and pull requests are `repo`-rung facts. The convention it enforces is executable and lives in the gate runtime; the PR and issue templates it checks against ship as seeds. Until both land it materialises but cannot run.                                                                                                                                                                                                                                                                                                                                                                                 |
| `quality-gate-workflow`                                                 | `repo`  | seed   | **parameterise**  | **hard**   | The stage order is portable and every stage names a task through the command map, which a single-package repository can answer. Its React Doctor and Biome references are this repo's analysers and drop out.                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `health-swarm`                                                          | `repo`  | seed   | **parameterise**  | **hard**   | The scout charters are general and scan a tree, not a workspace. The traps, report locations and helper scripts they cite are this repository's. The heaviest of the parameterise set, and worth doing after the lighter ones prove the config surface.                                                                                                                                                                                                                                                                                                                                                                        |
| `table-stores`                                                          | —       | —      | **repo-specific** | —          | The Table system's own store split. Its references point into the live Table implementation, which a consumer does not have; the pattern they apply ships as `store-pattern`.                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `lint-toolchain`                                                        | —       | —      | **repo-specific** | —          | It documents _this_ repository's analyser topology: which of four engines owns which rule, the suppressions register, the Sonar wiring. Useful to read, false everywhere else.                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `releasing`                                                             | —       | —      | **repo-specific** | —          | The Changesets flow, the publish gates and the label taxonomy of the `@lcabrera/*` packages specifically. Independently off the ladder: publishing is a flag on `monorepo`, not a rung.                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `false-positive`                                                        | —       | —      | **repo-specific** | —          | It opens a numbered case in this repository's adjudication history and seats this repository's panel through its own agent definitions and tasks, the `adjudicate` rows below.                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `linter-checker`                                                        | `repo`  | seed   | **blocked**       | —          | Runs `vp run lint:report`, a root repository task. Ships at `repo` the day that task has a home a consumer can install.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `fallow-code-checker`                                                   | `repo`  | seed   | **blocked**       | —          | Runs `vp run fallow:report` and reads the root `.fallowrc.json`; also coverage-merge from the repository root. The analyser itself works on one package, so the rung is `repo`, not `monorepo`.                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `code-smell-checker`                                                    | `repo`  | seed   | **parameterise**  | **soft**   | Names no task and runs nothing. Every escape is a link into `code-smell-shared/`, which ships alongside — the same shape as `refactor-verified`, and the reason the row is not `portable`. `repo` rather than `agent` because it scopes to a pull request's changed files and reads lint, type-check and test signals.                                                                                                                                                                                                                                                                                                         |
| `code-smell-zen`                                                        | `repo`  | seed   | **parameterise**  | **soft**   | Step 1 runs a script that ships in its own `scripts/`, and that script needs git and a base branch — which is what puts the row at `repo`. Its other escapes are the same links into `code-smell-shared/`.                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `code-smell-shared`                                                     | `repo`  | seed   | **parameterise**  | **soft**   | The report contract the two `code-smell` skills read; it ships if and when they do. Its README cites an ADR and its quick reference names this repository's task runner in a verification cell, and both drop to generic prose. It carries no `SKILL.md` and is an allowlisted support directory, which is why no usage measurement names it.                                                                                                                                                                                                                                                                                  |

Reading the **hard** rows: `epic` names the consumer's root agent document
through config, so without it an orchestrator is told to read a file nobody
named. `commit-and-pr` and `quality-gate-workflow` each drive the toolchain, and
a gate procedure whose stages resolve to nothing reports a clean pass that means
nothing. `health-swarm`'s scouts write to report locations that come from config;
unset, a scout produces its findings nowhere. Every **soft** row loses
specificity and keeps every instruction followable.

The blocked rows are one decision, not one per row: `linter-checker` and
`fallow-code-checker` each open by running a task defined in this repository's
root manifest, which a consumer installing the skill would not have. The
root-script table below records where `lint:report` and `fallow:report` land,
which is what discharging the blocker costs.

The `code-smell` rows carried that verdict too, and the closure probe took it off
them. ADR-081 blocked them alongside the analyser skills, on a private scanner
runtime; [ADR-091](../../docs/decisions/ADR-091-retire-the-scan-report-pipeline.md)
retired it and moved the report contract in beside the skills. That left the
analyser skills standing on root tasks and left the `code-smell` skills naming no
task at all — `code-smell-zen` runs a script from its own `scripts/`,
`code-smell-checker` runs nothing — while the rows kept the old reason. Re-run
the probe over them rather than trusting this paragraph's age.

## Path rules

Every path rule is prose loaded by glob from `.claude/rules/`, so every row
that ships is `seed`. Nothing invokes a rule; where one names a command, that command is an
escape the row accounts for.

| Rule                                                | Profile    | Update | Verdict           | Dependency | Reason                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| --------------------------------------------------- | ---------- | ------ | ----------------- | ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `routes-data.md` → `rules/routes-data.md`           | `agent`    | seed   | **portable**      | —          | Loader/action data flow, framework-level. Portable since #860 rewrote its examples to name the concept; before that its closure was empty and it was still not portable.                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `typescript.md` → `rules/typescript.md`             | `agent`    | seed   | **portable**      | —          | The standards are general. Its ADR links, the benchmark script, the per-package self-import table and the gate names moved to `repository-code.md`, which stays here. The lint rules it names are in `@lcabrera/eslint-plugin`, and each sentence holds where that plugin is not installed.                                                                                                                                                                                                                                                                                                              |
| `testing.md` → `rules/testing.md`                   | `agent`    | seed   | **portable**      | —          | The import convention is stated for a repository that runs on Vite+ and hands any other to its own runner, so it needs no config key. The mock-store and temp-directory helpers and the end-to-end grid helpers moved to `repository-code.md`.                                                                                                                                                                                                                                                                                                                                                           |
| `react-components.md` → `rules/react-components.md` | `agent`    | seed   | **portable**      | —          | The component conventions travel. The inventory paths, `PATTERNS.md` and the named exemplars moved to `repository-code.md`; the tokens it imports are ones `@lcabrera/ui` exports, and the skills it names ship at the same rung.                                                                                                                                                                                                                                                                                                                                                                        |
| `scripts.md`                                        | `agent`    | seed   | **parameterise**  | **soft**   | The structure, purity and size standards are general. The exemplar script it names and the size baseline it points at are this repository's, and the gate enforcing the ceiling moves to the gate runtime package.                                                                                                                                                                                                                                                                                                                                                                                       |
| `package-rationale.md`                              | `monorepo` | seed   | **parameterise**  | **soft**   | Its globs are `packages/**`, `.changeset/**` and `docs/decisions/**`. The first needs workspaces and the second a changeset flow, which is the publishing flag on `monorepo`. The third resolves as low as `agent`, where the decision seeds land, but the rule binds a record only where it justifies a published package, and below that flag there is none. The rule itself — a package's rationale in the package's own vocabulary — holds anywhere; the scope name, the suppressions command, the ADR citation, the abstraction guide it links and `package-refs:verify` drop out or become config. |
| `repository-code.md`                                | —          | —      | **repo-specific** | —          | The half of the TypeScript, React and testing standards that names this repository: its exemplars, gates, helpers and records. It exists so the other three can ship unchanged.                                                                                                                                                                                                                                                                                                                                                                                                                          |

The **soft** rows lose a citation or a pointer.

`package-rationale.md` is the row this pass added, and it is worth saying why it
was missing rather than only that it now exists: the earlier pass enumerated the
rules by hand, and a rule added afterwards joined no table. That is the failure
the disk-read instruction at the top of this document exists to prevent.

`routes-data.md` is worth reading as a warning about the instrument. It earned
**portable** on an empty closure, and an empty closure is a true answer to the
wrong question: the probe resolves links, fenced commands and inline paths, and
a package name written in prose is none of the three. The rule named this
repository's UI and server packages in four sentences and read clean anyway
(#860). A verdict of portable now needs the seed gate to agree, since that one
reads words rather than structure.

## Subagent definitions

Discovered by path from `.claude/agents/`, so every row is `seed`.

| Definition           | Profile | Update | Verdict          | Dependency | Reason                                                                                                                                                                                                                                                                 |
| -------------------- | ------- | ------ | ---------------- | ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `architecture-guard` | `agent` | seed   | **parameterise** | **hard**   | Reads inventories and architecture documents and writes a finding. Its tool grant is `Read`, `Glob` and `Grep`, so the one command its prose names is one it cannot run — `agent` carries it, and the paths it reads are config.                                       |
| `refactor-builder`   | `repo`  | seed   | **parameterise** | **hard**   | Claims work, branches and pushes, so it assumes a code host. Its remaining escapes are toolchain commands the command map answers, plus the `package-rationale` rule, which ships with the path rules.                                                                 |
| `refactor-verifier`  | `repo`  | seed   | **parameterise** | **hard**   | Reads a pull request and posts its findings back, and reverts a planted violation with git — a code host, and nothing above it. It never commits or pushes. It certifies against two contract documents and the `package-rationale` rule, all of which ship alongside. |
| `quality-gate`       | `repo`  | seed   | **parameterise** | **hard**   | Its own text sends it to `quality-gate-workflow/SKILL.md` for the stage order, so it needs whatever that skill needs and moves when it does.                                                                                                                           |
| `fallow-scan`        | `repo`  | seed   | **blocked**      | —          | Its own text sends it to `fallow-code-checker/SKILL.md`, whose first instruction runs the task that skill is blocked on. Same rung for the same reason.                                                                                                                |

Every **parameterise** row here is hard, and for one reason: a subagent
definition is executed, not read. Its commands and the paths it reads are its
whole input, so an unanswered one leaves an agent that runs and reports without
having examined anything — which reads exactly like a pass.

## Workflows

Every workflow is discovered by path from `.github/workflows/`, so every shipping
row is `seed` — a shell whose steps invoke the gate runtime's bins, the
consumer's command map, or nothing but the bootstrap those two need. None of them
may carry a decision of its own.

Rows are named by the file in this repository. A shipping row adds the seed's
path under `assets/` after an arrow, and where that name differs, the reason
says so too.

| Workflow                                                      | Profile | Update | Verdict           | Dependency | Reason                                                                                                                                                                                                                                                                                                                                                                          |
| ------------------------------------------------------------- | ------- | ------ | ----------------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pr-standards.yml` → `workflows/pr-standards.yml`             | `repo`  | seed   | **parameterise**  | **hard**   | The procedure is the gate runtime's; the install step is the consumer's. Refused outright without `commands.install`, since a workflow that cannot install cannot check anything.                                                                                                                                                                                               |
| `issue-standards.yml` → `workflows/issue-standards.yml`       | `repo`  | seed   | **parameterise**  | **hard**   | One step — `repo-verify-issue` over the issue body the event carries — and the consumer's install before it.                                                                                                                                                                                                                                                                    |
| `coordination-close.yml` → `workflows/coordination-close.yml` | `repo`  | seed   | **parameterise**  | **hard**   | Deletes the task file a merged pull request claimed. The register's location comes from the runtime's own config, so the workflow never repeats it.                                                                                                                                                                                                                             |
| `deps-audit.yml` → `workflows/dependency-audit.yml`           | `repo`  | seed   | **parameterise**  | **hard**   | Ships as `workflows/dependency-audit.yml`. The audit command is the consumer's; filing the finding as an issue against the seeded template is not.                                                                                                                                                                                                                              |
| `check-safe.yml` → `workflows/check.yml`                      | `repo`  | seed   | **parameterise**  | **hard**   | Ships as `workflows/check.yml` — format, lint, types and tests from the command map, registers and decisions from the runtime. The rest of this file is this repository's own gate and stays.                                                                                                                                                                                   |
| `add-to-project.yml`                                          | —       | —      | **repo-specific** | —          | Adds an issue to this repository's planning board, named by a repository variable and reached with a personal access token.                                                                                                                                                                                                                                                     |
| `project-status.yml`                                          | —       | —      | **repo-specific** | —          | Moves the cards on that board's Status column. The owner and the board number are written into the file, and the token is the same one.                                                                                                                                                                                                                                         |
| `labeler.yml`                                                 | —       | —      | **repo-specific** | —          | Applies labels computed from `scripts/lib/labels.mjs`, this repository's taxonomy, after re-syncing it.                                                                                                                                                                                                                                                                         |
| `sync-labels.yml`                                             | —       | —      | **repo-specific** | —          | Writes that same taxonomy file back to the code host, and triggers on the manifests it is derived from.                                                                                                                                                                                                                                                                         |
| `claude-review.yml`                                           | —       | —      | **repo-specific** | —          | Runs a hosted reviewer under `CLAUDE_CODE_OAUTH_TOKEN` and a reviewer app's key. Credentials do not arrive further up the ladder, and a job that skips every step without them reports success to a consumer who has nothing working.                                                                                                                                           |
| `grok-review.yml`                                             | —       | —      | **repo-specific** | —          | Runs a catalog reviewer under `XAI_API_KEY` and a second reviewer app's key. Same reason as `claude-review.yml`: credentials do not travel, and a job that skipped every step without them would report success to a consumer who has nothing working.                                                                                                                          |
| `grok-pr-review.yml`                                          | —       | —      | **repo-specific** | —          | Runs a subscription reviewer from `GROK_AUTH_JSON`, a Grok Build session. The CLI is pinned by version and digest in this file. The session does not travel. Same reason as `grok-review.yml`.                                                                                                                                                                                  |
| `copilot-review-gate.yml`                                     | —       | —      | **repo-specific** | —          | Publishes a status that is green only while a named review bot's newest review matches the head. It needs no secret — what does not travel is the accepted-reviewer roster in `scripts/lib/copilot-review.mjs` and the ruleset that requires the status.                                                                                                                        |
| `copilot-setup-steps.yml`                                     | `repo`  | seed   | **parameterise**  | **hard**   | Provisions a coding agent's container: checkout, toolchain setup, install, and nothing else. It holds no secret and gates nothing, so its whole body is the bootstrap `check.yml` already parameterises. The job name is the code host's contract with that agent and is not a consumer's to choose.                                                                            |
| `agent-review-verdict.yml`                                    | —       | —      | **repo-specific** | —          | Validates a posted verdict against `docs/agents/agent-review-contract.md`, which does not ship. The automatic token is all it needs, so the contract is what keeps it here, not a credential.                                                                                                                                                                                   |
| `review-gate-reconcile.yml`                                   | —       | —      | **repo-specific** | —          | Republishes the statuses the two gates above own, and files its own failures as an issue against this repository's label taxonomy. It holds no secret either; it cannot travel further than they do.                                                                                                                                                                            |
| `sonar-issue-gate.yml`                                        | —       | —      | **repo-specific** | —          | Bound to an external account and its project key. A seed carrying it is a workflow that fails on its first run.                                                                                                                                                                                                                                                                 |
| `lighthouse.yml`                                              | —       | —      | **repo-specific** | —          | Path-scoped to the example application and built around it: that app's build, its serve entry and port, its report directory, and the threshold config and score checker that live inside it. It needs no credential and no deployment — it serves the build itself — but nothing in it is a gate-runtime bin, and removing the application's own audit leaves nothing to seed. |
| `secret-scan.yml`                                             | —       | —      | **repo-specific** | —          | Configured against this repository's scanner and its allowlist.                                                                                                                                                                                                                                                                                                                 |
| `validate-skills.yml`                                         | —       | —      | **repo-specific** | —          | Checks the skills **this** repository authors, against its own layout. A consumer's skills are the ones it materialised, and the manifest already reports those.                                                                                                                                                                                                                |
| `release.yml`                                                 | —       | —      | **repo-specific** | —          | Publishing is a flag on `monorepo`, not a rung, and a bootstrapped repository is a leaf by default (#1073).                                                                                                                                                                                                                                                                     |
| `release-audit.yml`                                           | —       | —      | **repo-specific** | —          | Audits daily what the registry actually serves and files the drift as an issue. Publishing is a flag, so there is no published manifest to audit.                                                                                                                                                                                                                               |
| `changelog.yml`                                               | —       | —      | **repo-specific** | —          | Its only trigger is a pushed `v*` tag, and it turns that tag's commit range into release notes. A leaf repository has no release flow to tag.                                                                                                                                                                                                                                   |

Every shipping row is **parameterise**, and every one is **hard**. A workflow is
executed rather than read, so a step whose command is unset installs nothing or
runs nothing while the job still reports a result. These are the most
repository-coupled files in the set, which is why each seed is a rewrite of the
file it is named for rather than a copy of it — `cmp` separates every seed under
`assets/workflows/` from the workflow whose row names it.

## Scaffolding seeds

The gates a consumer installs are only half of what makes them run. The hooks
that run them before a push, the templates they check against and the registers
they read are path-discovered exactly like a skill, so they use the same
mechanism and the same manifest.

| Seed                                                        | Profile    | Update | Verdict          | Dependency | Reason                                                                                                                                                                                                                                                                                                                        |
| ----------------------------------------------------------- | ---------- | ------ | ---------------- | ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `coordination/README.md`, `coordination/tasks/_TEMPLATE.md` | `agent`    | seed   | **portable**     | —          | The claim protocol and the task schema, with this repository's board, its one-step claim command and its decision citations removed. On `agent` rather than `repo`: the skills bind to it, and reading it needs nothing.                                                                                                      |
| `instructions/AGENTS.md`, `instructions/CLAUDE.md`          | `agent`    | seed   | **portable**     | —          | What an agent reads first: the index of the shipped rules and skills, the standards that hold in every change, and how prose is written. Written for the consumer, not cut from this repository's `AGENTS.md`, which is a fact about this repository. A tree that already has either file keeps it (ADR-193).                 |
| `decisions/_TEMPLATE.md`                                    | `agent`    | seed   | **portable**     | —          | The record shape. The numbering rule travels; the taxonomy citation does not.                                                                                                                                                                                                                                                 |
| `decisions/README.md`                                       | `agent`    | seed   | **portable**     | —          | Generated, not authored: byte-identical to what the ADR gate renders for a default home, pinned by `scripts/lib/devkit-seeds.test.mjs` — which lives outside both packages because neither may depend on the other. Without it a fresh home fails its own gate; without the test it would drift into failing it silently.     |
| `templates/pull_request_template.md`                        | `repo`     | seed   | **portable**     | —          | The sections are the gate runtime's, and it names the allowed types itself when it rejects one. `repo`, because nothing reads it until there is a code host.                                                                                                                                                                  |
| `templates/ISSUE_TEMPLATE/standard_issue.md`                | `repo`     | seed   | **portable**     | —          | The sections `repo-verify-issue` requires, and nothing this repository owns. `repo`, because nothing reads it until there is a code host.                                                                                                                                                                                     |
| `hooks/commit-msg`, `hooks/pre-push`                        | `repo`     | seed   | **parameterise** | **hard**   | Git discovers a hook by path, so the file must be materialised — and its body is nothing but an invocation of the runtime's bins plus the consumer's `check`/`test`. They arrive **executable**: a hook without the bit is skipped by git without a word, which reads like a hook that passed.                                |
| `root/COMMANDS.md`                                          | `repo`     | seed   | **portable**     | —          | Lists only what the two packages provide, and the config keys a consumer supplies. `repo`, because every command in it needs a runner.                                                                                                                                                                                        |
| `workspace/docs/agents/dependency-advisories.json`          | `monorepo` | seed   | **portable**     | —          | The register `deps:audit` reads. It ships with no allowances: it hands the consumer the policy block and the shape their own entries take, and the gate fails on an entry that matches no advisory, so a pre-filled one goes stale when its advisory is fixed or withdrawn. `monorepo`, because that rung wires `deps:audit`. |

## Blueprint files

The `workspace` and `full` groups place a starting tree rather than harness
files: root configuration, a typescript-config workspace, an application, and at
`full` the database lane. Rows here are groups, each with the criterion that
places all of its files at once.

**Profile.** `workspace` is the `monorepo` rung's group and `full` is the `full`
rung's, and every file follows its group: a workspace manifest, a catalog and a
second package presume workspaces, and the database-backed application presumes
the database. Where a `full` file has a `workspace` file's path, the `full` one
is placed, and the two `workspace` files `full` declares retired are removed
from a tree that reaches `full`
([ADR-127](../../docs/decisions/ADR-127-a-higher-rung-supersedes-a-lower-rungs-file.md)).

**Update.** Every row is `seed`, by the sorting rule rather than by default.
Each file is either configuration whose values belong to the consumer or code
the consumer is meant to rewrite into their own. No gate this toolchain runs is
in these files: the lint rules, the tsconfig factories and writer, and the
table, loaders and routing helpers the application calls are imported from
packages, and move only by a version bump. The test files the groups ship do
decide pass or fail, but only over the code beside them — the consumer's roster
and the consumer's application. A test covers code its owner is meant to
rewrite, so it is rewritten with that code: weakening one weakens the consumer's
check on their own files, never a check the toolchain makes. The sorting rule —
who may edit it — answers the consumer, and the verdict stays `seed`. The same
holds for any test shipped beside seeded code. The hooks-path script and
the install hook are the two seeds by necessity, for the reason each row gives.

**Verdict.** Every row is `portable`. These files are written to ship, and
`seeds:verify` reads every one of them, and `shipped-ranges:verify` reads every
range they declare.

| Asset                                                                                                              | Profile    | Update | Verdict      | Dependency | Reason                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| ------------------------------------------------------------------------------------------------------------------ | ---------- | ------ | ------------ | ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `workspace/.node-version`, `workspace/pnpm-workspace.yaml`                                                         | `monorepo` | seed   | **portable** | —          | The runtime pin, the workspace globs, the catalogs and the install policy. Every value is the consumer's to move.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `workspace/gitignore`                                                                                              | `monorepo` | seed   | **portable** | —          | Ships without its dot because a packed tarball omits a file named `.gitignore`, and is renamed on the way out. Ignore lists are the consumer's.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `workspace/vite.config.ts`, `workspace/biome.jsonc`                                                                | `monorepo` | seed   | **portable** | —          | The analyser configuration the consumer loads. The rule sets come from `@lcabrera/vite-config` factories, which are packages; the file holds only the choices a consumer owns — which globs run in which runtime, which paths Biome reads. A rule a consumer turns off is theirs to turn off.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `workspace/packages/typescript-config/**`                                                                          | `monorepo` | seed   | **portable** | —          | The tsconfig roster and the one-line run that hands it to `@lcabrera/tsconfig`'s writer, with a test over the roster. The roster names the consumer's workspaces, so it is theirs; the factories and the writer are the package.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `workspace/scripts/hooks-path.mjs`                                                                                 | `monorepo` | seed   | **portable** | —          | Points git at the committed hooks from the `prepare` task. A seed by necessity: it runs during installs that may not have the package that placed it, so it imports nothing but Node and cannot be a bin. A wrong local edit is the risk a package would remove; `sync` reports the edit.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `workspace/.pnpmfile.cjs`, `workspace/scripts/lib/eslint-typescript.cjs`, `workspace/scripts/lib/semver-range.cjs` | `monorepo` | seed   | **portable** | —          | The pnpm install hook that gives every package running inside ESLint TypeScript 6 in place of its `typescript` peer, so the `build` catalog can move to TypeScript 7 while typescript-eslint refuses it. `monorepo`, the rung that places the catalog it reads. It acts only on a package that declares an ESLint peer, or a `typescript` peer excluding the catalog's version, so it takes effect in a tree that installs the ESLint toolchain, such as one that adds the `@lcabrera/vite-config` ESLint entries and their packages, and changes nothing in a tree that installs none of them. A seed by necessity: pnpm loads it with `require` before anything is installed, so it imports nothing but Node. Temporary: once typescript-eslint (its issue #10940) and the plugins that load the compiler API accept TypeScript 7, the kit stops shipping the three files and `sync` retires them. |
| `workspace/apps/web/*`                                                                                             | `monorepo` | seed   | **portable** | —          | The application's manifest and build configuration. Dependencies on the stack packages are ranges `shipped-ranges:verify` reads; the rest is the consumer's application.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `workspace/apps/web/src/**`                                                                                        | `monorepo` | seed   | **portable** | —          | An application with one table route whose rows live in the module, an endpoint that writes view state to cookies, and their tests. A starting point to be rewritten, so a local edit is the intended use. `orders.rows.ts` and `readOrdersPage.util.test.ts` are the two files `full` retires.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `full/apps/web/*`                                                                                                  | `full`     | seed   | **portable** | —          | Replaces the `monorepo` manifest and build configuration with ones that add the database driver, the `seed` and `test:smoke` tasks, and load the database settings into the development server and the tests.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `full/apps/web/src/**`                                                                                             | `full`     | seed   | **portable** | —          | The same application reading its rows from the database: a server-only reader, a grouped route, page and delete endpoints, and tests. The smoke tests skip unless `SMOKE_DB` is set, so a run with no database stays green.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `full/apps/web/db/**`, `full/apps/web/scripts/seed-db.mjs`                                                         | `full`     | seed   | **portable** | —          | The DDL for the example table, its smoke test, and the seed that applies it in one transaction. Every connection setting comes from the `.env` beside the compose file and none has a default, so a missing one fails by name. The table is the consumer's to replace.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `full/docker/local/docker-compose.yml`, `full/docker/local/.env.example`                                           | `full`     | seed   | **portable** | —          | The local database server and the template for its settings. Image, ports, volume and credentials are the consumer's, and a wrong edit fails at connection time. The template holds placeholders, never a working credential; `devkit create` copies it to the ignored `.env`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `full/scripts/db-port.mjs`, `full/scripts/lib/db-port.mjs`                                                         | `full`     | seed   | **portable** | —          | Run first by `db:up`, with its deciding half in `lib`: refuses to start the database when another process holds `DB_PORT` on the loopback interface, naming the port and the `.env` that sets it. It imports nothing but Node and treats a port the tree's own database publishes as free. The port and the check are the consumer's to change; a wrong edit fails at `db:up`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `full/COMMANDS.md`                                                                                                 | `full`     | seed   | **portable** | —          | Replaces `root/COMMANDS.md` at `full` and adds the database tasks to it. Same shape and same placeholders as that row.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |

## Root scripts

Read the roster from the `scripts` block of the root `package.json`, not from
here. Every row that ships is `package` unless its whole body is a tool
invocation or a workspace fan-out, in which case the manifest line is the entire
artifact and the consumer owns it — those rows are `seed`.

### Already resolved from a package

These are `@lcabrera/repo-standards` bins today, so the update path is settled.
The verdict follows from it: the runtime is published, and every repository fact
these bins read — the ADR homes, the gate options, the register locations — is
already a key in `devkit.config.json` rather than a constant. That leaves the
rung as the judgement.

| Task                      | Profile | Update  | Verdict      | Dependency | Reason                                                                                                                   |
| ------------------------- | ------- | ------- | ------------ | ---------- | ------------------------------------------------------------------------------------------------------------------------ |
| `adr:new`                 | `repo`  | package | **portable** | —          | Scaffolds into the seeded ADR home. The template is `agent`; running a bin is not.                                       |
| `adr:list`                | `repo`  | package | **portable** | —          | Prints every record in that same home.                                                                                   |
| `adr:verify`              | `repo`  | package | **portable** | —          | Gates placement, numbering and required sections.                                                                        |
| `branch:verify`           | `repo`  | package | **portable** | —          | Branch naming, which needs git and nothing above it.                                                                     |
| `commit:verify`           | `repo`  | package | **portable** | —          | The one commit-convention spec.                                                                                          |
| `issue:verify`            | `repo`  | package | **portable** | —          | Issue template sections, against a code host.                                                                            |
| `pr:verify`               | `repo`  | package | **portable** | —          | Pull request template sections.                                                                                          |
| `coordination:verify`     | `repo`  | package | **portable** | —          | Register integrity, read across live branches.                                                                           |
| `coordination:board`      | `repo`  | package | **portable** | —          | The local board view over the coordination register.                                                                     |
| `coordination:board:live` | `repo`  | package | **portable** | —          | The same board rendered from the code host's open pull requests, through a second bin.                                   |
| `coordination:close`      | `repo`  | package | **portable** | —          | Deletes the claim a merge closed.                                                                                        |
| `docs:verify`             | `repo`  | package | **portable** | —          | Resolves the repository paths documents name.                                                                            |
| `configs:verify`          | `repo`  | package | **portable** | —          | Fails a formatter or linter config no engine reads. Needs the engine topology, which arrives with the runner at `repo`.  |
| `scripts:verify`          | `repo`  | package | **portable** | —          | The script-size ceiling over a source tree.                                                                              |
| `api-surface:verify`      | —       | package | **portable** | —          | Publishing is a flag, not a rung (#1073).                                                                                |
| `attw:verify`             | —       | package | **portable** | —          | Checks how a published package's types resolve for an installer. Nothing is published, so nothing resolves wrongly.      |
| `publish:verify`          | —       | package | **portable** | —          | Checks the tarball the source tree would pack before it can reach a registry. There is no tarball to pack.               |
| `shipped-docs:verify`     | —       | package | **portable** | —          | Checks that a published package's documents are self-contained. Without publishing there is no shipped document to read. |
| `release:plan`            | —       | package | **portable** | —          | Release machinery; a leaf repository has none.                                                                           |
| `release:audit`           | —       | package | **portable** | —          | Compares the manifests on the registry against what the tree intends. Nothing here is on a registry.                     |

The rows on no rung ship too. The bin sits in the published package and reads
its repository facts from config like the rest, so it is `package` and
**portable**; the publishing flag, not a rung, is what turns it on. What no rung
places is the manifest line that names it.

### The devkit bins and the gate chains

| Task                     | Profile | Update  | Verdict          | Dependency | Reason                                                                                                                                     |
| ------------------------ | ------- | ------- | ---------------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `devkit:sync`            | `agent` | package | **portable**     | —          | The materialiser itself, and the only executable that has to work before any rung exists. It is run from the package, never from the tree. |
| `devkit:doctor`          | `repo`  | package | **portable**     | —          | Reports what the materialised copies have diverged into.                                                                                   |
| `devkit:check`           | `repo`  | package | **portable**     | —          | The same read as a gate, which needs somewhere to fail.                                                                                    |
| `devkit:closure`         | `repo`  | package | **portable**     | —          | The closure probe behind this document.                                                                                                    |
| `devkit:closure:shipped` | `repo`  | package | **portable**     | —          | The same probe over the shipped set, named so a gate chain can run it without arguments.                                                   |
| `check:safe`             | `repo`  | seed    | **parameterise** | **hard**   | A chain of the consumer's own task names. Which gates belong in it is theirs, so it is a seeded manifest line and grows with the rung.     |
| `check:push`             | `repo`  | seed    | **parameterise** | **hard**   | The same chain with the slow tail dropped, so a pre-push hook can afford it. Where the cut falls is the consumer's.                        |
| `ready`                  | `repo`  | seed    | **parameterise** | **hard**   | `check:safe` followed by a build, composed in the manifest.                                                                                |

`devkit:sync` is the one row this table sets against "nothing executable lands
on `agent`", and it is not really an exception: it runs from the package that is
placing the rung, not from inside the rung it placed. `init.mjs` tags other tasks
`agent` too; they are named under the ladder.

The gate chains are the exception in the verdict column. Each is a manifest line
naming the consumer's own tasks, so it is **parameterise**, and **hard** because
a chain is only as real as the names in it: one the consumer's manifest does not
define stops the run at that name, and the gates behind it never execute.

### Gates and tools that ship

Each **portable** row is a bin of `@lcabrera/repo-standards`, named in the Bin
column, and every repository fact the bin reads — a roster file, a baseline, a
register directory, a report path — is a key in `devkit.config.json` (#1072).
The three shell scripts stay under the root `scripts/` directory and keep the
verdict **blocked**: porting a shell script to node is a rewrite, not a move,
and it has its own issue.

| Task                      | Profile    | Update  | Verdict      | Dependency | Bin                            | Reason                                                                                                                                                                                                                                                                |
| ------------------------- | ---------- | ------- | ------------ | ---------- | ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `commands:verify`         | `repo`     | package | **portable** | —          | `repo-verify-commands`         | Keeps a command document honest against what the runner reports. `root/COMMANDS.md` already ships, and an unchecked command document is the rot it was written for.                                                                                                   |
| `coordination:claim`      | `repo`     | package | **blocked**  | —          | —                              | Scaffolds the task, branches, commits and opens the draft pull request. The safe path stays the easy one only if it is one command.                                                                                                                                   |
| `deps:audit`              | `repo`     | package | **portable** | —          | `repo-verify-deps-audit`       | Fails on an advisory at moderate or above, reading the allowance register. The register is a seed; the gate is not.                                                                                                                                                   |
| `departed:verify`         | `repo`     | package | **portable** | —          | `repo-verify-departed-names`   | Fails when anything names a departed product or workspace. The roster in `scripts/departed-names.json` is the consumer's; the gate is not.                                                                                                                            |
| `renames:verify`          | `repo`     | package | **portable** | —          | `repo-verify-renamed-mentions` | Fails a rename that left a document naming the old file.                                                                                                                                                                                                              |
| `registers:verify`        | `repo`     | package | **portable** | —          | `repo-verify-doc-registers`    | Gates the requirement and planning registers the `product-requirement` skill drives.                                                                                                                                                                                  |
| `product:distance`        | `repo`     | package | **portable** | —          | `repo-product-distance`        | Reads the same register and prints how far the product is from its intent. Ships with the skill that fills it.                                                                                                                                                        |
| `scripts:exits:verify`    | `repo`     | package | **portable** | —          | `repo-verify-script-exits`     | No script calls `process.exit()` (ADR-090). A rule from `scripts.md`, which ships.                                                                                                                                                                                    |
| `lint:eslint:verify`      | `repo`     | package | **portable** | —          | `repo-verify-eslint-pass`      | Proves the eslint pass ran its rules rather than dying on one — a pass that checks nothing exits the same way as a pass that found something.                                                                                                                         |
| `viteplus:verify`         | `repo`     | package | **portable** | —          | `repo-verify-viteplus-block`   | Keeps the runner's managed block from refilling the agent document with guidance that contradicts it.                                                                                                                                                                 |
| `conflict-markers:verify` | `repo`     | package | **portable** | —          | `repo-verify-conflict-markers` | Fails a tracked file still carrying a merge-conflict marker, including the forms a Markdown formatter rewrites it into. Reads git and nothing the consumer configures.                                                                                                |
| `worktree:env`            | `repo`     | package | **portable** | —          | `repo-worktree-env`            | Links the gitignored env files into a linked worktree, so a fresh one does not run with the env silently unloaded.                                                                                                                                                    |
| `harness:verify`          | `repo`     | package | **portable** | —          | `repo-verify-harness`          | Checks every materialised skill, path rule and subagent: the frontmatter its loader reads, every path it names resolving, a description scoped to when it applies. The roster is read from disk.                                                                      |
| `pr:threads`              | `repo`     | package | **portable** | —          | `repo-pr-threads`              | Lists and resolves the review threads holding a pull request. The code host's CLI has no command for it.                                                                                                                                                              |
| `review-threads:verify`   | `repo`     | package | **portable** | —          | `repo-verify-review-threads`   | Publishes the open-thread count as a commit status, so a silent block becomes a red check.                                                                                                                                                                            |
| `housekeeping:prune`      | `repo`     | package | **portable** | —          | `repo-housekeeping-prune`      | Deletes merged branches, clean worktrees and stale throwaway containers, and only reports anything that might be real work.                                                                                                                                           |
| `usage:report`            | `repo`     | package | **portable** | —          | `repo-usage-report`            | Reports how the harness is used. The harness is placed at `agent`, but the report reads git and the code host.                                                                                                                                                        |
| `lint:report`             | `repo`     | package | **portable** | —          | `repo-lint-report`             | The report producer `linter-checker` is blocked on. Which engines run comes from the command map.                                                                                                                                                                     |
| `fallow:report`           | `repo`     | package | **blocked**  | —          | —                              | The fixed invocation `fallow-code-checker` and `fallow-scan` are blocked on. Shipping it and `lint:report` is what discharges those verdicts.                                                                                                                         |
| `test:changed`            | `monorepo` | package | **portable** | —          | `repo-test-changed`            | Resolves the workspaces a diff touched plus their dependents. Nothing to resolve with one package.                                                                                                                                                                    |
| `typecheck:changed`       | `monorepo` | package | **portable** | —          | `repo-run-changed`             | The same affected-set runner for a uniform per-workspace task.                                                                                                                                                                                                        |
| `coverage:merge`          | `monorepo` | package | **portable** | —          | `repo-merge-coverage`          | Merges the per-workspace Istanbul reports into the one file the audit consumes.                                                                                                                                                                                       |
| `coverage:report`         | `monorepo` | package | **portable** | —          | `repo-coverage-report`         | Builds the per-workspace summary the coverage comment renders.                                                                                                                                                                                                        |
| `docs:for-package`        | `monorepo` | package | **portable** | —          | `repo-docs-for-package`        | Lists the documents that declare a workspace, by reading the registers rather than grepping.                                                                                                                                                                          |
| `inventory:verify`        | `monorepo` | package | **portable** | —          | `repo-verify-inventory`        | Fails a util export named in no `INVENTORY.md`. One package has no inventory discipline to gate.                                                                                                                                                                      |
| `lint:plugins:verify`     | `monorepo` | package | **portable** | —          | `repo-verify-lint-plugins`     | Proves every plugin family loaded, every rule the config names still firing, and every workspace classified exactly once — the second half needs workspaces.                                                                                                          |
| `package-refs:verify`     | `monorepo` | package | **portable** | —          | `repo-verify-package-refs`     | Fails a package whose shipped text names an app. Needs both to exist.                                                                                                                                                                                                 |
| `deps:refresh`            | `monorepo` | package | **blocked**  | —          | —                              | Moves the catalog, the pinned package manager and the node version in one pass. The catalog is a workspace artifact.                                                                                                                                                  |
| `react-doctor:verify`     | `full`     | package | **portable** | —          | `repo-verify-react-doctor`     | Gates React Doctor's findings where `react-doctor --blocking` would, and there is no React source below `full`.                                                                                                                                                       |
| `react-doctor:report`     | `full`     | package | **portable** | —          | `repo-verify-react-doctor`     | The same run, reporting rather than gating.                                                                                                                                                                                                                           |
| `route-names:verify`      | `full`     | package | **portable** | —          | `repo-verify-route-artifacts`  | Names a route folder's artifacts against what the folder holds. Needs the router and its routes.                                                                                                                                                                      |
| `fallow:guard`            | `repo`     | package | **portable** | —          | `repo-fallow-gate`             | Prints the architecture rules that bind each changed source file. Advisory: fallow's `guard` never fails.                                                                                                                                                             |
| `fallow:architecture`     | `repo`     | package | **portable** | —          | `repo-fallow-gate`             | Fails on an import cycle or a boundary violation in a changed source file.                                                                                                                                                                                            |
| `fallow:suppressions`     | `repo`     | package | **portable** | —          | `repo-fallow-gate`             | Fails when a changed source file carries a suppression marker that no live entry of the false-positive list (`registers.falsePositives`) names. The analyser lists markers and exits 0, so the bin reads its report.                                                  |
| `fallow:security`         | `repo`     | package | **portable** | —          | `repo-fallow-gate`             | Fails on a security candidate the changed lines introduce, against the merge base.                                                                                                                                                                                    |
| `fallow:coverage-gaps`    | `repo`     | package | **portable** | —          | `repo-fallow-gate`             | Fails on a coverage gap the diff introduced: a new file, or an export on a changed line, that no test reaches. The analyser exits 0 on a gap, so the bin reads its report and the diff.                                                                               |
| `fallow:mutation`         | `repo`     | package | **portable** | —          | `repo-fallow-gate`             | Mutates the changed lines per workspace root, plus a repository-root run for files outside every workspace (the only run when none exists), and fails on a surviving mutant, or on one no test runs in a file that tests import. Names and skips `*.stylex.ts` files. |
| `fallow:similar-code`     | `repo`     | package | **portable** | —          | `repo-fallow-gate`             | Fails on a similar-code candidate touching a changed file, and refuses to run without the analyser's local model.                                                                                                                                                     |

### Manifest lines the consumer owns

Their whole body is a tool invocation or a fan-out, so the line is the artifact.
Every row is **parameterise** and **hard**: the body names this repository's
runner, its analysers, its workspaces or its compose file, and a line naming a
tool nobody installed is a step nobody defined.

| Task                      | Profile    | Update | Verdict          | Dependency | Reason                                                                                                                     |
| ------------------------- | ---------- | ------ | ---------------- | ---------- | -------------------------------------------------------------------------------------------------------------------------- |
| `prepare`                 | `repo`     | seed   | **parameterise** | **hard**   | The runner's own install hook.                                                                                             |
| `format:all`              | `repo`     | seed   | **parameterise** | **hard**   | One formatter invocation.                                                                                                  |
| `lint:all`                | `repo`     | seed   | **parameterise** | **hard**   | A chain of the consumer's lint tasks.                                                                                      |
| `lint:biome`              | `repo`     | seed   | **parameterise** | **hard**   | One analyser invocation; which analysers a consumer runs is theirs.                                                        |
| `lint:biome:check`        | `repo`     | seed   | **parameterise** | **hard**   | The same analyser without `--write` — the form a gate runs.                                                                |
| `test:scripts`            | `repo`     | seed   | **parameterise** | **hard**   | Runs the suites that live in no workspace.                                                                                 |
| `deps:lockfile`           | `repo`     | seed   | **parameterise** | **hard**   | One package-manager invocation; it exits non-zero when a fresh resolve would change the lockfile.                          |
| `deps:peers`              | `repo`     | seed   | **parameterise** | **hard**   | One package-manager invocation; it exits non-zero on an unmet peer.                                                        |
| `fallow:full`             | `repo`     | seed   | **parameterise** | **hard**   | One analyser invocation, configured by a seeded config file.                                                               |
| `fallow:audit`            | `repo`     | seed   | **parameterise** | **hard**   | Its `audit` subcommand.                                                                                                    |
| `fallow:dead-code`        | `repo`     | seed   | **parameterise** | **hard**   | Its `dead-code` subcommand.                                                                                                |
| `fallow:dead-code:verify` | `repo`     | seed   | **parameterise** | **hard**   | The same subcommand over the whole tree, quiet and uncached — the form a gate runs, failing on any error-severity finding. |
| `fallow:dupes`            | `repo`     | seed   | **parameterise** | **hard**   | Its `dupes` subcommand.                                                                                                    |
| `fallow:health`           | `repo`     | seed   | **parameterise** | **hard**   | Its `health` subcommand, plus the flags to print with it — the line is the artifact.                                       |
| `build:all`               | `monorepo` | seed   | **parameterise** | **hard**   | Fan-out in dependency order.                                                                                               |
| `typecheck:all`           | `monorepo` | seed   | **parameterise** | **hard**   | Fan-out.                                                                                                                   |
| `typegen:all`             | `monorepo` | seed   | **parameterise** | **hard**   | Fan-out.                                                                                                                   |
| `test:all`                | `monorepo` | seed   | **parameterise** | **hard**   | Fan-out plus the root script suites.                                                                                       |
| `test:ci`                 | `monorepo` | seed   | **parameterise** | **hard**   | The same fan-out ordered so the coverage summary is the fresh one. The ordering is the consumer's.                         |
| `packages:build`          | `monorepo` | seed   | **parameterise** | **hard**   | Fan-out over the package workspaces.                                                                                       |
| `dev:showcase`            | `full`     | seed   | **parameterise** | **hard**   | Starts the example application. The line ships; the application's name is the consumer's.                                  |
| `start:showcase`          | `full`     | seed   | **parameterise** | **hard**   | Runs that application in production mode.                                                                                  |
| `db:up`                   | `full`     | seed   | **parameterise** | **hard**   | The database lane. Image, ports and env file are the consumer's.                                                           |
| `db:down`                 | `full`     | seed   | **parameterise** | **hard**   | Stops it, through the same compose file.                                                                                   |
| `db:status`               | `full`     | seed   | **parameterise** | **hard**   | Reports what that compose file has running.                                                                                |
| `db:seed`                 | `full`     | seed   | **parameterise** | **hard**   | Starts the database, then runs the application's own seed. The application's name is the consumer's.                       |

### Root scripts that do not ship

Every verdict here is **repo-specific**, so the ladder and the update path have
nothing to record. Each row reads an external account, this repository's own
registers, or a release flow a leaf repository does not run.

| Task                        | Profile | Update | Verdict           | Dependency | Reason                                                                                                                                                                                                                                                  |
| --------------------------- | ------- | ------ | ----------------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `adjudicate`                | —       | —      | **repo-specific** | —          | Opens a false-positive case under `docs/agents/adjudications/`, numbered against this repository's committed cases, and spawns this repository's analyzers. The policy behind it is ADR-147, and the case schema is the private `@repo/eval-history`'s. |
| `adjudicate:panel`          | —       | —      | **repo-specific** | —          | Runs this repository's blind panel through the Agent SDK on its own agent definitions, and writes to its false-positive list and adjudication history. Both are this repository's registers.                                                            |
| `adjudicate:rule`           | —       | —      | **repo-specific** | —          | Records the owner's ruling into this repository's adjudication history and false-positive list, both of them this repository's registers. The ruling's shape is the private `@repo/eval-history`'s case schema.                                         |
| `agent-review:verify`       | —       | —      | **repo-specific** | —          | Validates a verdict against this repository's agent-review contract, and needs the review integration that produces one.                                                                                                                                |
| `copilot-review:status`     | —       | —      | **repo-specific** | —          | Computes the status the review gate publishes, against a roster of accepted reviewers written into `scripts/lib/copilot-review.mjs`.                                                                                                                    |
| `copilot-review:suppressed` | —       | —      | **repo-specific** | —          | Parses the findings that same reviewer puts in a review body instead of a thread. It reads one reviewer's output format.                                                                                                                                |
| `review-gates:reconcile`    | —       | —      | **repo-specific** | —          | Republishes the statuses those gates own.                                                                                                                                                                                                               |
| `sonar:report`              | —       | —      | **repo-specific** | —          | An external account and its project key; there is no scanner in this tree to point elsewhere.                                                                                                                                                           |
| `sonar:verify`              | —       | —      | **repo-specific** | —          | The same script under `--gate`, so it fails a build instead of printing. It reads the same external account.                                                                                                                                            |
| `labels:sync`               | —       | —      | **repo-specific** | —          | This repository's label taxonomy.                                                                                                                                                                                                                       |
| `plan:issues`               | —       | —      | **repo-specific** | —          | Checks a backlog against this repository's label taxonomy, milestones and issue template.                                                                                                                                                               |
| `pr:queue`                  | —       | —      | **repo-specific** | —          | Acts on open pull requests against this repository's merge policy and its review gates. The policy is prose; the gates it reads do not ship.                                                                                                            |
| `skills:validate`           | —       | —      | **repo-specific** | —          | Checks the skills **this** repository authors. A consumer's are the ones it materialised, and the manifest already reports those.                                                                                                                       |
| `skills:report`             | —       | —      | **repo-specific** | —          | The reporting half of the same check.                                                                                                                                                                                                                   |
| `evals:rules:verify`        | —       | —      | **repo-specific** | —          | Checks the path rules **this** repository authors against its own rules index; the script lives in `evals/`, which no package ships.                                                                                                                    |
| `seeds:verify`              | —       | —      | **repo-specific** | —          | Checks what `packages/devkit` ships. A consumer ships nothing.                                                                                                                                                                                          |
| `classification:verify`     | —       | —      | **repo-specific** | —          | Checks that every file `packages/devkit` ships has a row in this document, which stays in this repository. A consumer ships nothing.                                                                                                                    |
| `tarball:verify`            | —       | —      | **repo-specific** | —          | Packs and installs **these** packages (ADR-073).                                                                                                                                                                                                        |
| `publint:verify`            | —       | —      | **repo-specific** | —          | Packs **these** public packages and lints each tarball with publint (ADR-073).                                                                                                                                                                          |
| `workspace:verify`          | —       | —      | **repo-specific** | —          | Creates a tree from **these** packages' blueprint and runs its tasks (ADR-073).                                                                                                                                                                         |
| `registry-tree:verify`      | —       | —      | **repo-specific** | —          | Creates a tree from **these** packages as npm serves them and runs its tasks (ADR-125).                                                                                                                                                                 |
| `shipped-ranges:verify`     | —       | —      | **repo-specific** | —          | Reads the ranges `packages/devkit` ships against the versions **this** repository publishes. A consumer publishes neither side.                                                                                                                         |
| `suppressions:verify`       | —       | —      | **repo-specific** | —          | The public-package suppressions register. Publishing is a flag, and the register is this repository's.                                                                                                                                                  |
| `suppressions:list`         | —       | —      | **repo-specific** | —          | The same script under `--list`, printing that register's entries.                                                                                                                                                                                       |
| `suppressions:packages`     | —       | —      | **repo-specific** | —          | The same script under `--packages`, printing which workspaces here are public.                                                                                                                                                                          |
| `bench:array-ops`           | —       | —      | **repo-specific** | —          | The measurement behind one of this repository's ADRs. A consumer inherits the conclusion, not the probe.                                                                                                                                                |
| `changelog:generate`        | —       | —      | **repo-specific** | —          | Release material; a leaf repository has none (#1073).                                                                                                                                                                                                   |
| `changesets:verify`         | —       | —      | **repo-specific** | —          | Asks for a changeset when **these** packages' tarballs change; a leaf repository releases nothing.                                                                                                                                                      |
| `release:add`               | —       | —      | **repo-specific** | —          | Opens a changeset. A leaf repository runs none.                                                                                                                                                                                                         |
| `release:status`            | —       | —      | **repo-specific** | —          | Reports the changesets pending since the default branch.                                                                                                                                                                                                |
| `release:version`           | —       | —      | **repo-specific** | —          | Consumes them into version bumps and a lockfile update.                                                                                                                                                                                                 |
| `fallow:refresh-report`     | —       | —      | **repo-specific** | —          | Refreshes a derived complexity document keyed to this repository's thresholds and baselines.                                                                                                                                                            |

## Applying the criteria to files this pass did not cover

The criteria are only worth writing down if a reader can apply them without this
document's tables. Three files sorted by the two rules and nothing else, before
any table here had a row for them.

**`docker/local/docker-compose.yml`.** Profile: it defines a database, and there
is no database below `full`, so `full`. Update: image tag, ports, volume names
and credentials are the consumer's, and nothing reads it to decide pass or fail —
an edit that is wrong fails loudly, at connection time. So `seed`, and the `full`
group now ships it as one (the "Blueprint files" table has the row).

**`docs/agents/dependency-advisories.json`.** Profile: `deps:audit` is the only
thing that reads it, and `init` wires that task at `monorepo`, so `monorepo`. Update: every entry is an
allowance this consumer granted, with their own expiry date. It is theirs to
write, so `seed`. The schema it must satisfy is enforced by the gate, which is a
package — the register is the data, not the decision. The `workspace` group
ships it with the policy block and no allowances (the "Scaffolding seeds" table
has the row). Like every placed file, `sync`
refreshes it while the consumer has not edited it, and keeps their edits once
they have.

**`packages/repo-standards/scripts/commit-convention.mjs`.** Profile: commits and
branches are `repo`-rung facts, so `repo`. Update: it is the one spec behind the
commit hook, the pull request gate and the changelog grouping. A consumer editing
it gets a green hook on a message the upstream gate rejects, and nothing in their
tree can tell. So `package`.

The third is the falsification: it already lives in a package, so a criterion
answering "seed" there would be wrong, and it does not. The second is placed by
the `workspace` group, and the answers match what the tables above give comparable
files — the database lane is `full`/`seed` like `db:up`, and a register read by a
gate is `seed` beside a `package` gate, like the coordination task template.

## Zero usage

`vp run usage:report` names every harness artifact it can measure. Its own
caveats bound what a number here is worth: transcripts are local and Claude-only,
observation runs continuously back only to the day the snapshot first recorded
the current retention, and path rules are reported as **not measurable** on
purpose, because nothing invokes one by name and the available proxy reads the
same at both ends. A skill declaring `paths:` frontmatter is loaded the same way,
so it sits in that last position too — several rows below are there.

**Nothing above is marked shippable because it is used, and nothing is kept back
because it is not.** A zero opens a classification rather than settling one, and
every zero-usage artifact carries one of three:

| Classification   | Meaning                                                                                                                    |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------- |
| **reachability** | Something would have used it and did not reach it, or nothing in the window could have. The zero is about the measurement. |
| **superseded**   | The job moved. Delete the artifact and leave a pointer to whatever does the job now.                                       |
| **unneeded**     | Nothing wants it. Delete it.                                                                                               |

| Artifact                      | Classification   | Why                                                                                                                                                                                                                                                                        |
| ----------------------------- | ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `codebase-explorer`           | **superseded**   | The harness's own exploration subagent carries the same job and is invoked heavily in the same window, by a name this repository does not define.                                                                                                                          |
| `quality-gate` (subagent)     | **superseded**   | The gate is run in-line by the builder, and `quality-gate-workflow` is invoked directly. The dispatch wrapper is what nothing reaches for.                                                                                                                                 |
| `product-requirement`         | **reachability** | The requirement register was written in this window — the report's own register table shows the commits — without the skill being invoked. The job happened; the skill was not reached.                                                                                    |
| `refactor-verified`           | **reachability** | Dispatched through `/epic` and its own slash command, and what a transcript records is the subagents it dispatches. Both of those are among the most-invoked things measured.                                                                                              |
| `react-19`                    | **reachability** | It declares `paths:` on `**/*.tsx`, so it loads when one is opened and nothing invokes it by name. React work did land in the span the transcripts cover; the zero measures the instrument.                                                                                |
| `react-router-framework-mode` | **reachability** | It declares `paths:` on `routes/**` and the router config, and commits in the span touched those. Path-loaded, so never invoked by name.                                                                                                                                   |
| `table-stores`                | **reachability** | As `store-pattern` it declared `paths:` on `contexts/**` and the store hooks, and the Table's contexts changed repeatedly in the span. Same measurement gap.                                                                                                               |
| `typescript-api-engineering`  | **reachability** | It covers designing an HTTP API for a Node backend, and this repository authors none — `@lcabrera/api` is a browser-safe fetch layer, `@lcabrera/server` is data access, and no HTTP framework is installed. Nothing in the span could have reached it.                    |
| `architecture-guard`          | **reachability** | The Table's wiring changed repeatedly in the span — its `ARCHITECTURE.md` files move in commit after commit — and this was dispatched for none of it, while the generic exploration subagent was dispatched many times. Something would have used it and did not reach it. |
| `lint-toolchain`              | **reachability** | It declares `paths:` on the analyser configs, so it loads when one is opened rather than being invoked. Commits in the span touched those files.                                                                                                                           |
| `linter-checker`              | **reachability** | Its first instruction runs a task it is blocked on, and the findings arrive from the gate instead. Blocked and unused argue in the same direction and neither settles it.                                                                                                  |
| `fallow-code-checker`         | **reachability** | Its first instruction runs `vp run fallow:report`, the task it is blocked on, and the audit already runs on every pull request regardless.                                                                                                                                 |
| `code-smell-checker`          | **reachability** | An audit over a tree, invoked on demand, and none was asked for. It names no task, so the analyser skills' blocker does not reach it.                                                                                                                                      |
| `code-smell-zen`              | **reachability** | An audit over a diff, invoked on demand, and none was asked for. Its first step runs a script from its own directory, so nothing blocks it.                                                                                                                                |
| `health-swarm`                | **reachability** | A periodic sweep, and the transcripts on one machine do not reach back far enough to say whether one was due.                                                                                                                                                              |
| `fallow-scan` (subagent)      | **reachability** | Its own text sends it to `fallow-code-checker/SKILL.md`, so the blocked task is its first instruction too.                                                                                                                                                                 |
| `changelog.yml`               | **reachability** | Its only trigger is a pushed `v*` tag, and this repository carries no such tag at all. The zero measures the tag, not the workflow.                                                                                                                                        |
| `code-smell-shared`           | not measured     | A support directory with no `SKILL.md`, so nothing invokes it by name. It is reached through the two skills that read it.                                                                                                                                                  |

Some of these are actionable now, and none is a shipping decision.
`product-requirement` and `architecture-guard` each carry a reachability defect
worth fixing at the description: the work that would have used them happened, and
neither was reached. `codebase-explorer` is a candidate for deletion here even
though its verdict above is **portable** — a skill can be worth shipping and not
worth keeping in the repository that wrote it.

## What this means for the shipping order

`codebase-explorer`, `react-19` and `react-router-framework-mode` need no
parameterising, so they ship first and test the materialiser without also
testing a content rewrite.

**`epic` and `refactor-verified` were expected to follow, and cannot.** The plan
assumed the prose set was independent of the gate runtime because the skills
themselves are. Measuring the documents they bind to — rather than the skills —
showed otherwise:

```bash
devkit closure docs/agents docs/coordination
```

The orchestration contract, the agent-review contract and the coordination
README cite ADRs, the docs index, workflows, a generated report artifact and the
gate script; the command above prints each escape with the line it sits on. None
of that is a skill's own text, and none of it travels; shipping the skills now
would hand a consumer files whose first instruction is to read something they do
not have.

So the order inverts: the **documents** gate the prose, not the other way round.
`epic` and `refactor-verified` ship after the gate runtime and the scaffolding
seeds, and after the claim protocol is split from this repository's register —
the generic half is what a consumer needs, and it is currently interleaved with
ADR citations and gate wiring that are ours alone.

The two axes add one ordering fact the earlier pass did not have. Every gate in
the root-script tables above is `package`, and since #1072 each one is a bin of
`@lcabrera/repo-standards`, so a `repo`-rung workflow seed that names one names
something an install places. What is still waiting is the manifest line that
reaches the bin (#1077) and the three shell scripts that keep a **blocked**
verdict above.
`copilot-setup-steps.yml` is the exception and needs none of it: it names no bin,
only the bootstrap.

## Mechanisms considered and not adopted

Surveying how comparable projects distribute their skills
([#716](https://github.com/luciocabrera/lcabrera-stack/issues/716)) turned
up three shapes worth a verdict here, so a later reader can tell them from
mechanisms nobody looked at. ADR-081 carries the reasoning; this is the pointer.

| Mechanism                                                             | Verdict      | Where it is decided              |
| --------------------------------------------------------------------- | ------------ | -------------------------------- |
| An editor-native plugin manifest, alongside materialisation           | **deferred** | ADR-081, option 5                |
| Bundling the prose and the gate runtime into one installable unit     | **rejected** | ADR-081, option 4 + Alternatives |
| A personalisation flow that drafts a consumer their own routing skill | **deferred** | ADR-081, Alternatives            |

The first two are about this package's shape and are settled. The third is a
feature request nobody has made; it is recorded so that "we never thought of it"
and "we thought of it and are waiting for a consumer" stay distinguishable.
