# Claude Code Configuration

This document describes every layer of the AI config for this project — what each file does, how the pieces interact, and where to go when something needs changing.

---

## Directory Layout

```text
.claude/
├── README.md               ← this file
├── settings.json           ← committed: hooks + team-shared permission allow-list
├── settings.local.json     ← personal permission approvals (not committed)
├── rules/                  ← path-specific rules, loaded only when editing matching files
│   ├── typescript.md        ← paths: **/*.ts, **/*.tsx
│   ├── react-components.md  ← paths: **/*.tsx, **/*.jsx, **/*.stylex.ts
│   ├── testing.md           ← paths: **/*.test.ts, .tsx, .mjs, .cjs; **/*.spec.ts(x)
│   ├── routes-data.md       ← paths: **/routes/**, **/services/**, **/*.api.ts, …
│   ├── scripts.md           ← paths: **/*.mjs, **/*.cjs, **/scripts/**/*.js
│   ├── package-rationale.md ← paths: packages/**, .changeset/**, docs/decisions/**
│   └── repository-code.md   ← paths: the TypeScript, React and test globs together
├── skills → ../.github/skills   ← symlink (canonical source is .github/skills/)
└── agents/
    ├── quality-gate.md
    ├── architecture-guard.md
    ├── fallow-scan.md
    ├── refactor-builder.md   ← the developer role, for /refactor-verified and /epic
    ├── refactor-verifier.md  ← the blind reviewer role, for the same two
    ├── fp-judge.md           ← a blind false-positive judge, for `vp run adjudicate:panel`
    └── fp-adversary.md       ← the panel seat that tries to prove the finding real

.github/
├── ARCHITECTURE.md
├── copilot-instructions.md → ../AGENTS.md   (Copilot alias)
└── skills/                 ← canonical skill sources (+ code-smell-shared docs)

AGENTS.md   ← single source of truth for universal agent instructions
CLAUDE.md → AGENTS.md   (symlink — Claude Code reads this)
GEMINI.md → AGENTS.md   (symlink — Gemini reads this)
```

---

## Components

### AGENTS.md / CLAUDE.md

`AGENTS.md` is the single source of truth for **universal, always-loaded** project instructions: overview, toolchain, non-negotiable rules, skill index, rules index, and documentation workflow. `CLAUDE.md`, `GEMINI.md`, and `.github/copilot-instructions.md` are symlinks to it.

