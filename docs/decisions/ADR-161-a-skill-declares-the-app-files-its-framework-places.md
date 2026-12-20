---
governs:
  - devkit
---

# ADR-161 — A skill declares the application files its framework places

**Status:** Accepted

**Issue:** [#1774](https://github.com/luciocabrera/lcabrera-stack/issues/1774)

## Context

`devkit closure` reads a backticked path in a shipped markdown file as a
reference. If the path exists in the repository running the check and the
shipped tree does not carry it, closure reports a `link` escape. A skill that
teaches a framework names the files that framework expects in the application:
React Router's framework mode expects `app/root.tsx`, `app/routes.ts`,
`app/entry.client.tsx` and `app/entry.server.tsx`. In an application that has
those files, every mention of them was reported as an escape, although no
shipped tree can ever carry them.

What made it a decision is that the closure check must keep reporting a path
nothing provides. A mistyped path is the most likely way that happens.

## Options considered

1. **The check is told which paths belong to the receiving application**, as a
   glob or a directory prefix such as `app/**`. Rejected: a glob passes every
   path under it, so `app/route.ts` would pass along with `app/routes.ts`. It
   also gives the check one framework's layout, while the skill is where that
   framework is taught.
2. **A built-in list of each framework's conventional files inside the check.**
   Rejected: the check would need a release for every framework a skill
   teaches, and it would have to guess which framework a file is about.
3. **The skill declares the files, by exact path.** Chosen.

## Decision

A skill's `SKILL.md` may declare `app-files:` in its frontmatter: the paths its
framework places in the receiving application, spelled exactly as the skill's
prose writes them. Every spelling `requires:` accepts is read. In every
markdown file under that skill's directory, closure skips a path token equal to
a declared entry before it resolves the token. It skips nothing else:

- the match is exact string equality, never a glob or prefix, so a misspelt
  path is still resolved and reported;
- a markdown link is not exempt, because a link resolves relative to the file
  and is a broken link whatever the framework places;
- a declaration covers only the files under its own skill's directory, so a
  rule or another skill that names the same path is still judged.

`frontmatter.mjs` reads the key and `closure-skills.mjs` maps each file to its
skill's declaration.

## Consequences

- A skill author who adds a new conventional file to the prose must add it to
  `app-files:` too, or closure reports it in an application that has the file.
  This is the intended cost: the declaration is the list a reviewer reads.
- A declared path that is itself a typo silences nothing, because no prose
  mentions that spelling. A stale entry is not reported; it is inert.

## References

- [#1774](https://github.com/luciocabrera/lcabrera-stack/issues/1774)
- `packages/devkit/README.md`, "Declaring the application files a framework places"
