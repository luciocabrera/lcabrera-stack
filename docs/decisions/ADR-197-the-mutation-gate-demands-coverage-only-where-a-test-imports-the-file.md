---
governs:
  - repo-standards
---

# ADR-197 — The mutation gate demands coverage only where a test imports the file

**Status:** Accepted

**Date:** 2026-12-26

**Issue:** [#2101](https://github.com/luciocabrera/lcabrera-stack/issues/2101)

**Amends:** [ADR-119](ADR-119-mutation-testing-measures-whether-a-test-would-catch-the-bug.md) and [ADR-149](ADR-149-the-mutation-gate-type-checks-surviving-mutants.md), which describe a gate that judges the score alone.

## Context

`repo-fallow-gate mutation` passed `--min-score 100` to fallow. fallow leaves a mutant that no test runs out of the score, so a changed branch without a test passed.

`--min-coverage 100` closes that gap, but on its own it also fails every edit to a file that no test imports. Command entry points are such files: their logic sits in tested modules, and the entry only wires it up. `coverage-gaps` already judges files without tests, and only when the change adds the file or an export.

## Options considered

1. **`--min-coverage 100` on every file.** An edit to an existing entry script would then need a test suite for code the change did not write. Rejected.
2. **A `mutation.ignore` list of entry scripts.** Each repository would keep the list by hand, and a listed file would stay exempt after it gained tests. Rejected.
3. **Demand coverage only of files a test imports.** fallow's plan says which those are, and producing it runs no code. Chosen.

## Decision

For each root, the gate reads `fallow mutation --plan` first. Files whose mutants have the test reach `none-file` run with `--min-score 100` alone, as before. All other files run with `--min-coverage 100` too. The gate prints the files it did not hold to coverage.

## Consequences

- An untested changed line fails the gate in any file that a test imports.
- A changed line in a file without tests still passes. `coverage-gaps` fails a new file of that kind, but not an edit inside an existing one.
- A root that has both kinds of file gets two fallow runs. The second is short, because no test imports its files.
- A plan that fallow cannot produce makes the gate exit as unable to run, not as passed.

## References

- `packages/repo-standards/scripts/fallow-gate-mutation.mjs`
- `fallow mutation --help`, `--plan` and `--min-coverage`