**Edit `AGENTS.md` directly.** Never edit `CLAUDE.md` (it's a symlink).

Detailed per-file-type conventions intentionally do **not** live here — they live in `.claude/rules/` (below) to keep the always-loaded context small.

---

### Path-Specific Rules — `.claude/rules/`

Each rule file has a `paths:` frontmatter with glob patterns. Claude Code loads a rule **only when editing files that match its globs** — TypeScript rules don't load while editing docs, React rules don't load while working in `packages/server`, etc.

| Rule file              | Loads when editing                                   | Owns                                                                          |
| ---------------------- | ---------------------------------------------------- | ----------------------------------------------------------------------------- |
| `typescript.md`        | any `.ts` / `.tsx`                                   | strict TS rules, naming conventions, file suffixes, FP/immutability, imports  |
| `react-components.md`  | any `.tsx` / `.jsx` / `.stylex.ts`                   | component bundle pattern, props naming, React 19 rules, StyleX-only styling   |
| `testing.md`           | `.test.ts` / `.tsx` / `.mjs` / `.cjs`; `.spec.ts(x)` | Vitest/Testing Library conventions, `vp run test`, coverage target            |
| `routes-data.md`       | routes, services, `.api.ts`, RR config, entries      | loader/action data flow, store-pattern rule, error handling, Zod              |
| `scripts.md`           | any `.mjs` / `.cjs` / `scripts/**/*.js`              | JSDoc "why" header, small pure functions, `node:` builtins, 350-line ceiling  |
| `package-rationale.md` | anything under `packages/`, a changeset, an ADR      | what a change to a published package may be argued from, in code and in prose |
| `repository-code.md`   | any TypeScript, JSX or test file                     | what holds only in this repository, beside the shipped rules                  |

**Non-Claude agents** (Copilot, Gemini) don't auto-load these — AGENTS.md §2 tells them to read the matching rule file before editing covered files.

**Shipped rules:** `typescript.md`, `react-components.md`, `testing.md` and `routes-data.md` are placed by `devkit sync`. Edit them under `packages/devkit/assets/rules/` and run `vp run devkit:sync`.

**Adding a rule:** create `.claude/rules/<topic>.md` with `paths: ['glob', …]` frontmatter, then add a row to the table in AGENTS.md §2 and here.

---

### Skills — `.github/skills/`

Skills are on-demand task workflows. `.claude/skills` is a **symlink** to `.github/skills/`, so both paths refer to the same files — edit either, there is one physical copy.

Auto-invocation is driven by the `description` field (Claude matches it against user intent) and, where present, the `paths` frontmatter (skill surfaces when editing matching files). `user-invocable: true` skills can also be triggered explicitly with `/skill-name`.

| Skill                         | Purpose                                                             | Auto-invokes via                                           |
| ----------------------------- | ------------------------------------------------------------------- | ---------------------------------------------------------- |
| `react-19`                    | React 19 patterns, hooks, compiler rules                            | description + `paths: **/*.tsx, **/*.jsx`                  |
| `react-router-framework-mode` | Loaders, actions, forms, navigation                                 | description + `paths: **/routes/**, routes.ts, …`          |
| `store-pattern`               | Shared UI state on `@lcabrera/ui`'s store hooks (shipped by devkit) | description + `paths: **/contexts/**`                      |
| `table-stores`                | The Table system's own store split                                  | description + `paths: packages/ui/src/components/Table/**` |
| `quality-gate-workflow`       | **Canonical** post-change validation sequence                       | description (after finishing a code change)                |
| `codebase-explorer`           | Phased investigation; owns `.tmp/exploration/` scratchpads          | description (understand/trace/investigate)                 |
| `code-smell-checker`          | Maintainability audits (runs in forked context)                     | description                                                |
| `code-smell-zen`              | Diff-based smell review (runs in forked context)                    | description                                                |
| `fallow-code-checker`         | Fallow static hygiene scan (runs in forked context)                 | description                                                |
| `linter-checker`              | Deterministic oxlint + eslint report (forked context)               | description                                                |
| `commit-and-pr`               | Commit message + PR body that pass the enforced standard            | description (before committing / opening a PR)             |
| `unslop`                      | English a person reads, without the AI tells                        | description, or `/unslop`                                  |
| `refactor-verified`           | One issue: builder subagent + blind verifier subagent               | description (implementing an issue with criteria)          |
| `epic`                        | A whole epic: waves of builders, a blind reviewer per PR            | description, or `/epic <n>`                                |
| `health-swarm`                | Six parallel scouts auditing repo-wide rot                          | description (periodic audit / "what has rotted")           |
| `worktree-housekeeping`       | Merged worktrees, branches and throwaway containers                 | description, or `/worktree-housekeeping`                   |
| `false-positive`              | The only way a finding is suppressed: the blind panel               | description, or `/false-positive <analyzer> <id>`          |
| `lint-toolchain`              | Configure or debug Oxlint / eslint / Biome / Sonar                  | description + `paths`                                      |
| `releasing`                   | Changesets release, changelog, PR label taxonomy                    | description (cutting a release)                            |
| `product-requirement`         | The `docs/product/` register of what a consumer can do              | description (building against a published package)         |
| `typescript-api-engineering`  | API-layer architecture standards                                    | description (not RR `routes/api/` resource routes)         |

A skill with `paths:` frontmatter is **not** in an agent's skill listing until it
opens a matching file. That is the intended economy, but it has one sharp edge:
Non-Negotiable Rule 5 tells you to invoke `store-pattern` _before_ touching a
store, selector, or action, and the skill does not appear until you already
have a matching file open. Invoke it by name. `table-stores` loads
for a file under the Table's folder; the generic store hooks under
`packages/ui/src/hooks/` match neither, so invoke the skill you need by name
there too.

**Skill anatomy:**

```text
skill-name/
├── SKILL.md          ← loaded into context; frontmatter + overview + procedure
├── references/       ← deep-dive docs read on demand (not always loaded)
└── scripts/          ← executable shell scripts invoked from SKILL.md
```

**Frontmatter contract** (enforced by `vp run harness:verify`): every
directory under `.github/skills/` must have a `SKILL.md` unless it is on the
explicit support allowlist (`code-smell-shared`), and nothing under a skill,
rule or subagent root, at any depth, may be a symbolic link, nor anything
under `.claude/skills` or `.agents/skills`; a root reached through a link
passes only when it resolves to another scanned root, as `.claude/skills` does
here (ADR-151). `name` (must match folder) and
`description` are required, and the description must say **when** to use the
skill — it drives auto-invocation, so a label that names no situation never
triggers, and one that claims any task ("any task", "anything else", "at all")
is selected for everything and is reported the same way. Relative markdown
links must resolve, and a relative script path named from a `SKILL.md` or
`.claude/agents/*.md` must exist. The same gate holds a subagent to `name`
(matching its file) plus that description, and a path rule to a non-empty
`paths`. Optional: `argument-hint`, `user-invocable`, `allowed-tools`, `paths`
(globs for file-scoped auto-invoke), `context: fork` (isolates verbose output in
a sub-agent — used by the scan/report skills).

---

### Agents — `.claude/agents/`

Agents are sub-agents spawned explicitly by Claude (or by you) for isolated, heavy, or parallelisable work. They start with no conversation context — their markdown file is their full system prompt. Filenames must match the `name:` frontmatter field (`<name>.md`).

| Agent                | Purpose                                                                               | Tools                               | When to use                                                            |
| -------------------- | ------------------------------------------------------------------------------------- | ----------------------------------- | ---------------------------------------------------------------------- |
| `quality-gate`       | Runs fmt→lint→check→test, returns pass/fail table                                     | Bash, Read                          | Mid-session validation; scope is the changed workspace or `check:safe` |
| `architecture-guard` | Reads inventories, PATTERNS.md, the system ARCHITECTURE.md if any, ADRs — reuse brief | Read, Glob, Grep                    | Before implementing anything new                                       |
| `fallow-scan`        | Runs full fallow pipeline in background, saves JSON + report                          | Bash, Read, Write                   | Before large refactors or after big merges                             |
| `refactor-builder`   | Implements one issue in its own worktree; never certifies or merges it                | Bash, Read, Write, Edit, Glob, Grep | Dispatched by `/refactor-verified` and `/epic`                         |
| `refactor-verifier`  | Certifies a diff against acceptance criteria, blind to the builder's reasoning        | Bash, Read, Write, Edit, Glob, Grep | Dispatched by the same two                                             |
| `fp-judge`           | Rules one finding REAL or FALSE_POSITIVE from the case file alone                     | Read, Glob, Grep                    | Two seats on each false-positive panel, `vp run adjudicate:panel`      |
| `fp-adversary`       | Tries to prove one finding real from the case file alone                              | Read, Glob, Grep                    | The third seat on each false-positive panel                            |

`refactor-builder` and `refactor-verifier` take **dispatch parameters** — whether to ready the PR, whether to
post findings to GitHub — because `/refactor-verified` and `/epic` want opposite
answers and one agent with a parameter beats two agents that drift apart.

**Unlike skills**, agents do not auto-invoke. Claude spawns them when it recognises the right moment, or when you ask.

---

### Hooks — `.claude/settings.json`

Hooks are shell commands the harness runs automatically on lifecycle events. They live in the **committed** `.claude/settings.json` (the standard location — not a separate hooks file) so the whole team shares them.

| Event                                                   | Command                                                                                          | Purpose                                                                                                                                                                                                                             |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `SessionStart`                                          | `node packages/repo-standards/scripts/housekeeping-prune.mjs --hint --threshold 10 --advice "…"` | **Worktree count** — prints one line naming `/worktree-housekeeping` when more than ten linked worktrees look removable from local refs; reads no network, deletes nothing, prints nothing below the threshold                      |
| `PreToolUse` (`Read\|Bash\|Grep\|Glob\|Write\|Edit\|…`) | `node scripts/claude-secrets-guard.mjs`                                                          | **Security guard** — denies reading a `.env`/secret file (Read/Bash/Grep/Glob) and writing a credential (Write/Edit); `.env.example`/`.sample`/`.template` are the only exception                                                   |
| `PostToolUse` (`Write\|Edit\|MultiEdit`)                | `node scripts/claude-autofix.mjs`                                                                | Per-file autofix after each Write/Edit — Oxlint `--fix` → Oxfmt; non-blocking. Biome and the ESLint pass are deliberately absent (a process launch per file, and this hook gates nothing), so quality-gate step 4 is still required |

The `PreToolUse` **secrets guard** ([`scripts/claude-secrets-guard.mjs`](../scripts/claude-secrets-guard.mjs)) runs _before_ a tool executes and emits a `permissionDecision: "deny"` when a call would read a secret file (`.env`, `*.pem/.key/.p12`, `id_rsa`, `.npmrc`, `credentials`…) or write a credential (provider-format tokens + high-entropy assignments). The pure core is `scripts/lib/secrets-guard.mjs`, covered by [`scripts/lib/secrets-guard.test.mjs`](../scripts/lib/secrets-guard.test.mjs) — the deny/allow cases that `vp run test:scripts` runs, and CI runs via `test:ci`. False positives are handled by `.example` files, placeholder values, and inline `gitleaks:allow` markers.

The `PostToolUse` fixer ([`scripts/claude-autofix.mjs`](../scripts/claude-autofix.mjs)) reads the tool payload from stdin and runs only the Rust-fast linters on the single file just touched. The per-workspace **ESLint pass is deliberately excluded** — it cold-starts a Node process per file — so it stays in the pre-push gate, mirroring the pre-commit `staged` config in root `vite.config.ts`. The hook always exits 0: unfixable findings are left to the quality gate, never blocking the edit.

**There is deliberately no `Stop` hook.** One used to run a repo-wide
`vp fmt`/`vp lint --fix`/`vp check --fix` plus the affected workspaces' tests
every time Claude finished answering. The two tool-level hooks above replaced the
fixing half — they keep the tree clean continuously, per file, instead of in one
slow sweep at the end of every turn — so the sweep was removed as duplicated
work.

Know what that gave up, because the tool hooks are **not** a superset: the `Stop`
hook was the only thing that ran **tests** locally. What still covers the rest:

| Layer                                    | Covers                                                                                                                                                                  |
| ---------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `PostToolUse` (per file)                 | Oxfmt, Oxlint `--fix` — formatting and lint, continuously (no Biome; see the hook table above)                                                                          |
| pre-commit (`vp staged`)                 | fmt + Oxlint + tsgolint on staged files, plus a Biome check                                                                                                             |
| pre-push (`check:push` + `test:changed`) | the CI Quality Gate: fmt, Oxlint, **ESLint**, full type-check, whole-tree fallow dead code — plus the tests `test:changed` selects, **root `scripts/` suites included** |
| CI                                       | the full test suite, fallow audit, Sonar, secret scan                                                                                                                   |

So types are still caught before a commit, and ESLint plus the affected tests
before a push. `test:changed` selects on the diff rather than running
everything, and it selects on **both** halves — the affected workspaces _and_
the root suites, which are in no workspace — so a workspace edit skips the
workspaces it cannot affect, while a tooling-script edit is still tested here,
not first in CI. What
it selects, and what forces the full suite instead, is stated once in
[COMMANDS.md § Gate & CI](../COMMANDS.md#gate--ci); this file does not restate
it.

The fallow audit stays CI-only on purpose: it is a new-only gate scored against
the merge base, so it needs full history and a coverage merge. The whole-tree
dead-code check needs neither, so `check:push` runs it.

**Adding a hook:** edit the `hooks` block in `.claude/settings.json`. For automated behaviours ("always run X after Y"), hooks are the right mechanism — not memory or preferences.

---

### Permissions — `.claude/settings.json` + `.claude/settings.local.json`

Two layers:

- **`settings.json` (committed)** — team-shared allow-list: the `vp` toolchain, quality-gate commands, skill scripts. Anything every contributor will run repeatedly and trusts unconditionally.
- **`settings.local.json` (not committed — ignored via global gitignore)** — personal one-off approvals accumulated during your own sessions. Keep it small; when an entry proves generally useful, promote it to `settings.json`.

Entries use glob-style patterns: `Bash(cd apps/showcase && vp lint*)` approves any `vp lint` invocation prefixed with that `cd`.

---

## How the Layers Interact

```text
Session starts → SessionStart hook counts removable worktrees
        │       (one line naming /worktree-housekeeping above ten; read-only)
        ▼
You ask Claude to do something
        │
        ▼
Path-specific rules load for the files being edited (.claude/rules/)
Skills auto-invoke when intent matches description or paths
        │
        ▼
Claude works — reads files, edits code
        │
        ├─ Before each tool call → PreToolUse hook may DENY it
        │       (secrets guard: reading a secret file, writing a credential)
        │
        ├─ After each Write/Edit → PostToolUse hook autofixes that one file
        │       (Oxlint --fix, Oxfmt)
        │
        ├─ Needs heavy/isolated work? → spawns an Agent
        │       (or a skill with context: fork runs in its own sub-agent)
        │
        ▼
Claude stops responding — no Stop hook; the tree is already clean
        │
        ▼
git commit  → pre-commit: fmt + Oxlint + tsgolint on staged files, Biome check
git push    → pre-push:   the full CI Quality Gate (adds ESLint + type-check),
                          then what test:changed selects — the affected
                          workspaces and the root scripts/ suites
```

There is no `Stop` hook. The three above — `SessionStart`, `PreToolUse` and `PostToolUse` — are the complete set defined in `.claude/settings.json`.

---

## Quick Reference

| I want to…                                               | Go to…                                                                |
| -------------------------------------------------------- | --------------------------------------------------------------------- |
| Change universal project instructions                    | `AGENTS.md`                                                           |
| Change a file-type convention (TS, components, tests)    | `.claude/rules/<topic>.md`                                            |
| Add a new skill                                          | `.github/skills/<skill-name>/SKILL.md` (then `vp run harness:verify`) |
| Add or change an automated behaviour (on stop, on start) | `hooks` block in `.claude/settings.json`                              |
| Pre-approve a Bash command for the team                  | `.claude/settings.json` → `permissions.allow`                         |
| Pre-approve a Bash command just for me                   | `.claude/settings.local.json` → `permissions.allow`                   |
| Add a background/isolated agent                          | `.claude/agents/<name>.md`                                            |
| Understand the Table store architecture                  | `.github/skills/table-stores/SKILL.md`                                |
