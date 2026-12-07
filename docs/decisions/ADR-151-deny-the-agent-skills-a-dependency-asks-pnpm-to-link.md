---
governs:
  - repository
---

# ADR-151 — Deny the agent skills a dependency asks pnpm to link

**Status:** Accepted

**Date:** 2026-12-07

**Issue:** #1692

**Relates to:** [ADR-147](ADR-147-suppress-a-finding-only-after-a-blind-panel-confirms-a-false-positive.md)

## Context

pnpm 12 added a permission besides `build`: a package can provide agent
skills. A dependency that ships a top-level `skills/` folder is listed under
"Packages awaiting approval" after every install. If the request is approved,
pnpm symlinks each skill into every agent skills folder it recognises,
including `.claude/skills/`, which it creates when the folder is missing, and
writes a `.gitignore` there listing the links. The decision is stored in
`pnpm-workspace.yaml` under `permissions`.

fallow 3.53 was the first dependency here to make this request, with two
skills: `fallow` and `fallow-setup`. In this repository `.claude/skills` is a
link to `.github/skills`, so approving them would put both skills in the
folder that Claude, Copilot and Gemini all read, next to the skills this
repository maintains.

## Problem

A linked skill is third-party instruction text that agents load and that no
review sees. It changes whenever the dependency is bumped. fallow's skill
covers the same requests as `fallow-code-checker` and tells an agent to add
`fallow-ignore` comments, baseline the backlog and apply `fallow fix --yes`.
Each of those contradicts Rule 11 or ADR-147.

Nothing would have caught it. The harness conformance scan listed skill
directories with `isDirectory()`, which is false for a symlink, so
`vp run skills:validate` passed with both links in place. The `.gitignore`
that pnpm writes would also leave every fresh install with an untracked file.

## Options considered

1. **Approve them.** Agents get fallow's general guidance, but it competes with
   and overrides the local skill. Rejected.
2. **Leave the request pending.** Nothing gets linked, but every install
   repeats the prompt, and a single `pnpm approve --all` would link them.
   Rejected.
3. **Deny each requesting dependency in `pnpm-workspace.yaml`, and make the
   conformance scan fail on any symlink in an artifact root.** Chosen.

## Decision

A dependency's `skills` permission is denied, one `permissions` entry per
package, in the root `pnpm-workspace.yaml`. Useful guidance from a dependency's
skill is copied into a skill this repository owns, where it gets reviewed and
adapted.

The conformance scan in `@lcabrera/repo-standards` reports every symbolic link
under a skill, rule or subagent root, at any depth, and does not follow a linked
directory. A root is checked the same way: one whose real path differs from its
place in the repository, because the folder or a parent is a link, is reported
and nothing is read through it, unless it resolves to a root scanned directly. An agent loads what such a link points to, which is not part of
the repository and can change without a commit here. No other check reads
through a link: a linked skill directory, a linked `SKILL.md` and a linked rule
or subagent file are all left out of the frontmatter, reference and trigger
checks, so a link that points at a directory cannot crash the scan before it is
reported.

pnpm also links into `.claude/skills` and `.agents/skills`. When either exists,
or is a link that leads nowhere, and does not resolve to a root already scanned, the scan reports the links
under it too, and checks nothing else there. In this repository `.claude/skills`
is a link to `.github/skills`, so it is not scanned twice. The layout devkit
creates has no such link, so an approval there makes `.claude/skills` a real
directory, and this is what catches it.

`vp run harness:verify` fails on a link in any of those places, whether it came
from an approval or was made by hand. `vp run skills:validate` keeps only skill findings, so it fails on a link
in the skill root alone. Only a link in a skill root names the pnpm command,
since pnpm links nothing into the rule or subagent roots.

## Consequences

When a newly added dependency asks for the permission, the request appears in
install output until someone adds the denial. Nothing fails before that point,
because `pnpm permissions list` exits 0 while requests are pending.

A repository using `@lcabrera/repo-standards` that approves a dependency's
skills gets a failing conformance gate. That is intended, and the message names
the command that denies them. The devkit blueprint carries no denial, because
it does not install fallow and pnpm warns on every install about a
`permissions` entry that matches no dependency.

## References

- `pnpm permissions --help` and `pnpm approve --help`, pnpm 12.26
- #1692
