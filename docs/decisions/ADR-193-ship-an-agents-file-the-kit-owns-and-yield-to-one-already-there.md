---
governs:
  - devkit
---

# ADR-193 — Ship an AGENTS.md the kit owns, and yield to one already there

**Status:** Accepted

**Date:** 2026-12-26

**Issue:** [#1085](https://github.com/luciocabrera/lcabrera-stack/issues/1085)

**Relates to:** [ADR-081](./ADR-081-ship-the-repo-setup-as-two-packages.md),
[ADR-126](./ADR-126-the-default-catalog-is-a-region-the-consumer-owns.md),
[ADR-158](./ADR-158-link-the-skills-into-the-directory-claude-code-reads.md)

## Context

devkit places path rules and skills. Claude Code finds both by directory. An
agent that does not, such as one that reads only `AGENTS.md`, never learns they
exist, and no shipped file told it. A maintainer's own preferences had no
shipped home either, so they lived in one agent's memory on one machine.

`AGENTS.md` is also the file a repository is most likely to have already and to
edit often. Under the existing states it would be a `conflict`, and
`doctor --accept` is keyed to the file's hash, so `doctor --check` would fail
again after each edit.

## Options considered

1. **Ship nothing at the root and tell consumers to write the pointer.** Every
   consumer repeats the step, and the ones who skip it get no report. Rejected.
2. **Place a file the consumer then edits.** The first edit makes it `modified`,
   and the rule index stops updating from then on. Rejected.
3. **Own a marked region inside the consumer's file.** It reaches a repository
   that has an `AGENTS.md`. It also writes into a file the consumer wrote, which
   ADR-081 rules out, and the text around the region can still contradict it.
   Rejected.
4. **Own the whole file, give the consumer's text a path of its own, and leave a
   file that was there first alone.** _Chosen._

## Decision

The `instructions` group lands at the `agent` rung, at the repository root by
default. It holds an `AGENTS.md` that indexes the shipped rules and skills, and a
`CLAUDE.md` whose one line imports it.

The placed file sends its reader to `PROJECT.md` and says that file
wins. The kit never writes that path.

A file already at either path gets the state `owned` instead of `conflict`. It
is not written, not recorded and not counted by `doctor --check`, and both
commands print one line naming it. A file the kit placed and someone then edited
is `modified`, as any other.

## Consequences

- A new consumer has instructions any agent can read, and they update with the
  kit. A preference in `PROJECT.md` is in the clone.
- A consumer with their own `AGENTS.md` gets the rules and not the pointer to
  them. Only the README and the `owned` line say so.
- The two files are decided separately. A consumer with their own `CLAUDE.md`
  still gets the index, and Claude Code reads it only once their file imports it.
- `owned` compares nothing, so a stale `AGENTS.md` that contradicts a shipped
  rule passes. This repository's own file is `owned`.
- The text names `.claude/rules/` directly. A consumer who moved `paths.rules`
  has to say so in `PROJECT.md`.

## References

- `packages/devkit/scripts/sync.mjs`, `packages/devkit/scripts/sync-owned.test.mjs`
- `packages/devkit/README.md`, "Your own agent instructions"
