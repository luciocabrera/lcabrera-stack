---
governs:
  - repository
---

# ADR-163 — Spell NaN and Infinity through the Number namespace

**Status:** Accepted

**Date:** 2026-12-21

**Issue:** [#1781](https://github.com/luciocabrera/lcabrera-stack/issues/1781)

**Amends:** [ADR-035](ADR-035-biome-third-linter.md) §7 — the `useNumberNamespace` entry. It names the global `NaN` and `Infinity` as the repo's convention, and that convention is reversed here. Biome's rule, which that entry kept off, is turned on. The caveat about probing a rule's direction stands, and it is how this conflict was confirmed.

## Context

Three analysers disagree on how to write the two constants. ESLint's
`unicorn/prefer-global-number-constants`, which the recommended unicorn preset
turns on, reports `Number.NaN` and asks for `NaN`. SonarCloud's S7773 reports
`NaN` and asks for `Number.NaN`, and Biome's `useNumberNamespace` agrees with
Sonar. Oxlint and React Doctor accept both.

ADR-035 settled the ESLint–Biome half by keeping Biome's rule off. Sonar was
never aligned, and nothing surfaced it while no shipped source wrote `NaN`:
SonarCloud does not analyse test files, where every use was. The first source
line that needed it (#1780) failed the strict Sonar issue gate, and ESLint
rejected the only spelling Sonar would take.

Sonar cannot follow ESLint. The project runs the built-in
`Sonar way comprehensive` profile, a built-in profile cannot deactivate a rule,
and the free plan cannot assign a custom one. Accepting each S7773 issue by hand
in the SonarCloud UI works, but it leaves a manual step on every pull request
that uses the constant.

## Decision

Write `Number.NaN`, `Number.POSITIVE_INFINITY` and `Number.NEGATIVE_INFINITY`.
The shared ESLint rules in `@lcabrera/vite-config` turn
`unicorn/prefer-global-number-constants` off and set
`unicorn/prefer-number-properties` with `checkNaN` and `checkInfinity`, so the
convention is enforced in every workspace before Sonar sees it. Existing uses
were rewritten by that rule's autofix.

Biome's `useNumberNamespace` is turned on as well. The ESLint pass runs per
workspace, and the root pass reads only `evals/`, so the root `scripts/` and the
skill scripts reach Biome and SonarCloud but no ESLint rule. The Biome rule
covers those files, and inside the workspaces it agrees with unicorn.

## Alternatives considered

- **Keep the global constants and accept each S7773 issue in SonarCloud.** It
  works on the free plan, since the strict issue gate leaves accepted issues out,
  but every pull request that writes `NaN` waits on someone with SonarCloud
  access, and nothing in the repository can take that step.
- **Hide the value from both analysers**, for example `Number('not a number')`.
  Each reader has to work out why the line is written that way, and the next
  author has to rediscover the trick.
- **Turn Biome's `useNumberNamespace` on instead of the unicorn rule.** It
  enforces the same direction, but Biome runs only at this repository's root,
  while the ESLint rules ship in `@lcabrera/vite-config` to every repository
  that installs it.

## Consequences

- Every analyser that has an opinion now agrees, and the conflict needs no
  per-issue action in SonarCloud.
- A repository that installs `@lcabrera/vite-config` gets the same convention:
  its own global `NaN` and `Infinity` start failing the ESLint pass, and the
  autofix rewrites them.
- The two spellings are the same value, so no behaviour changes.
