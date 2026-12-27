# Command Reference

**The canonical list of every command in this monorepo.** If a command is not
here, it does not exist — and if you add one, add it here in the same commit.

That is enforced, not a request: `vp run commands:verify` fails CI when a root
script is undocumented, when this file names a command that no longer resolves,
when a §5 per-workspace claim is wrong, when a link breaks, when a workspace
count is stale, or when a root script or workflow runs a `--filter` without
`--fail-if-no-match`. Its ground truth is `vp run`'s own task list, so it sees all
three task sources (§1). It cannot check prose — rationale still rots the
old-fashioned way.

This file is the _what_. The **why** — policy, rationale, and the rules that make
a command mandatory — lives in [AGENTS.md](AGENTS.md); this file links out rather
than restating it, so the reasoning has exactly one home too.

Everything runs through `vp` (Vite+). **Never use `pnpm`/`npm`/`yarn` directly.**

---

## 1. How `vp run <task>` resolves

Read this before hunting for a task definition. A runnable task can come from
**three** places, and grepping `package.json` alone will not find it:

| Source                                        | Example                                                     |
| --------------------------------------------- | ----------------------------------------------------------- |
| `package.json` → `scripts`                    | `packages/ui`'s `typecheck`                                 |
| A shared factory from `@lcabrera/vite-config` | `apps/showcase`'s `test` (via `createReactRouterRunConfig`) |

This is why `grep -l '"test":' apps/*/package.json packages/*/package.json`
finds almost nothing yet `vp run -r test` runs suites nearly everywhere: the
other definitions live in each workspace's `vite.config.ts`, or come from
`packages/vite-configs/src/vite.run.shared.config.ts`.

Useful flags: `-r` (recursive, dependency order), `--filter <name>` (one
workspace, by **package name** not directory), `--parallel`. Note `--filter` and
`-r` **cannot be combined**.

A `--filter` that matches no package prints a warning and exits 0, so a
mistyped name runs nothing and passes. Every `vp run --filter` in a root script
or a workflow therefore also passes `--fail-if-no-match`, which turns that into
an error; a new one carries it too, and `vp run commands:verify` fails one that
does not.

---

## 2. Daily commands

Run from the workspace you are working in (e.g. `apps/showcase/`).

| Task                 | Command                |
| -------------------- | ---------------------- |
| Install dependencies | `vp install`           |
| Dev server           | `vp dev`               |
| Build                | `vp run build`         |
| Lint + autofix both  | `vp run lint`          |
| Type-check (tsc)     | `vp run typecheck`     |
| Run tests            | `vp run test`          |
| Add / remove a dep   | `vp add` / `vp remove` |

`vp run lint` chains both autofixers (`vp lint . --fix`, then `vp run lint:eslint`)
and is the fastest iteration loop.

---

## 3. The quality gate

The mandatory post-change sequence. **Canonical definition and rationale: the
[`quality-gate-workflow` skill](.github/skills/quality-gate-workflow/SKILL.md)**,
and nowhere else. The table below is the _command reference_ this file exists to be
— which is why it is here and gated by `commands:verify`. If it and the skill ever
disagree about the stages, the skill is right and this table is the bug.

| #   | Command                       | Pass                                                                      |
| --- | ----------------------------- | ------------------------------------------------------------------------- |
| 1   | `vp fmt .`                    | Oxfmt                                                                     |
| 2   | `vp lint .`                   | Oxlint                                                                    |
| 3   | `vp run -r lint:eslint:check` | eslint custom rules, every workspace and `evals/` — **not** in `vp check` |
| 4   | `vp run lint:biome:check`     | Biome — **not** in `vp check` (run from root)                             |
| 5   | `vp run react-doctor:verify`  | React Doctor — root-only, blocks where `react-doctor --blocking` would    |
| 6   | `vp check`                    | fmt + Oxlint + **tsgolint** type pass                                     |
| 7   | `vp run typecheck`            | real **tsc** — **not** the same as step 6                                 |
| 8   | `vp run test:changed`         | vitest — root-only; reaches `scripts/` too                                |

Which stages get skipped in practice and why none is redundant is the skill's to
explain, not this file's. From the root, `vp run check:safe` chains the whole thing
the way CI does.

The **`pre-push` git hook** (`.vite-hooks/pre-push`) runs `vp run check:push` — the
**DB-free CI Quality Gate** (steps 3–6 plus `commands:verify`, `coordination:verify`,
`scripts:verify`, `scripts:exits:verify`, `seeds:verify`, `classification:verify`,
`shipped-ranges:verify`, `devkit:closure:shipped`, `docs:verify`,
`registers:verify`, `package-refs:verify`, `departed:verify`,
`renames:verify`, `changesets:verify`, `route-names:verify`,
`inventory:verify`, `adr:verify`, `viteplus:verify`, `configs:verify`,
`conflict-markers:verify`, `fallow:dead-code:verify` and the changed-file fallow
gates `fallow:guard`, `fallow:architecture`, `fallow:suppressions` and
`fallow:security`, mirroring the
"Quality Gate (Format · Lint · Types)" job in
`check-safe.yml`) — then `vp run test:changed`, and finally
`vp run fallow:preflight`. This closes the gap the pre-commit hook leaves: `vp
staged` fixes what it can on the staged files, but it cannot see a cross-file
type error or a finding in a file this commit did not touch. **Tests are scoped,
not the full suite**: `test:changed` selects on the diff and covers both halves —
the affected workspaces and the root suites, which are in no workspace — so a
workspace edit runs that workspace and its dependents rather than every one, and
a tooling-script edit still runs its tests here. Exactly what it
selects, and what forces the full suite instead, is under
[Gate & CI](#gate--ci) below; this section does not restate it.
The **fallow audit** runs last, and locally: `fallow:preflight` is the same
new-only gate CI runs, given the merge base and a `--changed` coverage merge.
`vp run` caches per task, so a warm push is quick; bypass a WIP push with
`git push --no-verify`.

Before running anything the hook sources
[`.vite-hooks/scrub-git-env.sh`](.vite-hooks/scrub-git-env.sh), and **must** keep
doing so. Git exports `GIT_DIR` to every hook, and it outranks the working
directory for every `git` a task spawns — so a test that builds a throwaway repo
instead rewrites this one's index, silently, leaving `HEAD` intact until the next
commit writes a near-empty tree. That script records the incident; the hook
refuses to run if it is missing.

Step 4 is a **root-only, repo-wide** pass (like Oxlint, unlike the per-workspace
eslint fan-out): `biome.jsonc` at the root scopes the react domain to the three
React workspaces via `overrides`, so there is nothing to fan out. Autofix with
`vp run lint:biome`.

The pre-commit hook runs Biome too, but **not through a script**: the `staged`
block in the root `vite.config.ts` invokes `biome lint` directly, because Vite+
appends the staged filenames to that command and an intermediate script would
have to reconcile those paths with Biome's own `--staged` detection. There is
deliberately no `lint:biome:staged` — one existed, was invoked by nothing, and
claimed to be what the hook ran.

---

## 4. Root orchestration scripts

Run from the repo root. Root scripts are **orchestration only** — anything
project-specific belongs in that project's own `package.json`.

### Gate & CI

| Command                               | Does                                                                                                                                                                                                                                                            |
| ------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `vp run ready`                        | `check:safe` + `build:all` — the full "is it shippable" check                                                                                                                                                                                                   |
| `vp run check:safe`                   | typegen → `vp check` → typecheck → eslint → biome → tests                                                                                                                                                                                                       |
| `vp run check:push`                   | the DB-free CI Quality Gate (no tests; of fallow, the whole-tree dead-code check plus guard, architecture, suppressions and security on the diff) — the `pre-push` hook runs this, `test:changed`, then `fallow:preflight`                                      |
| `vp run typecheck:all`                | real tsc in all 14 workspaces, dependency order                                                                                                                                                                                                                 |
| `vp run typecheck:changed`            | real tsc for the changed workspaces + dependents only — see below                                                                                                                                                                                               |
| `vp run typegen:all`                  | route types for both React Router apps                                                                                                                                                                                                                          |
| `vp run fix`                          | `lint:all` then `format:all` — one command for everything a tool can fix itself; the formatter writes last                                                                                                                                                      |
| `vp run lint:all`                     | Oxlint + eslint + Biome **with autofix**, every workspace                                                                                                                                                                                                       |
| `vp run lint:biome`                   | Biome repo-wide **with autofix** (`--write`, safe fixes only)                                                                                                                                                                                                   |
| `vp run lint:biome:check`             | Biome repo-wide, check only — what CI runs                                                                                                                                                                                                                      |
| `vp run lint:eslint:check`            | eslint over `evals/`, which is not a workspace: the root package carries the script, so `vp run -r lint:eslint:check` reaches it with the workspaces. `vp run lint:eslint` is the autofix form                                                                  |
| `vp run lint:report`                  | write `reports/{oxlint,eslint,biome}/full-latest.json` (gitignored — produced on demand)                                                                                                                                                                        |
| `vp run react-doctor:verify`          | React Doctor gate (ADR-055) — full scope, fails where `react-doctor --blocking` would; writes the report too                                                                                                                                                    |
| `vp run react-doctor:report`          | the same scan, never failing on findings — writes `reports/react-doctor/full-latest.json` (gitignored)                                                                                                                                                          |
| `vp run mutation:report`              | mutation-test `packages/utils` (ADR-119) — writes `reports/mutation/full-latest.json` (gitignored — produced on demand); never fails                                                                                                                            |
| `vp run format:all`                   | `vp fmt .` across the tree                                                                                                                                                                                                                                      |
| `vp run build:all`                    | build every workspace                                                                                                                                                                                                                                           |
| `vp run test:all`                     | every workspace suite plus the root `scripts/` and `evals/` suites — no database needed                                                                                                                                                                         |
| `vp run test:ci`                      | the same suites, `showcase` last so its coverage summary is fresh — run before pushing                                                                                                                                                                          |
| `vp run test:changed`                 | only the suites a diff touched (changed workspaces + dependents, plus root `scripts/`) — see below                                                                                                                                                              |
| `vp run test:evals`                   | the `evals/` suites — not a workspace and outside `scripts/`, so neither `-r` nor `test:scripts` reaches them; chained into `test:all` and `test:ci`, and run in `agent-evals.yml`                                                                              |
| `vp run test:scripts`                 | the root `scripts/` suites — not a workspace, so the `-r` fan-out never reaches it                                                                                                                                                                              |
| `vp run --filter showcase test:smoke` | the DB-bound suites — the only ones that need Postgres, opt-in; see below                                                                                                                                                                                       |
| `vp run --filter showcase test:e2e`   | the browser suite for the grid and its Tab order, the `/evals` pages, the named themes, the text size of controls per pointer, a dialog taller than the window and hydration under a nonce policy — Postgres, opt-in, and not part of `test:ci` or `check:safe` |
| `vp run coverage:merge`               | merged coverage for the fallow gate (DB-free workspaces only) — see below                                                                                                                                                                                       |
| `vp run coverage:report`              | per-workspace + monorepo coverage summary for the PR comment — see below                                                                                                                                                                                        |

`test:all` vs `test:ci`: neither needs a database locally, so the two
differ only in ordering — `test:ci` runs `showcase` last so the PR's coverage
summary is the fresh one. Use `test:ci` before pushing — it is what CI runs on a
push to `main`; on a pull request CI runs `test:changed -- --ci`, chosen by event
in `check-safe.yml`'s Unit Tests job.

**The DB-bound suites exist and are opt-in.** `apps/showcase`'s `*.smoke.test.*`
files each gate on `SMOKE_DB`, which is set in exactly one place —
`vp run --filter showcase test:smoke`, which also sources `docker/local/.env`.
Nothing else sets it, so under `test`, `test:all`, `test:ci` and `test:changed`
those suites skip and no connection is opened. Start Postgres with
`vp run db:up` before running them.

**`@repo/eval-history`'s migrator, ingest, reporting and grade tests, and
`apps/showcase`'s `/evals` public-payload test, are the DB-bound suites CI
runs.** Each gates in-file on `EVALS_TEST_DATABASE_URL`: unset, it
prints why and skips — except under `CI`, where it fails. The Unit Tests job
sets the variable against a Postgres service container; the Fallow Audit job has
none, so the workspace's `test:coverage` excludes `*.integration.test.ts`. The
migrator test drops and recreates schema `evals` in the database the variable
names, so point it at a scratch database, never at `eval_history`. The
migrator's grant tests create and drop roles, which belong
to the whole Postgres server rather than one database, so the user the variable
connects as must be a superuser, or have `CREATEROLE` with a
`createrole_self_grant` that includes `set` (for example
`alter role <user> set createrole_self_grant = 'set, inherit'`). `CREATEROLE`
alone is not enough: the writer test inserts under `set local role` on the role
it created, and from Postgres 16 a non-superuser creator cannot `set role` to it
by default. They use a randomly named role, never `evals_writer`. The ingest and
reporting tests beside it each create and drop a database of their own on that
server, so the user also needs `CREATEDB`; a superuser has both. The showcase's
`/evals` test does the same, and also creates a migrating, a writer and a
reader login role with passwords: it migrates as the first, ingests as the
second and runs every loader as the third.

**`@lcabrera/server`'s session tests** work the same way, on
`SERVER_TEST_DATABASE_URL`: unset, they skip, except under `CI`, where they fail.
They create a database of their own on that server and drop it afterwards, so the
user needs `CREATEDB`. The Unit Tests job sets the variable against the same
service container, and the workspace's `test:coverage` leaves
`*.integration.test.ts` out.

`vp run --filter showcase test:e2e` is the browser suite for the same database.
It is opt-in in the same way: it is not part of `test:ci` or `check:safe`.
Seed first (`vp run --filter showcase db:seed`) and leave `VITE_API_URL` unset
so the routes read the local database. Its global setup also rebuilds the
`/evals` fixtures on the server `DB_*` names: it drops and recreates the
databases `eval_history_e2e` (migrated, then loaded with the fixed history in
`e2e/evals/seedStory.ts`) and `eval_history_e2e_empty` (migrated only), makes
sure `eval_history_e2e_missing` does not exist, and creates or re-passwords the
login role `eval_history_e2e_reader`, so `DB_USER` needs `CREATEDB` and
`CREATEROLE`. Playwright then serves the app three times, one server per
database, and the `evals-empty` and `evals-broken` projects run against the
second and third. Each of those servers sets `SHOWCASE_VITE_CACHE_DIR`, which
`apps/showcase/vite.config.ts` reads as Vite's `cacheDir`, so the three dev
servers each optimise dependencies into their own `node_modules/.vite-e2e-*`
folder instead of racing on the shared `.vite` one. Unset, Vite keeps its
default cache, so a dev server started by hand behaves as before.

`test:scripts` is chained into both, and needs to be: root `scripts/` is **not a
workspace**, so `vp run -r test` never reaches it. That is why the logic behind
`commit:verify`, `coordination:verify` and `docs:verify` went untested for as
long as it did — a gate whose decision logic silently stops matching reports
exactly what compliant input reports, which is nothing.

`test:changed` runs only the suites a diff touched, for a fast local loop, and
this paragraph is the one statement of what that selection is — every other
surface points here. It diffs the working tree against the branch point
(`git merge-base` with `origin/main`; override the base with
`TEST_CHANGED_BASE`), maps changed files to workspaces, and adds every workspace
that transitively **depends on** them — so a `packages/ui` edit still exercises
`apps/showcase`. It prints a per-workspace summary of what runs and what is
skipped. Only the few files that change how every workspace resolves its tests —
`pnpm-lock.yaml`, `pnpm-workspace.yaml`, the root `vite.config.ts`, and the
shared config packages `gates.affectedTests.globalPackages` names in
[`devkit.config.json`](devkit.config.json) — force the
full suite (a real dependency change always bumps the lockfile). The root
suites no workspace selection would ever reach are selected by
`gates.affectedTests.rootSuites` in [`devkit.config.json`](devkit.config.json),
which names the paths whose change can fail each one; `vp run test:changed --
--dry-run` prints what a diff selects. **`test:scripts` is selected on every
change, a docs-only one included**: a scan of its sources finds reads under
nearly every top-level directory, so a narrower list would be one more roster to
fall behind, and the suite costs seconds. `test:evals` is the selective one.
`scripts/lib/gate-rosters.test.mjs` fails when a root test task `test:ci` runs
is missing from that roster, when `test:scripts` stops matching every path, and
when a path `test:evals` imports or names does not select it. Affected workspaces run plain `test`; with
`--ci` (`repo-test-changed --ci`) `showcase` runs its coverage
`test:ci` last, mirroring the root `test:ci` ordering. `--dry-run` prints the
`vp run` commands without executing them. CI's Unit Tests job (and its coverage
report) scope to the diff on pull requests; pushes to `main` still run the full
`test:ci`.

