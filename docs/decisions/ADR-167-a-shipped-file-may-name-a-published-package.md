---
governs:
  - devkit
---

# ADR-167 — A shipped file may name a published package

**Status:** Accepted

**Date:** 2026-12-23
**Issue:** [#1899](https://github.com/luciocabrera/lcabrera-stack/issues/1899)
**Relates to:** [ADR-081](./ADR-081-ship-the-repo-setup-as-two-packages.md),
[ADR-107](./ADR-107-the-stack-is-a-precondition-of-the-packages.md)

## Context

`vp run seeds:verify` reads every file under `packages/devkit/assets` against a
list of words derived from this repository on each run: its slug, its owner, its
workspace package names and directories, its workflow secrets and its task
runner. A shipped file naming one of them points a consumer at something only
this repository has, and no resolver reads prose, so the word list is the only
instrument.

The workspace package names on that list include the ones this repository
publishes. The gate already let a blueprint seed, one the `monorepo` or the
`full` rung places, name those: a manifest or an import naming `@lcabrera/ui`
hands the reader a registry identifier they can install, which is the opposite
of the failure the gate exists for. A seed at the `agent` or `repo` rung stayed
held to the published names too, because until now no file at those rungs
needed one.

A skill for the consumers of the packages needs them in every paragraph. It
lands with the skills group at `agent`, because two consumers of `@lcabrera/ui`
sit at `agent` and `repo` and would not receive a file placed higher.

## Options considered

1. **Place the skill in the blueprint, where the names are already allowed.**
   Rejected: the consumers it is written for do not take the blueprint rungs,
   so the skill would reach only the repositories that need it least.
2. **Exempt the one file.** Rejected: `EXEMPTIONS` is empty by design, and an
   exemption passes the whole file, this repository's slug and owner included.
3. **Allow the published names in every seed, and keep everything else
   forbidden.** _Chosen._ The reasoning that admitted them in a blueprint seed
   holds for a skill: the name resolves on the registry for every consumer.

## Decision

`wordsFor` in `scripts/lib/devkit-seeds.mjs` removes the names of the packages
this repository publishes from the word list for every seed, whichever rung
places it. The repository's slug, its owner, its secrets, its workspace
directories, the names it does not publish and the runner word stay forbidden
in every seed.

A published name is read from the workspace manifests on each run, as the rest
of the list is: a package that gains `private: true` is forbidden again from the
next run, with no change to the gate.

## Consequences

- A skill or a rule at the `agent` rung can now say `@lcabrera/ui` where it
  means that package, which is what lets one skill tell every consumer how to
  install, use and request changes to the packages.
- The gate no longer tells a shipped file that mentions a package a consumer
  may not have installed. A file at `agent` naming `@lcabrera/server` in a
  repository without it is now a review question, not a finding. That cost is
  accepted because the same file could already name React or pg without a
  finding; the gate guards this repository's identity, not the consumer's
  dependency list.
- Naming a published package is not naming its directory: `packages/ui` stays a
  finding, and so does a GitHub URL under this repository's owner. A shipped
  file that needs the issue tracker reads it from the installed manifest's
  `bugs` field instead of writing the URL.

## References

- [#1899](https://github.com/luciocabrera/lcabrera-stack/issues/1899)
- `scripts/lib/devkit-seeds.mjs`, `scripts/lib/devkit-seeds.test.mjs`
- `packages/devkit/CLASSIFICATION.md`, the `lcabrera-packages` row
