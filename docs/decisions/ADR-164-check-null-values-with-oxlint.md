---
governs:
  - repository
---

# ADR-164 — Check `null` values with Oxlint, not ESLint

**Status:** Accepted

**Date:** 2026-12-21

**Issue:** [#1788](https://github.com/luciocabrera/lcabrera-stack/issues/1788)

**Amended:** 2026-12-21 — [#1800](https://github.com/luciocabrera/lcabrera-stack/issues/1800) exempts test files, below.

## Context

`undefined` is the repository's absent value, and `unicorn/no-null` has enforced
that through the recommended unicorn preset in `@lcabrera/vite-config`. Up to
`eslint-plugin-unicorn` 80 the rule reported `null` values only.

From 81 it also reports `null` in a type, and it has no option to skip types.
On this tree that is 144 findings, every one of them a type. Most can't be
written any other way: a React ref is `T | null`, so are DOM properties and Web
API results such as `URLSearchParams.get`, and a database row carries `null`
for an empty column. Some are published types of `@lcabrera/ui`,
`@lcabrera/utils` and `@lcabrera/server`, so rewriting them is a breaking change.
A repository that installs the shared ESLint config would get the same findings
in any React code.

Oxlint ships its own `unicorn/no-null`, and it reports values only:
`() => null`, `x == null` and `JSON.stringify(x, null, 2)` are reported, while
`T | null`, `useRef<HTMLDivElement>(null)`, `Object.create(null)` and
`x === null` are not. That is the check unicorn 80 made.

## Decision

The shared ESLint rules turn `unicorn/no-null` off, and the Oxlint config from
`@lcabrera/vite-config/lint` turns Oxlint's `unicorn/no-null` on.

The files the ESLint factories exempted stay exempt:
`**/scripts/**/*.{js,mjs,cjs}`, `**/*.config.{js,mjs,cjs}` and
`**/*.stylex.ts`. A `.ts` script and a `vite.config.ts` were checked before and
still are. In a script,
`null` is usually another API's value (`RegExp#exec`, a child process's
`status`, `JSON.stringify`'s second argument) or an absence a report should
show. A StyleX file writes `null` to unset a style. `createLintConfig` takes the
same `toolingScriptPatterns` option as the ESLint factories, for scripts kept
somewhere else.

Test files (`**/*.test.*`, `**/*.spec.*`) are exempt as well. A test often feeds
what the platform really returns, such as `formData.get` for a missing field,
`headers.get` with no header or a nullable column from `pg`, and that input is
`null`. Of the first repositories to adopt the rule, one wrote `oxlint-disable`
comments for those cases and another held its update back on them. This one
wrote `JSON.parse('null')` across its tests to build a `null` the rule couldn't
see.

## Alternatives considered

- **Keep the rule in ESLint and change the code.** About 95 files would
  change, the published `null` types would break, and most of the 144 sites
  can't be rewritten at all, so each one would need a false-positive case. A
  consumer of the shared config would face the same.
- **Stay on unicorn 80.** It postpones the question and holds back every other
  rule fix in 81.
- **Biome's `noNull`.** It also checks values only, but it is in Biome's
  nursery group, and Biome runs only at this repository's root, while the Oxlint
  config ships to every repository that installs `@lcabrera/vite-config`.

## Consequences

- A `null` value is reported by Oxlint in the source files ESLint checked
  before. Test files are no longer checked, since the amendment above. A `null`
  type is reported by neither linter.
- `null` values in files Oxlint doesn't read are no longer checked. In this
  repository those are the app trees devkit ships, which the root Oxlint config
  ignores. The repository devkit creates runs Oxlint on them.
- A repository that uses the ESLint factories without `./lint` no longer gets a
  `null` check from this package.
