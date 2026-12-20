---
governs:
  - devkit
---

# ADR-156 — Link the skills into the directory Claude Code reads

**Status:** Accepted

**Date:** 2026-12-20

**Issue:** #1736

**Corrects:** [ADR-151](ADR-151-deny-the-agent-skills-a-dependency-asks-pnpm-to-link.md), where it says the layout devkit creates has no `.claude/skills` link

**Relates to:** [ADR-081](ADR-081-ship-the-repo-setup-as-two-packages.md)

## Context

devkit places skills in `paths.skills`, which is `.github/skills` by default.
Agents without a skill mechanism read the files there. Claude Code looks in
`.claude/skills` and nowhere else in a repository, so after `devkit init` it
listed none of the skills, and neither the run nor the README said why.

`.claude/skills` is a directory a repository may already use for skills of its
own. pnpm also creates it when someone approves a dependency's skills.

## Options considered

1. **Only tell the reader to make the link.** It works on every platform and
   writes nothing unexpected. Every consumer would have to repeat the same step,
   and the ones who skip it have skills no agent loads, with nothing reporting
   it. Kept as the fallback.
2. **Change the default `paths.skills` to `.claude/skills`.** No link is needed.
   The next `sync` would move the skills of every repository that took the
   default, and the agents that read `.github/skills` would lose them. Rejected.
3. **Write a second copy.** Works on Windows. Each skill then exists twice and a
   consumer who edits one copy has two that disagree. Rejected.
4. **Link each skill on its own inside an existing directory.** It would reach
   the repositories that have their own skills, by writing into a directory this
   kit did not make. Rejected.
5. **Link the directory when nothing is there, and say what to do otherwise.**
   Chosen.

## Decision

`devkit init`, `init --upgrade` and `create` make `.claude/skills` a relative
symbolic link to `paths.skills`, when at least one placed skill cannot be found
under `.claude/skills` and nothing exists at that path. Whatever exists there is
never written to, replaced or followed for writing. That covers a directory, a
file, a link to somewhere else and a dangling link. The run then names the
skills Claude Code will not find and says what to do. It does the same when the
link cannot be created, and the exit code stays 0, because the files were
placed.

The link is not created when it would sit inside the skills directory itself or
when either end resolves outside the repository.

`sync` and `doctor` neither create the link nor report its absence. The link is
wiring, which is `init`'s part, and a repository that chose to have none should
not be told so on every run.

`vp run tarball:verify` fails when a skill the packed kit placed cannot be read
under `.claude/skills`.

## Consequences

- On Windows a link needs Developer Mode or an elevated shell, and a checkout
  with `core.symlinks` off gets a text file in its place. Nothing here tests
  that. The documented way out is `paths.skills` set to `.claude/skills`.
- A junction would need no privilege on Windows. It was not used because it
  holds an absolute path and git records it as a directory full of files.
- A repository set up by an earlier version gets the link only from
  `devkit init --upgrade`.
- pnpm writes an approved dependency's skills through the link, so they land in
  `paths.skills`. `repo-verify-harness` reports links there as it did in
  `.claude/skills`.
- Code that walks a consumer's tree meets a link to a directory. The devkit file
  reader does not follow one.

## References

- #1736