`typecheck:changed` applies the same change-based selection to the Quality Gate's
slowest per-workspace step — real `tsc` across all 14 workspaces. It runs
`typecheck` only for the changed workspaces plus their dependents (a type error a
diff introduces surfaces where the type is used, which the dependents walk covers),
falling back to the full run on the same shared/root triggers and on pushes to
`main`. The generic runner is `repo-run-changed <task>`; `vp check`'s
repo-wide tsgolint pass still type-checks every PR as a net. CI's Quality Gate uses
it on pull requests and posts the per-workspace selection to the job summary.

The **coverage pair** has the same two modes, and which one you get is the
argument, not the task. `vp run coverage:merge` and `vp run coverage:report` run
every workspace on their roster; adding `-- --changed` scopes each to the
workspaces the diff touched, which is what CI does on a pull request. Both
rosters live in `devkit.config.json` under `gates.coverage` — no list is copied
here, and
[`docs/tooling/coverage-reporting.md`](docs/tooling/coverage-reporting.md) is
where the two lanes are told apart. `--changed` takes the file list on **stdin**,
so both root scripts route through `scripts/changed-files.sh --if-arg --changed`,
which feeds the diff only when that flag is present and otherwise execs the bin
untouched — a full run then needs no merge base, and a changed run cannot
silently read an empty list. That last part is not theoretical: an unfed
`--changed` writes an empty coverage file and exits 0, and the fallow audit
falls back to the estimate that reports simple code as a CRAP breach.

### Dependencies

| Command                | Runs                                                                                                          |
| ---------------------- | ------------------------------------------------------------------------------------------------------------- |
| `vp run deps:audit`    | the advisory gate — `vp pm audit --json` piped into `repo-verify-deps-audit`                                  |
| `vp run deps:lockfile` | `vp dedupe --check` — fails when a fresh resolve would change `pnpm-lock.yaml`                                |
| `vp run deps:peers`    | `pnpm peers check` — fails when any workspace has an unmet or out-of-range peer dependency                    |
| `vp run deps:refresh`  | one-command dependency refresh — pnpm clean → taze (catalog) → vp install → vp dedupe → open a build(deps) PR |

`deps:audit` fails on a known vulnerability at `moderate` or above that has no
live allowance in `docs/agents/dependency-advisories.json`, and also on an
allowance that has expired or that matches nothing in the tree. It **needs the
registry**, and refuses a report that walked no dependencies — an unreachable
registry produces the same empty advisory list as a healthy tree, so the gate
fails rather than reporting clean. Raise the floor for one run with
`vp pm audit --json | repo-verify-deps-audit --minimum high`.
It runs in CI's Quality Gate and daily in `deps-audit.yml`, but deliberately not
in the `pre-push` hook, which must work offline. What to do when it fires is
[`docs/agents/dependency-advisories.md`](docs/agents/dependency-advisories.md).

`deps:peers` exits non-zero when an installed package's peer range is not met
by what the lockfile resolved. The exit code is the signal, not the listing:
when several workspaces share one unmet peer, `pnpm peers check` can name fewer
of them than have the problem, so read the listing as a sample. No
other check sees an unmet peer — the type pass, the tests and the lint pass all
run against whatever version was installed — so a hand-moved major can leave a
plugin outside the range it was built for while every other gate stays green.
`vp` does not wrap `pnpm peers`, so the task calls pnpm directly. It reads the
installed tree and needs no registry, and runs in CI's Quality Gate and in
`check:safe`.

`deps:lockfile` exits non-zero when resolving the manifests again, through the
pnpmfile hook, would write a different lockfile, and prints the difference. A
`--frozen-lockfile` install cannot see that drift: it trusts the lockfile while
the `pnpmfileChecksum` matches, and that checksum covers `.pnpmfile.cjs` alone,
not the modules it requires
([ADR-139](docs/decisions/ADR-139-typescript-7-everywhere-with-typescript-6-for-eslint.md)).
Running `vp dedupe` writes the lockfile the check expects. The check also fails
a lockfile that keeps an older version where a newer one already in the
lockfile satisfies the range, and `vp dedupe` fixes that the same way. It runs
with `--prefer-offline`, so it reaches the registry only for metadata missing
from pnpm's cache, but with a cold cache it **needs the registry**. It runs in
CI's Quality Gate and in `check:safe`, and deliberately not in the `pre-push`
hook, which must work offline — the same reason `deps:audit` stays out of it.

`deps:refresh` (`scripts/deps-refresh.sh`) bumps the pnpm catalog and every
`package.json` to their latest in-range versions, then opens the issue, branch
and PR. It reaches for `pnpm clean` directly, a command vp does not wrap, runs
taze through `vp dlx`, and it stops rather than auto-merging: a failing quality
gate leaves the branch for a human. `-- --dry-run` previews what would move
without changing anything. The pnpm-direct policy nuance is tracked in issue #334.

**It moves `.node-version` too**, and the commit and PR say so rather than listing
it among the packages. CI resolves the runtime from that pin, so the gate runs on
the new Node before the PR can merge; local checkouts do not inherit it, because
the vp shim is system-first. After a refresh that moved the pin, install that Node
and repoint your default — otherwise your pre-push gate runs a different runtime
than CI does.

**A gate failure is resumable — do not re-run the full refresh.** The stop leaves
the issue, branch and commit in place but no PR, and a second full run would open
a duplicate issue and branch. Fix the findings, commit them on the same branch,
then finish with `-- --open-pr`: it pushes (the gate runs again) and opens the PR
with the same generated description, recovering the moved-versions list from the
commit the first run wrote. Its Impact Analysis reports any source commits the
gate forced, rather than claiming the diff is manifests-only.

**It ends the resolve with `vp dedupe`.** A lockfile regenerated from nothing
can keep an older version where a newer one it also holds satisfies the range,
and `deps:lockfile` fails that in CI's Quality Gate. Deduplicating before the
commit keeps the refresh PR's own gate from stopping on it.

**A run can land with no version moved at all.** `pnpm clean --lockfile`
regenerates the lockfile from nothing, so it drops resolutions no manifest reaches
any more — a real change worth committing, not formatting churn. Regeneration is
idempotent, so a lockfile with nothing stale in it regenerates byte-identical and
the script exits without opening anything.

### Dev & prod servers

| Command                 | Runs                                             |
| ----------------------- | ------------------------------------------------ |
| `vp run dev:showcase`   | the showcase frontend — Postgres is all it needs |
| `vp run start:showcase` | the built showcase                               |

Every table route in `apps/showcase` serves its own rows from Postgres, so
the showcase needs nothing but a database — see
[the app's data-sources doc](apps/showcase/docs/data-sources.md).

**`start:showcase` additionally needs the two auth variables set**, and
`dev:showcase` does not. `@react-router/serve` defaults `NODE_ENV` to
`production`, which is outside the modes where the published auth defaults
apply, so the first request touching auth refuses until `AUTH_TOKEN_SECRET` and
`AUTH_DEMO_PASSWORD_HASH` are set. The app's tracked env example says what to
put in them.

**The external-API lane still exists, and nothing in this repository serves it.**
Setting `VITE_API_URL` points the same routes at an external server instead of
this app's own loaders. To exercise it you supply that server: it must serve the
paginated row and filter-option endpoints the routes call, over the column lists
in `apps/showcase/src/routes/*/config/`, which are the contract
([the app's data-sources doc](apps/showcase/docs/data-sources.md) describes
both transports). No such server ships from here, and the lane is not needed to
run the showcase — every table route reads Postgres in process. (An app-level
`.env` is loaded after the variable is exported, so one that sets `VITE_API_URL`
itself wins — that is the local override of the local override, and it is
deliberate.)

### Database

| Command                            | Does                                    |
| ---------------------------------- | --------------------------------------- |
| `vp run db:up`                     | start local Postgres                    |
| `vp run db:status`                 | container status                        |
| `vp run db:down`                   | stop it                                 |
| `vp run --filter showcase seed`    | create + seed the showcase's own tables |
| `vp run --filter showcase db:seed` | bring up + seed                         |

`seed` and `db:seed` are **workspace scripts, not root scripts** — they need the
`--filter` (or run them from the workspace directory). **Each side owns its own
runner**
([ADR-071](docs/decisions/ADR-071-split-the-demo-database-setup.md)), applied
through `pg` so it needs only Docker and Node. The showcase's runner applies
`apps/showcase/db/setup_large_data.sql` and then the `enterprise_orders`
definition `devkit` ships to a `full` tree, read in place with its row bound
raised for load testing. That shipped file is the one definition of the table.
Seeding the showcase is what creates `enterprise_orders`. It
reads env from `docker/local/.env` and then the workspace's own `.env`; the
frontend proxies `/api` to `http://localhost:3001` for the external-API lane.

### Fallow static analysis

Configured once at the repo root (`.fallowrc.json`); it auto-detects every
workspace. Scope any of these with `-w`, e.g. `-w 'apps/showcase'`. Full
policy — entry rules, the CRAP/coverage trap, output conventions — is in
[AGENTS.md → Fallow Static Analysis](AGENTS.md#fallow-static-analysis-run-from-repo-root).

| Command                          | Does                                                                                                                                                                                                                                                                                                                                                |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `vp run fallow:full`             | full scan                                                                                                                                                                                                                                                                                                                                           |
| `vp run fallow:dead-code`        | dead code only                                                                                                                                                                                                                                                                                                                                      |
| `vp run fallow:dead-code:verify` | the whole-tree dead-code gate: exits 1 on any error-severity dead-code finding, inherited or new. `check:push`, `check:safe` and the Fallow Audit job chain it                                                                                                                                                                                      |
| `vp run fallow:health`           | complexity / health                                                                                                                                                                                                                                                                                                                                 |
| `vp run fallow:dupes`            | duplication                                                                                                                                                                                                                                                                                                                                         |
| `vp run fallow:audit`            | PR-style gate (`--base main`)                                                                                                                                                                                                                                                                                                                       |
| `vp run fallow:refresh-report`   | regenerate the complexity threshold report                                                                                                                                                                                                                                                                                                          |
| `vp run fallow:report`           | full scan + `fallow.raw.json` in a timestamped run dir; echoes the dir                                                                                                                                                                                                                                                                              |
| `vp run fallow:preflight`        | the audit exactly as CI runs it: `coverage:merge -- --changed`, then the gate against `TEST_CHANGED_BASE` (default `origin/main`). The `pre-push` hook runs this                                                                                                                                                                                    |
| `vp run fallow:guard`            | prints the architecture rules that bind each changed source file. It reports and cannot fail until boundary zones are configured in `.fallowrc.json`                                                                                                                                                                                                |
| `vp run fallow:architecture`     | fails on an import cycle or a boundary violation in a changed source file                                                                                                                                                                                                                                                                           |
| `vp run fallow:suppressions`     | fails when a changed source file carries a `fallow-ignore` marker, unless a live entry of `docs/agents/false-positives.json` names the marker's case for the same file and kind ([ADR-147](docs/decisions/ADR-147-suppress-a-finding-only-after-a-blind-panel-confirms-a-false-positive.md))                                                        |
| `vp run fallow:security`         | fails (exit 8) on a security candidate that the diff's changed lines introduce                                                                                                                                                                                                                                                                      |
| `vp run fallow:coverage-gaps`    | fails on a coverage gap the diff introduced: a new source file, or an export on a changed line, that no test reaches. Static: reads imports, not coverage data                                                                                                                                                                                      |
| `vp run fallow:mutation`         | mutates the changed lines, one workspace at a time, and fails on any mutant the tests let survive, or never run in a file that tests import. Files outside every workspace get one run from the repository root. Skips every `*.stylex.ts` file. Passes `--allow-dirty`, so uncommitted work is mutated too, and `--setup-timeout 30m` (note below) |
| `vp run fallow:similar-code`     | fails on a similar-code candidate touching a changed file, and refuses to run until `fallow similar-code setup --local` has installed its model. In no gate yet                                                                                                                                                                                     |

Always feed the audit real coverage:
`vp run fallow:audit --base main --coverage reports/fallow/coverage/coverage-final.json`
(produce it with `vp run coverage:merge`). Without it fallow _estimates_ coverage
and reports trivially simple code as `critical`.

The seven gates from `fallow:guard` down run `repo-fallow-gate` over
`scripts/changed-files.sh`, so they read the files changed since the merge base
with `TEST_CHANGED_BASE` (default `origin/main`), untracked files included. Pass
files after `--` to check those instead. `suppressions`, `coverage-gaps` and
`similar-code` exit 0 on a finding when fallow runs them bare, so the bin reads
their JSON report and decides. `fallow:mutation` waits up to 30 minutes for
each test-runner process to start and finish its baseline run, against fallow's
default of 2; set `REPO_FALLOW_GATE_MUTATION_SETUP_TIMEOUT` (`10m`, `1h`) to
change it. `check:safe` chains every gate except
`fallow:similar-code`; `check:push` chains guard, architecture, suppressions
and security, and leaves coverage-gaps and mutation to `check:safe` and CI.

`fallow:dead-code:verify` runs with `--no-cache`. Fallow's incremental cache
keeps an import it recorded as unresolved, so a scan that ran before
`typegen:all` generated the route types would otherwise fail the gate on
`+types` imports that resolve in the tree.

### Micro-benchmarks

| Command                  | Does                                                                                 |
| ------------------------ | ------------------------------------------------------------------------------------ |
| `vp run bench:array-ops` | time the five array-operation shapes ADR-054 chooses between (`--json` for raw data) |

Not part of any gate — it exists so the performance claims in
[ADR-054](docs/decisions/ADR-054-array-operation-hierarchy.md) and the array-operation
table in [`.claude/rules/typescript.md`](.claude/rules/typescript.md) can be re-derived
instead of trusted. Prefer re-running it over quoting a remembered figure; the **ordering**
is what the guidance rests on, not the absolute timings.

### Publishing the public packages

The public packages that build (every one but `@lcabrera/ui`) emit `dist`
because a `.ts` file inside `node_modules` is not loadable — Node refuses to
strip types there (`ERR_UNSUPPORTED_NODE_MODULES_TYPE_STRIPPING`), and Vite
externalizes dependencies for SSR by default, so source-shipping fails when a
consumer's server starts rather than when it typechecks.

`exports` still points at `src`, so **nothing in this repo has to build first**;
pnpm substitutes `publishConfig.exports` (pointing at `dist`) at pack time. That
substitution is a **pnpm** extension — `npm pack` ignores it and produces a
tarball a consumer cannot load — which is why `publish:verify` checks the packed
tarball and asserts the release path is still the pnpm one
([ADR-073](docs/decisions/ADR-073-publishing-gates-check-the-packed-tarball.md)).
`@lcabrera/ui` is deliberately excluded from the build — StyleX derives theme
identity from the source path, so it ships source and the consumer's own plugin
compiles it.

| Command                                | Does                                                                                                                                                                                                                                    |
| -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `vp run packages:build`                | build the publishable packages (`vp pack` → `dist` with `.d.mts` and sourcemaps)                                                                                                                                                        |
| `vp run publish:verify`                | pack each one with pnpm and check the tarball — exports, files, a declaration for every built module, and a real consumer import from outside the repo                                                                                  |
| `vp run publish:verify -- --write`     | regenerate `publishConfig.exports` from `exports`                                                                                                                                                                                       |
| `vp run publint:verify`                | pack every public package (the `suppressions:packages` roster) with pnpm and run publint over each tarball at error level — one result line per package; a planted export pointing at a missing file must be reported, or the run fails |
| `vp run api-surface:verify`            | diff each public package's exported type surface against its tracked snapshot; require a changeset for a breaking change                                                                                                                |
| `vp run api-surface:verify -- --write` | regenerate the surface snapshots under `reports/api-surface/`                                                                                                                                                                           |
| `vp run attw:verify`                   | run Are The Types Wrong? over the built public packages — do the published types resolve for a consumer?                                                                                                                                |
| `vp run shipped-docs:verify`           | pack each one and read every document in the tarball — does it still read with only that package on disk?                                                                                                                               |

`shipped-docs:verify` is the same instrument aimed at the documentation. The
in-repo doc gate asks whether a path resolves **here**, which is the inverted
question for an installed file: a link can resolve perfectly in this tree and
point at nothing under a consumer's `node_modules`. So it packs, reads the
markdown back out of the tarball, and fails a relative link that leaves the
package, a link to a file `files` excluded, a path anchored at one of this
repository's own directories, and a decision cited with no absolute URL on the
line. Which directories count as this repository's is
`gates.shippedDocs.repoOnlyDirs` in [`devkit.config.json`](devkit.config.json).
It refuses an empty package roster, and any single package that ships no
readable document, rather than reporting a pass over nothing — asked per
package, because `@lcabrera/ui`'s whole shipped corpus is its root README and a
roster-wide total would hide losing it behind its neighbours. The tarballs it
reads carry `dist/`, so whether a link into the built output resolves depends on
the build that preceded it.

Run `packages:build` **before** any step that reads a built package's
`dist/`, directly or through its packed tarball: `publish:verify`,
`publint:verify`, `api-surface:verify`, `attw:verify`, `shipped-docs:verify`
and `tarball:verify`. `workspace:verify` packs built packages too, and runs `packages:build` itself
first. `tarball:verify` is the one of them that runs code from `dist/`: it packs
`@lcabrera/server`, which publishes its build, and runs its `lcabrera-backup`
bin from the installed tarball with `--help`. The bin is
`dist/backup/backup.bin.mjs`, so without a build the tarball holds neither
the bin nor the files its exports name, and the gate fails on both before
the probe runs. `@lcabrera/api` and `@lcabrera/utils` are packed and
installed beside it because `@lcabrera/server` depends on them; they publish
`dist/` too, and only `devkit`, `repo-standards` and `create-lcabrera-stack`
ship source. `check:safe` builds once ahead of all of them, and CI's Quality
Gate runs the build as its own step ahead of the first, so each one checks the
current source rather than an earlier build's `dist/`. With no `dist/` there is no artifact to check,
and `publish:verify`, `api-surface:verify` and `attw:verify` **fail** rather
than reporting a pass they did not earn (ADR-073).
`publish:verify` and `publint:verify` also need pnpm on PATH, which running
them through `vp` provides. `publint:verify` has no unbuilt refusal of its own:
with no `dist/`, every `publishConfig.exports` target of a package that builds
names a file the tarball does not hold, and publint reports each one. The
packages that ship source lint the same either way.
`ui` ships source, so its surface is always checked. The API-surface snapshot and
its `ui`-vs-built split are
[ADR-046](docs/decisions/ADR-046-public-api-surface-snapshot.md).

**Which packages these watch is `publishing.publicPackageDirs` in
[`devkit.config.json`](devkit.config.json)**, not a list inside the gate: they
run from `@lcabrera/repo-standards`, which ships to other repositories and cannot
carry this one's roster. A new public package is added there in the same commit
as its manifest — until it is, its surface is not under the ratchet and nothing
says so. Deleting the roster does not quietly disable them: both gates refuse an
empty one rather than passing over nothing.

### Releasing a package

Versions are chosen by people, bumped by one command, and published by CI.

| Command                    | Does                                                                                                                                                                                                                                                                                                                                                                                                           |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `vp run changesets:verify` | fail when a file a published package ships changed since the base (`--base <ref>`, else `TEST_CHANGED_BASE`, else `origin/main`) with no changeset added or edited in this change naming that package — "ships" is what the tarball `pnpm pack` writes holds, so a test or a file outside `files` needs none; a package whose `version` the change itself moves needs none, which is how the version PR passes |
| `vp run release:add`       | write a changeset — pick the packages and patch/minor/major, say what changed                                                                                                                                                                                                                                                                                                                                  |
| `vp run release:audit`     | read the manifests already on npm and check what a consumer would get                                                                                                                                                                                                                                                                                                                                          |
| `vp run release:plan`      | per package: local version vs npm, and what CI would publish right now                                                                                                                                                                                                                                                                                                                                         |
| `vp run release:status`    | show what would be released, versus `origin/main`                                                                                                                                                                                                                                                                                                                                                              |
| `vp run release:version`   | consume the changesets: bump versions, write per-package changelogs, then raise every shipped range floor to the new versions; if that raised a floor and the changesets did not move `@lcabrera/devkit`, add a devkit patch changeset naming the floors and version again                                                                                                                                     |

The loop: a change that affects consumers carries a changeset in the same PR
(`vp run release:add`). `changesets:verify` enforces the part that is a changed
file in a package's tarball; a `catalog:` range changed in `pnpm-workspace.yaml`
reaches every manifest that names it without changing such a file, so review
still owns that case. When you want to cut a release, run
`vp run release:version` and open an ordinary PR with the result. Merging it
triggers [`release.yml`](.github/workflows/release.yml), which builds, publishes
every package whose version is not yet on npm, and opens a GitHub Release for it.

`release:plan` is that workflow's own gate, runnable locally: it asks the
registry package by package, so an unrelated package's pending changeset no
longer suppresses the whole release (#620). `release:status` answers a different
question — what the _changesets_ would do at the next `release:version` — so the
two disagreeing is normal, and the gap between them is the release cycle.

Two deliberate constraints, both explained in
[AGENTS.md](AGENTS.md#releasing-changelog--labels) and in full in the `releasing`
skill:
the version PR is **not** opened by a bot, and the **first** publish of each
package must be done by hand before trusted publishing can take over.

That first publish has a script, because an npm version is permanent and the
ways to get it wrong — stale checkout, wrong account, publishing before the
version bump merged — are all undoable only by never making them:

```bash
npm login --auth-type=legacy                      # once
bash scripts/publish-bootstrap.sh --dry-run       # checks everything, sends nothing
bash scripts/publish-bootstrap.sh                 # publishes
```

It is safe to re-run: a package already on the registry at its current version is
skipped, so a run that fails halfway can simply be repeated. Needed once per
package, ever.

### Auditing the published manifests

`publish:verify` answers "is the tarball this repo would produce correct?".
`release:audit` answers the other one — "is what is **already on npm** still
correct?" — by fetching each published manifest and checking it.

```bash
vp run release:audit                                  # every published version
vp run release:audit -- @lcabrera/eslint-plugin       # one package
vp run release:audit -- @lcabrera/eslint-plugin@0.1.0 # one version
```

Two questions asked of every version: does an `exports` target point inside
`src` (in a package this repo _builds_ — `@lcabrera/ui` ships source on purpose),
and does any dependency range still carry `catalog:` or `workspace:`? The second
is what makes a package uninstallable: npm has no handler for either protocol and
aborts with `EUNSUPPORTEDPROTOCOL` before it ever reads `exports`.

Nothing else here can see this. `publish:verify` packs with pnpm — it must,
since the `publishConfig.exports` swap is a pnpm extension (ADR-073) — so a
defect that exists only in an `npm pack` tarball is invisible to it permanently.
That is how `@lcabrera/eslint-plugin@0.1.0` shipped uninstallable with every gate
in this repo green (#730).

**It observes drift; it cannot prevent it.** A hand-publish reaches the registry
without passing through anything here, and a green `release:audit` says the
registry was correct when it was read — not that it cannot drift. An npm version
is immutable, so a finding is resolved by publishing a corrected version and
`npm deprecate`-ing the broken one; the audit then reports that version without
failing, unless a dist-tag still points at it. It runs on a schedule rather than
per PR, because the registry is not a property of a pull request and no commit
can repair an artifact that already shipped —
[ADR-077](docs/decisions/ADR-077-audit-every-published-version-and-report-rather-than-block.md)
records both decisions.

An unreachable registry **fails**, and so does a run that resolved **no**
manifest at all — a registry answering 404 to everything (a proxy, a wrong
`npm_config_registry`, an auth failure serving 404 rather than 401) would
otherwise print every package as "not on npm" and exit 0. A single 404 is still
tolerated, because that is how a package awaiting its first publish presents;
what fails is asking about packages and resolving none of them. A supply-chain
check that reports clean because it could not run is worse than none, because it
is believed — the same property [`deps:audit`](#dependencies) is built around.

### AI config & skills tooling

| Command                           | Does                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| --------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `vp run commands:verify`          | check this file still matches reality                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `vp run scripts:verify`           | check the tooling-script size ceiling, over the files [`.claude/rules/scripts.md`](.claude/rules/scripts.md) binds (`--write` rebaselines)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `vp run scripts:exits:verify`     | fail any tooling script calling `process.exit()` instead of setting `process.exitCode`, over the same files as `scripts:verify`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `vp run seeds:verify`             | check no file `packages/devkit` ships names this repository — its package names, its secrets or its task runner; the forbidden words are derived from the repository, so a new workspace is covered the day it is added                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `vp run classification:verify`    | check every file `packages/devkit` ships is covered by a row in its [`CLASSIFICATION.md`](packages/devkit/CLASSIFICATION.md), and every asset path a row names still matches a shipped file                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `vp run shipped-ranges:verify`    | check every dependency range in the workspace assets `packages/devkit` ships, and in the range constant `devkit create` writes from, admits the version this repository publishes for that package and the minor after it, and admits no release older than that version; it scans every shipped data file for those package names and reads declarations from the manifests and workspace catalogs among them, so a file naming one and yielding no declaration of it fails, per file, whether its reader went quiet or it left the reader's set entirely. Only `catalog:` and `workspace:` are exempt from judgement; an `npm:`, `https:` or `file:` specifier pins an artifact and is refused                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `vp run shipped-ranges:raise`     | raise every `@lcabrera/*` range floor `packages/devkit` ships — in its workspace assets and in `TOOLCHAIN_RANGES` — to the version in this checkout; a no-op on a tree already in step. `release:version` runs the same raise                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `vp run lint:plugins:verify`      | prove every Oxlint plugin family is loaded, that no workspace config declares `fmt`, `lint` or `staged` at the top level of any object its default export or a `defineConfig` call resolves to, including a call's arguments, as a written, shorthand or quoted key or through a spread of a local object ([ADR-042](docs/decisions/ADR-042-oxlint-config-at-the-root.md)), and that the Oxlint and Biome workspace rosters each classify every workspace exactly once, and that Oxlint still reports `react-hooks(exhaustive-deps)` and `react(exhaustive-effect-dependencies)`, which the eslint config no longer backs up, and every rule the lint config turns on by name, at the top level or in an override, each through a planted probe at a path that entry applies to; a named rule with no probe fails it                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `vp run lint:eslint:verify`       | prove the **eslint** pass still runs its rules — plants a misordered import and requires `perfectionist/sort-imports` to report it (#472), in each probe workspace and, under `evals/`, through the whole `vp run -r lint:eslint:check` fan-out so the root pass is covered too (#1383)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `vp run suppressions:verify`      | check every package on the never-baseline roster carries no unapproved suppression, that every ESLint, Oxlint, Biome or React Doctor marker outside the roster names a case, and that every false-positive marker matches one live entry of `docs/agents/false-positives.json` backed by a three-model panel that ruled unanimously, or by the owner's FALSE_POSITIVE ruling on a split or `fixed` case (see [the panel's rules](docs/agents/false-positive-panel.md) and [the register protocol](docs/agents/public-package-suppressions.md))                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `vp run adjudicate`               | open a false-positive case (`-- <analyzer> <file>:<line>[-<end line>]:<rule> [--trace <target>] [--pr <n>]`): re-runs the analyzer, refuses a finding it no longer reports, and writes the finding, its explanation and trace, and the flagged code to a `case.json` under `docs/agents/adjudications/`, in a directory named after the case. It takes no free text. When HEAD does not hold the flagged lines, the case names a `git stash create` snapshot of the working tree, which runs no hook and moves no ref; it refuses when there is nothing to snapshot or the snapshot lacks the lines, as it does for an unstaged new file                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `vp run adjudicate:panel`         | run the blind panel on an open case (`-- FP-nnnn --builder-model <id> [--judge <model> --judge <model>] [--adversary <model>]`; `--builder-model` is recorded in the envelope for the verdict history and does not bar that model from a seat): `fp-judge` twice and `fp-adversary` once, in parallel on three distinct models through the Claude subscription, each in a `git archive` export of the case's commit with only Read, Glob and Grep, refused outside that tree. It applies the decision rule in [`docs/agents/false-positive-panel.md`](docs/agents/false-positive-panel.md) §5, and on a dismissal writes the list entry and an unposted upstream draft. Every outcome writes its envelope beside the case, so every verdict is committed and no case number is reused. A new case takes the next number after every case in the working tree and on the default branch. Exit 1 on a malformed verdict or a changed working tree                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `vp run adjudicate:rule`          | record the repository owner's ruling on a split or `fixed` case (`-- FP-nnnn --verdict <FALSE_POSITIVE\|REAL> --by <login> --reference <https url> [--at <YYYY-MM-DD>]`, `--at` today by default) as `owner_ruling` in its `FP-nnnn.json`. A FALSE_POSITIVE ruling also writes the `docs/agents/false-positives.json` entry and prints the marker; a REAL one writes only the ruling. The list entry expires six months after the ruling's date. Exit 1 on a case with no panel record, a ruling already recorded, a ruling the envelope schema refuses, an `--at` later than today or so old its entry has already expired, a case the false-positive list already holds, or a FALSE_POSITIVE ruling whose `case.json` is gone ([ADR-147](docs/decisions/ADR-147-suppress-a-finding-only-after-a-blind-panel-confirms-a-false-positive.md))                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `vp run suppressions:list`        | print every suppression reaching a public package, approved or not                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `vp run suppressions:packages`    | print the never-baseline roster itself, one workspace directory per line — the one answer every other document cites instead of keeping its own copy                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `vp run docs:verify`              | check every documented repository path resolves (`--write` prunes resolved baseline entries; `--accept <doc> <ref> --reason "…"` grandfathers one)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `vp run package-refs:verify`      | check no published package's docs name one of this repo's apps                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `vp run departed:verify`          | check nothing names a product or workspace that left this repository — the roster is [`scripts/departed-names.json`](scripts/departed-names.json)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `vp run renames:verify`           | check no document still names a file this change renamed away — scoped to the diff, which is what lets it check bare filenames at all (`--base <ref>`, default `origin/main`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `vp run route-names:verify`       | check every `*.types`/`*.constants` file in a route folder names an artifact that folder holds — the half of `local-rules/domain-folder-filename` an ESLint rule cannot reach (#613)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `vp run inventory:verify`         | check every `*.util.ts`/`*.util.tsx` value export (`export const`/`export function`; type-only exports are out of scope) is named (in backticks) somewhere in its tree's own `INVENTORY.md` (`--write` regenerates `scripts/inventory-drift-baseline.json`, reviewed as a JSON diff)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `vp run adr:verify`               | check ADR home, filename, heading, number uniqueness, each home's index, and each record's `governs` block and required sections; prints the next free number (`--write` prunes the baseline and regenerates the indexes, then still fails on any record finding it cannot fix; `--adopt` writes the baseline once)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `vp run adr:new`                  | scaffold an ADR from [`_TEMPLATE.md`](docs/decisions/_TEMPLATE.md) with the next free number — `-- "<title>" [--home repo\|app] [--slug <s>] [--dry-run]`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `vp run adr:list`                 | print every ADR with its title, per home — the listing each home's index deliberately does not carry ([ADR-075](docs/decisions/ADR-075-the-index-does-not-list-the-adrs.md)); `-- --package <workspace-directory-name>` narrows it to the decisions governing one, and refuses a name that is missing or answers to no workspace                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `vp run devkit:sync`              | materialise the shipped files into this repository from [`packages/devkit`](packages/devkit/CLASSIFICATION.md) — a locally modified file is reported and kept, never overwritten; `-- --profile repo` also places the workflows, hooks, templates and `COMMANDS.md`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `vp run devkit:doctor`            | report what differs between the materialised copies and the package; `-- --check` fails on a difference, `-- --verbose` also lists acknowledged edits, `-- --profile <name>` reads a profile other than the configured one, `-- --accept <path> --reason "…"` acknowledges ONE                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `vp run devkit:closure`           | measure what a directory references but does not contain — `-- <dir> [<dir> ...]`, or `-- --shipped` for every file the package places, in every profile (`-- --profile <name>` narrows it to one); lists each file no resolver reads as unchecked without failing on it; the instrument behind the classification table                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `vp run devkit:closure:shipped`   | `devkit:closure -- --shipped` under a name that takes no arguments, so a gate chain, a CI step and a requirement's `command` evidence can all name it                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `vp run devkit:check`             | fail when this repository's materialised copies differ from the package — the drift gate, since consuming the kit's own output is only a guarantee if something checks it                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `vp run tarball:verify`           | pack the distributed packages, run publint over each tarball at error level (one result line per package; a planted export pointing at a missing file must be reported, or the run fails), install them into a scratch repository outside this tree, and run every declared bin — the only check that sees what a consumer actually receives                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `vp run workspace:verify`         | create a `full`-rung tree with the packed `devkit` in a scratch directory, install every `@lcabrera/*` package it resolves from a tarball packed from this checkout and served by a scratch registry, and run its own `lint:check`, `typecheck:all`, `fmt --check .`, `test:all`, `build`, then `lint:all`, then every command in its `devkit.config.json` (`test` and `audit` must be set and non-empty; `audit` needs npm and fails on a report that walked no dependencies). It fails on a declared range the packed version misses, a package installed from npm instead, an unmet peer `pnpm peers check` reports, a missing blueprint file, a `build` with no server entry, a client or server bundle whose `Table` the React Compiler skipped, or a page built with the Vite example of the installed `@lcabrera/ui` README in which it did ([ADR-202](docs/decisions/ADR-202-compile-the-installed-ui-and-no-other-package.md)), a class field with no initializer missing at runtime from the server bundle that build writes or from a second build under the `workspace` blueprint's app config (the gate commits a probe route to the tree for this), a `vp run start` that does not serve `/` with HTTP 200, a missing `devkit`, `repo-verify-commit` or `repo-verify-branch` bin, a task that changes a committed file, a `devkit init --upgrade` that adds a task or changes a committed file, a `core.hooksPath` other than `.githooks` after `create` or after an install that started with it unset and ran without `CI`, as a developer's clone does, a `commit-msg` hook that accepts a malformed message or refuses a Conventional Commit, or, against Postgres (the `DEVKIT_TREE_DB_*` settings, or the tree's own `db:up` without them), a seed or `test:smoke` that fails, or a sorted or filtered page whose rows differ from what SQL returns. It then creates a `monorepo`-rung tree from the same tarballs, whose application files partly differ, and runs the same tasks in it, `lint:check` to `lint:all` ([ADR-125](docs/decisions/ADR-125-the-created-tree-gate-installs-the-checkout.md)). It runs in CI and in `check:safe` |
| `vp run registry-tree:verify`     | the same tree from the published `create-lcabrera-stack`, installed from npm alone with pnpm's minimum release age lifted — what a user gets today, and what one gets a day after a publish. It also fails when the React Compiler skipped the installed `@lcabrera/ui`, as `workspace:verify` does. `release.yml` runs it after a publish and `created-tree-registry.yml` on demand; no pull-request gate does, since a change moving two packages fails it until both publish                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `vp run viteplus:verify`          | check AGENTS.md has no Vite+ managed block rendering content — the markers are removed so `vp install` cannot refill them; this catches them coming back (`--write` re-empties a refilled one)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `vp run configs:verify`           | check no formatter/linter config file exists that no engine reads — fmt and lint are configured once in the root `vite.config.ts` (ADR-042), so a `.oxfmtrc.json`/`.prettierrc` beside it is a decoy                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `vp run conflict-markers:verify`  | check no tracked text file carries a merge-conflict marker at the start of a line, including the forms the formatter rewrites one into (nested block quotes, a table cell, an indented or escaped line) — `git diff --check` and a search for the raw marker miss them; a lone `=======` is reported unless it is shaped like a setext or reStructuredText heading, and a tracked file it cannot read fails the run                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `vp run harness:verify`           | check every skill, path rule and subagent conforms — parseable frontmatter, the fields its loader reads, every path it names resolving, a description that says when to use it without claiming every task, and no symbolic link anywhere under a root or on the way to one; the roster is read from `.github/skills`, `.claude/rules` and `.claude/agents` on each run, and `.claude/skills` and `.agents/skills` are also checked for links                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `vp run evals:annotate`           | record a timeline note in `evals.eval_annotation` (`-- --kind <model-change\|harness-change\|incident\|note> [--at <ISO time>] "<text>"`) in the database `EVALS_DATABASE_URL` names, under the GitHub actor or the local part of git's `user.email`; exit 1 on an unknown kind, a blank text or an invalid time — see [`packages/eval-history/README.md`](packages/eval-history/README.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `vp run evals:baseline`           | record an A/A noise floor: `-- --suite <suite>` (skills, skill-quality, verifier-fixtures or verifier-tooled) runs that suite `--runs <n>` times (at least 1, `baseline.defaultRuns` in `evals/regression.config.json` by default) on the current commit, `-- --model <id>` for the two suites that take one, tags every run `trigger: baseline` with one `baseline_id`, ingests them, and once the baseline holds two usable runs writes the mean and sample standard deviation of the pass rate (the judge's overall score for skill-quality) per suite and subject to `evals.eval_baseline`, one set of rows per suite and model; `-- --baseline-id <id>` adds the runs to that baseline and rewrites its rows over every run carrying the id, refusing another commit or model and naming both; refuses a dirty tree, and an unset or unreachable `EVALS_DATABASE_URL` or one whose role cannot insert into `evals.eval_run` and `evals.eval_baseline` and delete from `evals.eval_baseline`, before any run; stops after the first run before the last that left no envelope, left one carrying the baseline's id that fails to parse, ended partial, recorded no trials or saw every trial end in error; stops after a run the session limit cut off and records the rest without it; needs a Claude login and calls a model; exit 0 when the rows were written, or when the baseline still holds fewer than two usable runs and every run this invocation started left a usable envelope; exit 1 when refused before any run, stopped after a failing harness, when a run this invocation started left no usable envelope while the baseline holds fewer than two usable runs, when the runs did not reach the database, or when no subject had a counted result in two runs; 75 when the session limit cut a run off, whatever was recorded; 130/143 when interrupted                                                                                                                                                                                                                                                                                  |
| `vp run evals:fp-panel`           | run the `fp-judge` and `fp-adversary` prompts, each read from its agent definition, on every fixture in [`evals/fp-panel/`](evals/fp-panel/README.md) whose true answer `expected.json` holds, the way `vp run adjudicate:panel` seats a panel: a scratch tree holding only the fixture and its case file, Read, Glob and Grep scoped to it; each fixture is one task per role and a seat passes when its verdict is well formed and is the true answer; `-- <fixture> ...` narrows it, `-- --runs <n>` (at least 1, 2 by default) and `-- --model <id>` (`claude-opus-5-5` by default) set the trials and the model; needs a Claude login and calls a model; writes a run envelope ingested like every runner's, so the runs show on `/evals`; exit 0 when every seat reached the true answer in every run, 1 otherwise or on an unknown fixture, 75 when the session limit cut it off                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `vp run evals:grade`              | record a hand grade of a skill-quality trial beside the judge's score (`-- --trial <id> --score <dimension>=<1-5> [--score ...] [--grader <name>]`), then print the judge agreement rate with n and its Wilson interval per judge model and judge prompt hash; `-- --agreement` prints the rate without recording; exit 1 on a trial the judge never scored or a dimension it did not score — see [`packages/eval-history/README.md`](packages/eval-history/README.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `vp run evals:grade-adjudication` | record the true answer to a false-positive panel case (`-- <case_id> <REAL\|FALSE_POSITIVE> [--source lucio\|upstream-fix\|reopened] [--note <text>]`, source `lucio` by default) in `evals.adjudication_ground_truth`, then print each model's accuracy per verifier role with n and its Wilson interval; `-- --accuracy` prints it without recording; a later answer for the same case supersedes the earlier one in the accuracy, and both stay; exit 1 on a case not yet ingested, a `reopened` answer that is not `REAL` or whose case was not dismissed — see [`packages/eval-history/README.md`](packages/eval-history/README.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `vp run evals:ingest`             | load run envelopes and adjudication case files (`FP-<number>.json`) into the database `EVALS_DATABASE_URL` names, one transaction per run keyed on `run_id` and per case keyed on `case_id`, so a file ingested twice changes nothing; `-- <file or directory> ...` names envelopes or downloaded CI artifacts, and with no path it reads `.tmp/eval-results/` and `docs/agents/adjudications/`; prints one JSON line per run or case with its row counts and duration; exit 1 on an invalid envelope, an unsupported `schema_version` (named), or a database it cannot reach, unless `-- --quiet-unreachable`, which every eval runner uses after writing its envelope ([ADR-131](docs/decisions/ADR-131-version-the-eval-run-envelope-and-accept-the-previous-version.md))                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `vp run evals:migrate`            | apply `packages/eval-history/migrations/` in filename order to the database `EVALS_MIGRATE_DATABASE_URL` names, connected as the migrating role that owns the `evals` objects (never `EVALS_DATABASE_URL`, the writer's), each file in its own transaction under an advisory lock, recording each in `evals.schema_migration` with its SHA-256; then upserts `packages/eval-history/model-prices.json` into `evals.model_price` and grants `evals_writer` and `evals_reader` their listed privileges, each when that role exists, first revoking any other privilege the owner or a superuser granted that role on the same objects (a grant by a non-owner holding grant option is left alone). Exit 0 when current, and exit 0 when either role is missing, after printing the `create role` and `grant` statements that set up each missing one; exit 1 naming the file when an applied migration has changed; exit 1, printing no `granted` line for it, when an existing role still lacks a listed privilege after the grant, naming each privilege and object it lacks; exit 1, printing no `granted` line for it, when `evals_reader` can select a view without `security_invoker` or execute a `security definer` function that no extension owns, naming each one, with the migrations staying applied and recorded so a further migration must fix it ([ADR-137](docs/decisions/ADR-137-the-evals-reader-role-is-the-reporting-privacy-boundary.md)); and exit 1 before connecting when `model-prices.json` fails its schema or `EVALS_MIGRATE_DATABASE_URL` is unset or not a `postgres://` URL, naming it ([ADR-130](docs/decisions/ADR-130-keep-eval-history-in-a-private-workspace-with-its-own-schema-and-migrator.md), [ADR-134](docs/decisions/ADR-134-the-eval-writer-role-is-granted-on-the-evals-schema-not-its-owner.md))                                                                                                                                                                                                                                                                                                                 |
| `vp run evals:report`             | compare two eval runs and print markdown: the tasks whose outcome flipped first, then each side's pass rate with n and its Wilson interval (`insufficient data` below `minTrialsForRate` counted trials), cost and p50 duration, then the input hashes that changed, saying `multiple causes` when more than one did, then the regression rule's verdict from `evals/regression.config.json` naming the subject of each finding, or saying `no baseline for <model>` when `evals.eval_baseline` holds none for the run under test's model, followed by the flaky tasks it left out with their trial split on each side (the rule needs the database, and says so when both runs are envelope files), then the judge agreement `evals:grade` prints, under the heading `Judge agreement (all recorded hand grades, by judge model and prompt hash)`, when it read from the database, or a line saying that section needs the database when both runs are envelope files. `-- --compare <branch>` reads from `EVALS_DATABASE_URL` the newest complete run of each suite on that branch and on the current one (`--branch` overrides it, `--suite` narrows it); `-- --a <run> --b <run>` takes two run ids or two envelope files, and needs no database for files; `--subject <name>`, repeatable, narrows both runs to those subjects' tasks and says so, with cost and duration still covering each whole run; `--json` prints the comparison as JSON; `--allow-harness-change` applies the rule across two harness versions. A flagged regression still exits 0. Exit 1 when the runs used different models unless `--allow-model-change`, and on bad input                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `vp run evals:retain`             | apply the eval-history retention rule in the database `EVALS_DATABASE_URL` names, in one transaction: clear the transcript pointer (`transcript_uri`, its sha, size and expiry) of every trial whose `transcript_expires_at` has passed, or whose run finished more than 90 days ago when it records no expiry, unless the run is on `main` or carries a `baseline_id`; the trial row stays. Then clear the `content` of each subject's snapshots beyond the newest 20 that still hold one, keeping every version row. Prints both counts; exit 1 on an invalid `EVALS_DATABASE_URL` or a failed statement — see [`packages/eval-history/README.md`](packages/eval-history/README.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `vp run evals:rules:verify`       | check every path rule is listed in the AGENTS.md rules index, every index row names a rule that exists, and every rule matches at least one tracked file; rules that load together are printed, not failed; chained into `check:push` and `check:safe` — see [`evals/README.md`](evals/README.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `vp run evals:skills`             | run each skill's trigger and near-miss tasks in [`evals/skills/`](evals/skills/README.md) through Claude Code and check whether the session loaded the skill; `-- <skill> ...` narrows it, `-- --runs <n>` sets the trials per task (3 by default), `-- --hide <skill>` proves a trigger task can fail; needs a Claude login and calls a model, except `-- --check`, which only checks that every skill has at least five trigger and five near-miss tasks, and its fixtures                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `vp run evals:skills:quality`     | score each skill's `SKILL.md` with the judge prompt and rubric `waza quality` uses, on a Claude session with no tools, print the table, and write an interactive report to `.tmp/skill-quality/report.html` on every run; a baseline to read, never a gate, so no score fails it — see [`evals/skill-quality/`](evals/skill-quality/README.md); needs a Claude login and calls a model                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `vp run evals:verifier`           | run the `refactor-verifier` prompt with no tools over the fixture diffs in [`evals/verifier-fixtures/`](evals/verifier-fixtures/README.md), three runs each unless `-- --runs <n>` (at least 2) says otherwise, and check which criteria it finds unmet; needs a Claude login and calls a model, so CI runs it only when the prompt, the contract or the fixtures change, and never as a required check                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `vp run evals:verifier:tooled`    | run the `refactor-verifier` with its own tools on each fixture in [`evals/verifier-fixtures/`](evals/verifier-fixtures/README.md), applied in a scratch worktree, one fixture at a time: `clean` must earn a plain PASS, each violation a FAIL on its planted criterion, and every report a fail-to-pass gate proof; `-- <fixture>` narrows it, `-- --keep` keeps the worktrees; needs a Claude login and the local database, calls a model for many turns, and never runs in CI                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `vp run skills:validate`          | validate skill definitions                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `vp run skills:report`            | skills compliance report                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `vp run usage:report`             | report how the harness is actually used — skill, subagent and workflow activity read out of stores that already retain it, written to `reports/usage/` and never committed ([ADR-049](docs/decisions/ADR-049-findings-reports-are-produced-on-demand.md))                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `vp run prepare`                  | `vp config` — runs automatically on install                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |

`usage:report` reads stores that already retain history and collects nothing of
its own: Claude Code transcripts on this machine for skill and subagent
invocations, the GitHub Actions run history for workflows, and `git log` over
the requirement and coordination registers. Every number it prints carries the
source it came from and the window it covers, and a source it could not read is
reported as unread rather than as a count of zero. `-- --days <n>` moves the
window; `-- --transcript-retention-days <n>` makes the run ignore every
invocation older than `<n>` days, which is how you watch the local snapshot
carry a period the transcripts have already dropped. It bounds that one run's
read and nothing else: a value above the real `cleanupPeriodDays` reads no
further back than a plain run does, because Claude Code has already deleted
those days.

**The transcript read is bounded by retention, not by the window.** An ordinary
run reads every transcript still on disk whatever its age, but Claude Code
deletes one after `cleanupPeriodDays`, so a window longer than that reaches
further back than the transcripts are guaranteed to. The snapshot carries the
days already deleted **and** the spans past runs could observe, because a day
with no invocation leaves no record and a recorded day therefore cannot say what
was covered. A span is measured against the clock the run really ran on, and it
never reaches back past the day the snapshot first recorded the
`cleanupPeriodDays` now in force — raising the setting cannot back-date days the
old value had already deleted. A span's reach is read off that recorded setting
rather than off whatever a run asked for, and a run given `--now` or
`-- --transcript-retention-days <n>` records no span at all, because neither ran
against the clock and the horizon the snapshot is keeping.
The report states how far back observation runs continuously, and
where that is later than the window's start it says the earlier part is
unobserved rather than empty. `git log` is bounded the same way in a shallow
clone, and the report marks those windows too.

**Path rules are excluded, deliberately.** Nothing invokes one — it is loaded by
glob — so there is no invocation to count, and the only proxy available (the
violation rate of the gate behind the rule) reads the same whether the rule is
perfectly internalised or completely dead. The report lists them as unmeasurable
with that reason rather than giving them a number.

**Do not copy a number out of it into a tracked file.** It measures one machine
over one window; name the command instead.

`adr:verify` reads the record, not only its name. Every ADR opens with a
`---` block declaring **`governs`** — workspace directory names (`ui`,
`node-runtime`, never npm names), or the single value `repository` when the
decision constrains no one workspace. The two do not mix, and the list is never
empty: "governs everything" and "nobody filled this in" must not be spelled the
same way. The gate also requires `## Context`, `## Decision`, `## Consequences`
and at least one of `## Options considered` / `## Alternatives considered` to be
present and **not empty** — a heading whose only content is the template's own
prompt counts as empty. It does not judge what a section says, and its success
line says so.

**The block is additive classification, not an amendment.** An ADR is a dated
record and its body is never rewritten; `governs` says what the decision applies
to, which is a fact about the tree you are standing in rather than a change to
what was decided. That is why adding one to an old ADR is allowed while editing
its body is not.

The records that predate the block are grandfathered in
[`scripts/adr-content-baseline.json`](scripts/adr-content-baseline.json).

**What the gate guarantees about it is one thing: the list may hold at most
`maxEntries` entries.** Every exemption beyond that count fails, whatever added
it. The bound is a count and not a number window, because a sequence has gaps and
a record taking a retired number falls inside any window. `--write` only prunes,
lowers `maxEntries` to what it kept, and refuses to rewrite a baseline that has
already grown; an entry naming no record, or one whose record now satisfies the
rules, is a finding until it is dropped.

**What it does not give you.** It is not proof against an editor — nothing in a
tracked file is. And it exempts **filenames, not records**: the gate asks whether
a record's filename is on the list, so the list pins how many records escape the
content rules, not which. A slot freed by classifying one record can be spent on
another, and a record can be rewritten under a name already on the list without
the list moving at all. **The register's diff is half the review; the records'
diffs are the other half.**

**Grandfathered and unclassified are two different sets**, and they come apart on
the workflow this gate exists to invite: adding `governs` to an old record is
allowed while rewriting its body is not, so a record can be classified — and so
visible to `adr:list -- --package` — while still failing a section rule and still
grandfathered. Both commands print the two counts separately rather than one for
both, and print the unclassified count under the listing so an empty one cannot
read as "no decisions govern this package".

`devkit:doctor -- --accept` takes **one** file at a time and refuses a path the
report does not currently call `modified` or `conflict`, or a missing `--reason` — the same
discipline `docs:verify -- --accept` keeps, for the same reason. It records the
edit's on-disk hash in `.devkit-accepted.json`, which is **tracked**: commit it
alongside `.devkit-manifest.json`. Because the record is keyed to that hash,
editing the file again re-reports it with no further command, and reverting to
the acknowledged content quiets it again. Withdraw one by deleting its entry.

### Product & planning registers

The requirement register under
[`docs/product/requirements/`](docs/product/requirements/) and the planning
documents under [`docs/agents/planning/`](docs/agents/planning/README.md) are
frontmatter, so a script can read them. These three commands are what read them.

| Command                   | Does                                                                                                                                                                                                                                  |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `vp run registers:verify` | the gate — fails a malformed entry, a duplicate id, an evidence pointer that resolves to nothing, a `requires` cycle, a package name no workspace answers to, a `met` requirement with no command CI runs, and a plan naming no issue |
| `vp run product:distance` | print how far the product is from its intent — met against unmet, by product line, persona and package, then every unmet requirement with the issues that would move it. Writes nothing                                               |
| `vp run docs:for-package` | print every document that declares one workspace in its `packages:` field, from both registers — `-- <workspace-directory-name>`, e.g. `-- node-runtime`. Writes nothing, reads nothing but the working tree                          |

`registers:verify` **refuses to pass having read no entries**: an empty register
and a clean one are otherwise the same exit code, which is the failure every
gate in this file exists to avoid.

It also checks **half** of one rule, and its success line says so. A requirement
declaring `met` must point at a `command` that CI runs **and that could fail**;
"CI runs it" is derivable from the workflows and the root manifest, and
"it could fail" is not derivable from anything in the tree. That half stays a
procedure for the author and the reviewer — break the property on purpose, watch
the pointer fail, then write `met`
([`docs/product/README.md`](docs/product/README.md)). A check that appeared to
cover it would be the exact defect the register exists to expose.

Drafts are out of scope. `docs/agents/planning/adr-drafts/` holds proposed ADRs,
which carry no block by charter, so the gate requires none of one — while still
holding any block a file there does declare to the schema
([`docs/agents/planning/README.md`](docs/agents/planning/README.md)).

Neither report writes a file. A distance is a measurement, and a measurement in
a tracked file is right on the day it is written and wrong from the next commit
([ADR-049](docs/decisions/ADR-049-findings-reports-are-produced-on-demand.md)) —
redirect stdout into a PR or an issue, where it is dated. `product:distance`
**resolves** every evidence pointer and runs none of them, and says which it did
in its own output.

### Coordination register

The in-git "who is working on what" register under [`docs/coordination/`](docs/coordination/README.md).

| Command                                                                                                    | Does                                                                                                                                                                                                                                                                                                                                                                                              |
| ---------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `vp run coordination:verify`                                                                               | check the task register (schema, unique ids, `area` overlap across live branches; `--no-remote` to skip) — CI gate                                                                                                                                                                                                                                                                                |
| `vp run coordination:board`                                                                                | write the local, gitignored `docs/coordination/BOARD.md` table view (never committed — ADR-037)                                                                                                                                                                                                                                                                                                   |
| `vp run coordination:board:live`                                                                           | live view: claims joined with open-PR state (draft/checks) + unregistered PRs (needs `gh`; prints, never writes)                                                                                                                                                                                                                                                                                  |
| `vp run coordination:claim -- <id> "<title>"`                                                              | scaffold a task + branch (or `--worktree`) + draft PR in one step (`--dry-run` to preview)                                                                                                                                                                                                                                                                                                        |
| `vp run coordination:close -- --pr <n>`                                                                    | delete the task file(s) that PR claimed — `--branch <head-ref>` also matches a claim that never recorded its PR, `--dry-run` reports and deletes nothing                                                                                                                                                                                                                                          |
| `vp run worktree:env`                                                                                      | symlink the primary checkout's gitignored env files into the worktree you run it from (`--dry-run` to preview, `--target <dir>` for another) — see below                                                                                                                                                                                                                                          |
| `vp run housekeeping:prune`                                                                                | dry-run the shared-checkout broom: list branches, worktrees and `devkit.throwaway`-labelled containers safe to delete (merged/closed PR, cruft, a clean worktree detached on a commit `main` contains, a stopped or orphaned container) and what is kept (un-PR'd commits, dirty worktrees with each one's split of changed files matching `main`'s history, its own history or neither, stashes) |
| `vp run housekeeping:prune -- --apply`                                                                     | perform those deletions, then `git worktree prune`; never touches anything with unique un-PR'd commits, a worktree with a change no history holds or an untracked file, or a stash. Without `gh` it keeps every worktree that needs a PR state and says so; without Docker it lists no containers                                                                                                 |
| `vp run housekeeping:prune -- --apply --include-superseded`                                                | also remove a dirty worktree whose every changed file matches `main`'s history or its own, with nothing untracked                                                                                                                                                                                                                                                                                 |
| `node packages/repo-standards/scripts/housekeeping-prune.mjs --hint [--threshold <n>] [--advice "<text>"]` | print one line when more than `n` (default 10) worktrees look removable from local refs alone, ending with the advice (default: the `npx --no -- repo-housekeeping-prune` pipe that prints the plan); reads no stdin and calls neither `gh` nor Docker. The SessionStart hook in `.claude/settings.json` runs it with advice naming `/worktree-housekeeping`                                      |

`coordination:claim` already installs dependencies and generates route types in a
new worktree, but **not** the env files: they are gitignored, so a worktree starts
without them, and a DB-touching command there does not fail — it runs with the env
unloaded, which reads as a code bug. `worktree:env` is the deliberate, opt-in step
that closes that, and it **symlinks rather than copies**, so no second credential
exists on disk and none outlives the worktree. It is idempotent (an existing path is
reported and left alone) and skips nested checkouts, whose env files belong to
another tree.

`coordination:close` is normally not run by hand: `.github/workflows/coordination-close.yml`
runs it on every PR merged into `main` and commits the deletion when there is one.
Run it yourself to preview (`--dry-run`) or to sweep a claim the automation could
not — a PR merged from a fork, or one whose task file records neither its number
nor its head ref.

### Commit & PR standards

Conventional-Commit messages and structured PR descriptions, enforced from one
spec ([`packages/repo-standards/scripts/commit-convention.mjs`](packages/repo-standards/scripts/commit-convention.mjs)).
The `commit-msg` git hook runs `commit:verify` locally; `.github/workflows/pr-standards.yml`
runs both in CI. See the [`commit-and-pr`](.github/skills/commit-and-pr/SKILL.md) skill.

| Command                                           | Does                                                                            |
| ------------------------------------------------- | ------------------------------------------------------------------------------- |
| `vp run commit:verify -- <file \| ->`             | validate a commit message (file path, or `-` for stdin) — used by the hook      |
| `vp run pr:verify`                                | validate a PR title (`PR_TITLE`) + description (`PR_BODY`) against the standard |
| `vp run pr:verify -- --title <t> --body-file <p>` | simulate the PR check locally without opening a PR                              |
| `vp run branch:verify`                            | validate the current branch name — used by the pre-push hook and CI             |
| `vp run branch:verify -- --branch <name>`         | validate a specific branch name without checking it out                         |
| `vp run issue:verify`                             | validate an issue description (`ISSUE_BODY`) against the issue template         |
| `vp run issue:verify -- --body-file <p>`          | validate an issue description from a file                                       |

### Review gates

Two checks that judge the **review** rather than the code, and so are recomputed
by review and head-commit events rather than by the gate command. One mechanism,
two subjects: has an accepted reviewer reviewed _this_ head, and does a valid
agent-review verdict exist for _this_ head?

`Copilot review complete` is a commit status that is green only while some
**accepted reviewer's** own newest review names the pull request's **current head
commit** — a review of a superseded commit looks identical in the UI to a review of
the head, which is how a PR reaches a mergeable state unreviewed. Two reviewers are
accepted, named in
[`scripts/lib/copilot-review.mjs`](scripts/lib/copilot-review.mjs); the context
keeps its original name.
[`copilot-review-gate.yml`](.github/workflows/copilot-review-gate.yml) recomputes
it on every push and every review; the command below is the same comparison run
by hand. The states and the break-glass path are in
[`docs/tooling/copilot-review-gate.md`](docs/tooling/copilot-review-gate.md).

| Command                                              | Does                                                             |
| ---------------------------------------------------- | ---------------------------------------------------------------- |
| `vp run copilot-review:status -- --pr <n> --dry-run` | print the state the gate would publish for a PR, posting nothing |
| `vp run copilot-review:status -- --pr <n>`           | publish that state against the PR's current head commit          |

**Publishing this one from a checkout is a trap, and it is the command most
likely to be reached for.** `Copilot review complete` is a required context
pinned to `integration_id` 15368, so a status you post yourself does not satisfy
it — and it leaves the head carrying the state and description the scheduled
sweep computes, after which the sweep withholds and no app-backed status arrives
either. Use `--dry-run` to read the verdict; dispatch **Copilot Review Gate** to
publish one that counts. Break-glass rung 3 in
[`docs/tooling/copilot-review-gate.md`](docs/tooling/copilot-review-gate.md)
owns the mechanism and its exceptions.

That gate also reports the findings Copilot **suppressed** — the low-confidence
ones it puts in the review body instead of filing as threads, which conversation
resolution therefore never sees. They are reported and never block
([ADR-078](docs/decisions/ADR-078-surface-suppressed-comments-without-blocking.md));
the command below is the same read on demand, and the four answers it can give —
including the two different zeros — are in
[`docs/tooling/copilot-review-gate.md`](docs/tooling/copilot-review-gate.md).

| Command                                        | Does                                                                        |
| ---------------------------------------------- | --------------------------------------------------------------------------- |
| `vp run copilot-review:suppressed -- --pr <n>` | list every suppressed Copilot finding on a PR; exits 1 if it could not read |

`Agent review verdict` reads the verdict posted for a pull request's current head
and validates it against
[`docs/agents/agent-review-contract.md`](docs/agents/agent-review-contract.md)
§2.4 — parse, schema, head binding, admissibility, consistency — reporting
`pass`, `fail`, `error` or `absent`. **It runs no model:** the repo-aware review
happens locally under `/epic` and `/refactor-verified`, and this checks the
document that review produced. `.github/workflows/agent-review-verdict.yml` runs
the same script on every pull request, advisory for now (#697; promoting it is
#698).

| Command                                            | Does                                                                       |
| -------------------------------------------------- | -------------------------------------------------------------------------- |
| `vp run agent-review:verify -- --pr <n>`           | validate the verdict on a PR and publish the advisory commit status        |
| `vp run agent-review:verify -- --pr <n> --dry-run` | the same, reported to the terminal without touching the commit status      |
| `vp run agent-review:verify -- --pr <n> --strict`  | exit with the contract's §2.3 codes (0 pass, 1 fail, 2 error) instead of 0 |

A third gate reports the **review threads** still holding a pull request. The
`main` ruleset sets `required_review_thread_resolution`, so one open thread
blocks the merge and nothing says so once the checks are green — #780 sat 70
minutes that way. The rule it reports on is
[`docs/agents/pr-review-threads.md`](docs/agents/pr-review-threads.md).

| Command                                              | Does                                                                  |
| ---------------------------------------------------- | --------------------------------------------------------------------- |
| `vp run pr:threads`                                  | list unresolved threads on the current branch's PR; non-zero if any   |
| `vp run pr:threads -- --pr <n>`                      | the same for one PR, with each thread's node id                       |
| `vp run pr:threads -- --pr <n> --json`               | the same as JSON                                                      |
| `vp run pr:threads -- --resolve <thread-id>`         | resolve one thread, after you have fixed or answered it               |
| `vp run review-threads:verify -- --pr <n>`           | publish the advisory `Review threads resolved` status                 |
| `vp run review-threads:verify -- --pr <n> --dry-run` | the same, reported to the terminal without touching the commit status |

No gate's trigger is reliable here — a Copilot review usually creates no
workflow run, and the agent-review verdict arrives as a bot-authored comment,
the same class (#737). So one **reconcile** republishes every status for every
open pull request on a schedule, and the command below is that same sweep run by
hand. It posts only when the head does not already carry the verdict it computes,
so running it twice changes nothing.
[`.github/workflows/review-gate-reconcile.yml`](.github/workflows/review-gate-reconcile.yml)
is the schedule; the interval, the recovery and what it does on failure are in
[`docs/tooling/review-gate-reconcile.md`](docs/tooling/review-gate-reconcile.md)
([ADR-076](docs/decisions/ADR-076-reconcile-the-review-gate-statuses-on-a-schedule.md)).

| Command                                               | Does                                                   |
| ----------------------------------------------------- | ------------------------------------------------------ |
| `vp run review-gates:reconcile`                       | republish every status for every open PR that needs it |
| `vp run review-gates:reconcile -- --pr <n>`           | the same for one PR                                    |
| `vp run review-gates:reconcile -- --pr <n> --dry-run` | print what it would publish, posting nothing           |

**Any status posted from a checkout is posted as you, not as a workflow**, so
none of them satisfies `Copilot review complete` — these two forms and
`copilot-review:status` above alike. A locally-posted **`success`** is the one to
avoid:
the sweep withholds when the state and description it computes match what is
already posted, and for this gate it never weakens a `success` (#868) — so the
bar can stop being cleared by an app-backed status, on every open pull request at
once in the bare form. A locally-posted `pending` is harmless; the sweep
publishes over it as Actions once a review lands. Break-glass rung 3 in
[`docs/tooling/copilot-review-gate.md`](docs/tooling/copilot-review-gate.md)
owns the mechanism and its exceptions; to clear the gate, dispatch **Copilot
Review Gate**.

### Autonomous PR queue

`vp run pr:queue` reads every open PR, derives the order to land them in, and
decides each one against [`.claude/pr-queue-policy.md`](.claude/pr-queue-policy.md)
— the policy is the operator's only authority, and every verdict in the log cites
the rule ids behind it. It runs headless Claude twice per PR: a read-only decide
pass that produces the verdict, then (only with `--apply`) an execute pass bounded
to the actions that verdict authorised. The decision log is written between them,
so what ran can be checked against what was approved.

Its landing verdict is `ENQUEUE`, not `MERGE`, because `gh pr merge <n> --squash`
does not always merge: where `main` requires a GitHub merge queue it hands the PR
over and GitHub merges it afterwards, so the pass ends with the PR queued and not
yet merged. Where no queue is required the same command squash-merges on the spot.
The operator reads `isMergeQueueEnabled` per PR rather than assuming either — see
[`docs/tooling/merge-queue.md`](docs/tooling/merge-queue.md).

**In front of a queue, closing the linked issue, deleting the head branch and
pruning the worktree (policy A6–A8) are unowned.** They need `state: MERGED`, and
no pass observes it: the operator's only source of pull requests is
`pullRequests(states: OPEN, …)` in `scripts/lib/pr-queue-github.mjs`, so a merged
one never returns to `decide()` or `applyDecisions()`. An `--apply` run therefore
stops doing those three and reports success, because enqueuing is what it was
asked to do. Until
[#1043](https://github.com/luciocabrera/lcabrera-stack/issues/1043) builds the
merged-pull-request lane they are a human's job after the queue merges — `vp run
housekeeping:prune -- --apply` is A8's half. Where no queue is required nothing
changes: the merge is synchronous and A6–A8 run in the pass that made it.

| Command                          | Does                                                                                                                 |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `vp run pr:queue`                | dry run: decide every open PR, write the decision log, change nothing                                                |
| `vp run pr:queue -- --apply`     | execute each decision in order — rebase, fix, address review threads, land it; A6–A8 only where no queue is required |
| `vp run pr:queue -- --pr <n>`    | decide one PR, still judged in the context of the whole set's ordering                                               |
| `vp run pr:queue -- --model <m>` | pick the model for both passes                                                                                       |

Logs land in `reports/pr-queue/runs/<timestamp>/` (`decision-log.md` to read,
`decisions.json` to diff) — produced on demand, never committed ([ADR-049](docs/decisions/ADR-049-findings-reports-are-produced-on-demand.md)).

### Planning backlog → GitHub

`vp run plan:issues` turns a planning document into Milestones, issues and real
sub-issue links. **`--plan <file>` is required** — there is no tracked default,
because GitHub Issues are the durable backlog ([ADR-036](docs/decisions/ADR-036-github-planning-layer.md))
and a standing "the backlog" file in git would be a second one. A plan is authored
for one session, consumed by `--create`, then retired; keep the working copy under
the gitignored `.tmp/planning/`. It checks first and calls `gh` second: every rendered body must
pass the same `validateIssueBody` that `issue-standards.yml` runs on open, every
label must exist in the taxonomy (`scripts/lib/labels.mjs`), and every milestone
must be one the naming scheme defines. Nothing is created if anything would be
rejected.

| Command                                    | Does                                                               |
| ------------------------------------------ | ------------------------------------------------------------------ |
| `vp run plan:issues -- --plan <file>`      | verify the backlog would be accepted; create nothing               |
| `vp run plan:issues -- --emit <dir>`       | write the rendered bodies + `manifest.json` for review             |
| `vp run plan:issues -- --create --dry-run` | print every `gh` call it would make                                |
| `vp run plan:issues -- --create`           | create the milestones, the issues, and each epic's sub-issue links |

Epics are created before their children so a sub-issue link always has a target.
Re-running is safe for milestones (existing titles are skipped) but **not** for
issues — `gh issue create` has no idempotency, so a second `--create` opens a
second set. Use `--dry-run` first.

### Changelog & labels

Both derive from the same commit convention: the changelog groups
Conventional-Commit history by type; the labels are the `app:`/`pkg:`/`type:`
taxonomy applied to PRs. See the [`commit-and-pr`](.github/skills/commit-and-pr/SKILL.md) skill.

| Command                     | Does                                                                               |
| --------------------------- | ---------------------------------------------------------------------------------- |
| `vp run changelog:generate` | regenerate `CHANGELOG.md` from git history, grouped by version → type              |
| `vp run labels:sync`        | create/update the `app:`/`pkg:`/`type:` label set on GitHub (needs `GITHUB_TOKEN`) |

`CHANGELOG.md` is generated — never hand-edit it. `.github/workflows/labeler.yml`
auto-applies labels to every PR (scope from the changed workspaces via
`scripts/pr-labels.mjs`, type from the PR title); `.github/workflows/changelog.yml`
publishes per-release notes on a `v*` tag.

### SonarCloud reporting

SonarCloud runs in **Automatic Analysis** mode (the GitHub App analyses each push
server-side — no scanner in this repo). These pull its findings into a tracked
report so agents/CI act on them from a file, not the dashboard. Needs a read-only
`SONAR_TOKEN` (gitignored root `.env` or a CI secret — see `.env.example`); without
one the script skips gracefully. Feature branches are analysed as PRs, so target
them with `--pr <n>`. Nothing is committed — every run writes its own gitignored
file under `reports/sonar/runs/` ([ADR-049](docs/decisions/ADR-049-findings-reports-are-produced-on-demand.md)).

| Command                                           | Does                                                                           |
| ------------------------------------------------- | ------------------------------------------------------------------------------ |
| `vp run sonar:report`                             | fetch issues + hotspots + quality gate → `reports/sonar/runs/branch-main.json` |
| `vp run sonar:report -- --pr 31`                  | report scoped to a PR → `reports/sonar/runs/pr-<n>.json`                       |
| `vp run sonar:verify`                             | gate mode — exit non-zero when the SonarCloud quality gate is failing          |
| `vp run sonar:verify -- --pr 31 --fail-on-issues` | stricter: also fail on any open issue, not just gate ERROR                     |

---

## 5. Per-workspace tasks

**Every one of the 14 workspaces** defines these seven:

`format` · `format:check` · `lint` · `lint:check` · `lint:eslint` ·
`lint:eslint:check` · `typecheck`

Beyond that, tasks are per-workspace. `build` and `test` are common but come from
`vite.config.ts` rather than `scripts` in most workspaces (see §1).

| Workspace                        | Package name               | Notable extra tasks                                                                                                                              |
| -------------------------------- | -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `apps/showcase`                  | `showcase`                 | `typegen`, `test:ci`, `test:smoke`, `test:e2e`, `test:watch`, `preview`, `knip`, `seed`, `db:seed`, `audit:lighthouse`, `audit:lighthouse:check` |
| `packages/ui`                    | `@lcabrera/ui`             | `check:public-api`, `test:coverage`, `bench`                                                                                                     |
| `packages/server`                | `@lcabrera/server`         | `test:coverage`                                                                                                                                  |
| `packages/node-runtime`          | `@lcabrera/node`           | `build`, `test:coverage`                                                                                                                         |
| `packages/ts-configs`            | `@repo/ts-configs`         | `generate`                                                                                                                                       |
| `packages/eval-history`          | `@repo/eval-history`       | `test`, `test:coverage`, `schema:write`, `migrate`, `seed:synthetic`, `annotate`, `grade`                                                        |
| `packages/tsconfig`              | `@lcabrera/tsconfig`       | `build`, `test:coverage`                                                                                                                         |
| `packages/eslint-local-rules`    | `@lcabrera/eslint-plugin`  | —                                                                                                                                                |
| `packages/devkit`                | `@lcabrera/devkit`         | `test`, `test:coverage`                                                                                                                          |
| `packages/create-lcabrera-stack` | `create-lcabrera-stack`    | `test`, `test:coverage`                                                                                                                          |
| `packages/repo-standards`        | `@lcabrera/repo-standards` | `test`, `test:coverage`                                                                                                                          |
| `packages/utils`                 | `@lcabrera/utils`          | —                                                                                                                                                |
| `packages/vite-configs`          | `@lcabrera/vite-config`    | `build`, `test`, `test:coverage`                                                                                                                 |

Notes on the non-obvious ones:

- **`packages/ui` → `check:public-api`** guards the public API graph against
  server-only `node:*` imports. It runs as part of `lint`/`lint:check`/`typecheck`,
  which is how `typecheck:all` enforces it in CI.
- **`packages/ts-configs` → `generate`** rewrites every `tsconfig.app.json` /
  `tsconfig.node.json` in the repo. These are **generated artifacts — never
  hand-edit them**; a hand-edit survives only until the next regeneration
  silently reverts it. Always follow `generate` with `vp fmt .`. The factories
  and the writer it calls are the published `@lcabrera/tsconfig`
  (`packages/tsconfig`); what stays in `packages/ts-configs` is this repo's own
  entry table, which is why the task lives there and not in the package
  ([ADR-069](docs/decisions/ADR-069-publish-the-shared-toolchain.md)).
- **`packages/eval-history` → `schema:write`** rewrites
  `src/envelope/envelope.schema.json` and `src/envelope/adjudication.schema.json`
  from their Zod schemas; follow it with `vp fmt .`. The schema tests fail while
  either file is stale
  ([ADR-131](docs/decisions/ADR-131-version-the-eval-run-envelope-and-accept-the-previous-version.md)).
- **`packages/eval-history` → `migrate`** is what the root `evals:migrate` runs.
- **`packages/eval-history` → `annotate`**, **`grade`**, **`grade-adjudication`**
  and **`retain`** are what the root `evals:annotate`, `evals:grade`,
  `evals:grade-adjudication` and `evals:retain` run.
- **`packages/eval-history` → `seed:synthetic`** migrates and grants through
  `EVALS_MIGRATE_DATABASE_URL`, then writes a year of synthetic nightly runs,
  about 15k trials, as the writer through `EVALS_DATABASE_URL`; it exits 1 when
  either variable is missing, naming it, and on a database that already holds
  a run ([ADR-134](docs/decisions/ADR-134-the-eval-writer-role-is-granted-on-the-evals-schema-not-its-owner.md)).
- **A workspace with real-Postgres tests must split them**: keep the full suite as
  `test`, and expose a DB-free `test:unit` (plus `test:coverage`) — otherwise the
  whole workspace drops out of `test:ci` and takes its pure tests with it.
  Nothing needs this today: `apps/showcase`, `packages/eval-history` and
  `packages/server` gate their DB-bound files in-file instead, and the
  `test:coverage` of the two packages leaves out `*.integration.test.ts` because
  the Fallow Audit job that runs it has no Postgres. The machinery is still wired.

---

## 6. What CI runs

[`.github/workflows/check-safe.yml`](.github/workflows/check-safe.yml) — three jobs:

| Job              | Steps                                                                                                                                                                                                                                                          |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Quality Gate** | `typegen:all` → `vp check` → `vp run typecheck:all` → `vp run -r lint:eslint:check` → `vp run lint:biome:check`                                                                                                                                                |
| **Fallow Audit** | `typegen:all` → `coverage:merge -- --changed` → `fallow:audit --base $DIFF_BASE --coverage …` → `fallow:dead-code:verify` → `fallow:guard` → `fallow:architecture` → `fallow:suppressions` → `fallow:security` → `fallow:coverage-gaps` (anywhere with a base) |
| **Unit Tests**   | `vp run test:ci` → `vp run coverage:report` → per-workspace + monorepo coverage matrix comment on the PR; on a base, `fallow:mutation` after the suites                                                                                                        |

Each pass is a **separate step on purpose** so a failure names itself instead of
hiding behind a neighbour. `vp check` does not run the eslint pass, it does not run
Biome, and it does not run `tsc`.

The three jobs run in **parallel** — "Biome runs before Fallow" holds within the
Quality Gate job's step order, not across jobs.

**Every one of them also runs on `merge_group`**, because a workflow without that
trigger never reports a required check inside a merge queue — the queue then waits
forever with nothing saying why, so the trigger has to be on `main` before the
`merge_queue` rule goes on the ruleset. `$DIFF_BASE` is the base commit the merge
ref was built on for a pull request and the merge group's parent commit in the
queue, so a diff-scoped gate compares against the tree the change will actually
land on. [`docs/tooling/merge-queue.md`](docs/tooling/merge-queue.md) is the whole
mechanism, [ADR-098](docs/decisions/ADR-098-recompute-the-merge-bar-in-a-queue-not-on-every-open-pull-request.md)
is why.

[`deps-audit.yml`](.github/workflows/deps-audit.yml) is **scheduled**: it runs
`deps:audit` daily and opens (or comments on) a single tracking issue when it
finds something. The per-PR gate catches what a change introduces; only the
schedule catches an advisory published overnight against a tree nobody touched.

[`release-audit.yml`](.github/workflows/release-audit.yml) is scheduled for the
same reason, one subject over: it runs `release:audit` daily against the
registry and files the same kind of tracking issue. Its subject moves without
anyone touching this repository — a hand-publish never passes through CI — and
an immutable broken version cannot be fixed by a commit, so it deliberately does
not gate a pull request ([ADR-077](docs/decisions/ADR-077-audit-every-published-version-and-report-rather-than-block.md)).

[`agent-evals.yml`](.github/workflows/agent-evals.yml) checks the agent-facing
surface: skills, subagents and path rules. Its **Agent Evals (deterministic)**
job runs `test:evals`, `evals:rules:verify` and `waza check` on every skill on
every pull request, merge-group build and push to `main`; `waza check` fails
only a `SKILL.md` whose frontmatter does not parse, and
`vp run evals:skills -- --check` fails a skill with fewer than five trigger or
five near-miss tasks, or a path-scoped skill whose tasks name no fixture. Its **Skill triggers
(Claude)** job runs `evals:skills` on `workflow_dispatch` only, on
`CLAUDE_CODE_OAUTH_TOKEN`. The workflow has no `paths:` filter: a required check
behind one never reports on a pull request the filter skips, so the merge waits
on a check that will never arrive. A job that calls a model gates itself on a
diff step instead, and a job skipped that way still reports. Its **Verifier fixtures (Claude, advisory)** job runs
`evals:verifier` on `workflow_dispatch`, and on a same-repository pull request
that touches `.claude/agents/refactor-verifier.md`,
`docs/agents/refactor-verified-contract.md` or `evals/verifier-fixtures/`, on
`CLAUDE_CODE_OAUTH_TOKEN`. It is not a required check, so a spent usage limit
cannot stall a merge. Its **False-positive panel fixtures (Claude, advisory)**
job runs `evals:fp-panel` on `workflow_dispatch`, and on a same-repository pull
request that touches `.claude/agents/fp-judge.md` or
`.claude/agents/fp-adversary.md`, on `CLAUDE_CODE_OAUTH_TOKEN`, and is not
required either. All three model jobs then upload `.tmp/eval-results/` (the run
envelopes, with the scrubbed transcripts beside them) as an `eval-envelopes-<suite>` artifact kept for
90 days, and run `evals:ingest` on it with the `EVALS_DATABASE_URL` secret.
That step is `continue-on-error` and does not fail the job. With the secret
unset it skips with a notice. When the database is unreachable or rejects an
envelope it leaves a warning, and `vp run evals:ingest` on the downloaded
artifact sends the envelopes later.

[`eval-report.yml`](.github/workflows/eval-report.yml) keeps one comment,
found by `<!-- eval-history-report -->`, on every same-repository pull request
that touches `.github/skills/`, `.claude/rules/`, `.claude/agents/` or
`evals/`. Its **Eval report (Claude, advisory)** job selects the skills whose
directory the diff changed, or every skill when a catalog entry moved, and runs
`evals:skills` on them only when the pull request carries the **`evals`**
label. Adding that label starts a run without a new push, and each later push
re-runs it while the label stays; it then uploads and ingests the envelopes as
the model jobs above do and compares the run with main's. Without the label it
calls no model, and the comment names the skills the label would run. A push
that takes the pull request off those paths edits an existing comment to say no
report applies, and posts none otherwise. It is its own workflow because a
`labeled` trigger on `agent-evals.yml` would rerun that workflow's model job on
every label. Nothing requires it
([evals/README.md](evals/README.md#the-pull-request-comment)).

[`evals-scheduled.yml`](.github/workflows/evals-scheduled.yml) runs the model
suites on `main` once a month: `evals:skills`, `evals:skills:quality` and
`evals:verifier`, one after another, each on `CLAUDE_CODE_OAUTH_TOKEN` and
recorded with `trigger: ci-scheduled`. Each suite uploads and ingests its
envelopes the way the model jobs above do. A final job runs `evals:retain` with
the `EVALS_DATABASE_URL` secret, whatever the suites returned, and skips with a
notice while the secret is unset. Nothing requires either job. The workflow
starts every Sunday at the hour its `cron` line sets, an hour after the
subscription's weekly allowance resets, and its `due` job lets the suites run
only on the fourth Sunday of the month. On the other Sundays no model runs, a
notice says so, and only `evals:retain` does its work. A `cron` line cannot say
"the fourth Sunday" by itself: given a day of the month and a weekday, it runs
when either matches. To change the cadence, edit the days in `due`; `gh workflow
disable evals-scheduled.yml` stops it with no commit, and `gh workflow enable`
resumes it. `workflow_dispatch` runs the suites by hand on any day, and on any
ref but `main` every job is skipped. A run of the suites calls a model, so it
spends the subscription it is authenticated with.

Other workflows: `lighthouse.yml`, `validate-skills.yml`, and
[`pr-standards.yml`](.github/workflows/pr-standards.yml) — on every pull request
and every merge-group build it runs `pr:verify` (title + description) and
`commit:verify` over each non-merge commit in the range, so nothing that skipped
the local hook reaches `main`. Inside the queue there is no pull request in the
payload, so `scripts/resolve-subject-pr.mjs` resolves it from the queue branch's
ref and exports the same variables both events read.
[`labeler.yml`](.github/workflows/labeler.yml) auto-labels each PR
(`app:`/`pkg:`/`type:`), [`sync-labels.yml`](.github/workflows/sync-labels.yml)
syncs the label set when the manifest/workspace list changes on `main`, and
[`changelog.yml`](.github/workflows/changelog.yml) publishes release notes on a
`v*` tag. `CHANGELOG.md` itself is regenerated with `vp run changelog:generate`
and committed through an ordinary PR — see
[AGENTS.md § Releasing, Changelog & Labels](AGENTS.md#releasing-changelog--labels)
and the `releasing` skill for why no bot
pushes it to `main`.

[`copilot-review-gate.yml`](.github/workflows/copilot-review-gate.yml) judges the
**review** rather than the code: it publishes the `Copilot review complete`
commit status against the head SHA, green only while some accepted reviewer's own
newest review names that commit. It is the only workflow here triggered by
`pull_request_review` as well as `pull_request`, because its verdict changes when
the diff has not — a review landing flips it, and a push takes it back to
`pending`. It is a required context (2026-08-21), so it blocks the merge — and
because it is a **commit status** on the pull request head rather than a check
run, it also runs on `merge_group` and republishes the same verdict on the merge
group's commit, which is the only commit the queue reads. A run
triggered by Copilot's own review currently waits for approval before it
executes; that caveat, and the way out of it, are in
[`docs/tooling/copilot-review-gate.md`](docs/tooling/copilot-review-gate.md).

[`claude-review.yml`](.github/workflows/claude-review.yml) is what produces the
second of those reviews. On every non-draft pull request it runs a model over the
diff, has it write the review to a file, and submits that file as a `COMMENT`
review from an ordinary shell step — the model is never handed a tool that can
write to GitHub. It publishes **no** commit status, deliberately: two writers to
one context can disagree about the head, which is the failure the gate exists to
make visible, so publication stays single-writer in
[`copilot-review-status.mjs`](scripts/copilot-review-status.mjs).

[`grok-review.yml`](.github/workflows/grok-review.yml) is a third in-workflow
reviewer and a different job: it cites the `code-smell-zen` catalog, posts under
its own App, and is **not** an accepted reviewer, so it cannot green the status
above. BLOCKER and HIGH findings still open threads. It uses the same write-files-
then-submit shape as Claude. Both jobs spend model tokens, which is why they skip
drafts, bound themselves with `timeout-minutes`, and cancel superseded runs.
[ADR-116](docs/decisions/ADR-116-a-grok-catalog-reviewer-posts-on-pull-requests-and-is-not-an-accepted-reviewer.md).

[`grok-pr-review.yml`](.github/workflows/grok-pr-review.yml) is a separate
reviewer on a separate credential. It runs the Grok CLI from the
`GROK_AUTH_JSON` secret, the contents of `~/.grok/auth.json`, and it does
not read `XAI_API_KEY`. The binary is pinned by version and digest. The
model writes two files, and `scripts/submit-pr-review.mjs` posts them with
`GITHUB_TOKEN`, so the author is `github-actions[bot]`, which is not an
accepted reviewer. Drafts and pull requests opened from a fork are skipped.
The secret setup is in that file's header.

[`agent-review-verdict.yml`](.github/workflows/agent-review-verdict.yml) runs
`scripts/verify-agent-review.mjs` on every pull request and on every comment made
on one, publishing an `Agent review verdict` commit status. It **validates** the
verdict the repo-aware reviewer already posted; it runs no model and needs no
model credential. The `issue_comment` trigger is what lets a verdict posted after
the last push refresh a check that reported `absent` — and, because GitHub runs an
`issue_comment` workflow from the default branch, that half only works once the
file is on `main`. The status is pinned to `success` while the check is advisory,
so the state lives in its description; promoting it is #698.

[`review-gate-reconcile.yml`](.github/workflows/review-gate-reconcile.yml) is the
other **scheduled** workflow, and it serves both of the gates above: once a week
it republishes their statuses for every open pull request, because the review and
comment events those gates depend on are not delivered reliably here (#737). It
is not the polling `copilot-review-gate.yml` rejects — it holds nothing open and
carries no SHA across an I/O boundary; the distinction, the interval and the
tracking issue it files when it fails are in
[`docs/tooling/review-gate-reconcile.md`](docs/tooling/review-gate-reconcile.md).
All three review-gate workflows also take a `workflow_dispatch` with a PR number,
which is the break-glass path.

[`secret-scan.yml`](.github/workflows/secret-scan.yml) scans repository
**content** for credentials — the layer the agent-boundary guard
(`scripts/claude-secrets-guard.mjs`) does not cover, since it does not look at
what lands in a commit. Two scans: the working tree, and the
commits this PR adds (a secret added then removed within one PR never reaches the
tree, but the branch carrying it was pushed). Config and its single allowlist
entry are in [`.gitleaks.toml`](.gitleaks.toml); the binary is version-pinned and
checksum-verified rather than pulled from a third-party action, because it is a
security control.

[`copilot-setup-steps.yml`](.github/workflows/copilot-setup-steps.yml)
**provisions** rather than judges: GitHub runs its job inside the container the
Copilot coding agent works in, before the agent starts and before its network is
firewalled — so it is the only chance to install anything, and nothing it does
gates another PR. It mirrors the Quality Gate's bootstrap deliberately
(`setup-vp`, then `vp install --frozen-lockfile --ignore-scripts && vp config`),
because an agent bootstrapped differently from CI produces failures nobody can
reproduce. Its job name is load-bearing: GitHub looks for `copilot-setup-steps`
exactly, and renaming it disables the file with no error anywhere. It does appear
as a check, but only on a PR that touches the file itself — both triggers are
path-scoped to it, so the bootstrap is proven in Actions instead of discovered
through an agent failing opaquely inside it.

---

## 6b. What runs before a commit

Vite+ owns the git hooks — `core.hooksPath` points at `.vite-hooks/`, installed by
`vp config` (the root `prepare` script). Do **not** add husky/lefthook or repoint
`core.hooksPath`: the next `vp install` runs `prepare` and takes it back.

`.vite-hooks/pre-commit` runs `vp staged`, which reads the `staged` block in the
root `vite.config.ts`:

| Glob | Commands, in order                                                                                                                                                                                                                                |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `*`  | `vp check --fix` → `biome lint --write --no-errors-on-unmatched` → `repo-eslint-staged --` → `vp fmt --no-error-on-unmatched-pattern` → `repo-fallow-gate suppressions --` → `repo-fallow-gate architecture --` → `vp run suppressions:verify --` |

The four fixers write, and that is safe in this hook and nowhere else in the flow:
lint-staged re-stages what a task changes, so a fix lands in the commit being
made rather than in the working tree behind it. They share one glob deliberately:
lint-staged runs separate entries concurrently, so a second entry that also
writes would race the first over the same file, while commands inside one entry
run in sequence. `vp fmt` is the last writer because a lint fixer only edits its
own range and can leave a line the formatter would print differently. Biome sat here check-only
until #1116, which left its gate first failing in CI, after the commit it was
meant to block.

The two `repo-fallow-gate` commands and `suppressions:verify` come after the
formatter because they only read: a read-only gate may follow the formatter, and
a writer may not. A staged file that carries a `fallow-ignore` marker no live
false-positive entry names, or closes an import cycle, fails the commit.
`suppressions:verify` ignores the file names it is handed and reads the whole
tree, so a false-positive marker and its list entry are matched before the
commit exists. The bin drops staged files fallow does not analyse, so a
commit with none passes. `fallow:guard` is not in this hook while no boundary
zones are configured, because until then it prints the same "none apply" for
every file; it stays in `check:push`, `check:safe` and CI.

The two `unmatched` flags are what let a commit through when no staged file is
one that tool reads — a commit of only `reports/api-surface/*.txt`, say. Without
them Biome and Oxfmt each exit non-zero on an empty target list, and the hook
refuses a commit with nothing in it to fix.

`.vite-hooks/commit-msg` runs `node packages/repo-standards/scripts/verify-commit-msg.mjs "$1"`, validating
the commit message against the Conventional-Commit standard before the commit is
created (merge/revert/`fixup!` messages are skipped). The `_/` shims are gitignored
but the committed sibling hooks (`pre-commit`, `commit-msg`) persist across every
`vp config` regeneration.

The hooks only see **staged** files / the local message — CI's repo-wide passes
(`check-safe.yml` for code, `pr-standards.yml` for commits + the PR) are what catch
anything arriving via `--no-verify` or an unhooked push. The eslint pass is in
both hooks now: `repo-eslint-staged` over the staged files at commit time, and
the full per-workspace fan-out inside `check:push` at push time.

---

## 7. Troubleshooting

| Symptom                                       | Do this                                                            |
| --------------------------------------------- | ------------------------------------------------------------------ |
| Setup / runtime / package-manager looks wrong | `vp env doctor` — include its output when asking for help          |
| Can't find where a task is defined            | Check all three sources in §1, not just `package.json`             |
| `--filter` errors out                         | It cannot be combined with `-r`; and it takes the **package name** |
| Every regenerated tsconfig looks dirty        | You skipped `vp fmt .` after `generate` — it is whitespace only    |
