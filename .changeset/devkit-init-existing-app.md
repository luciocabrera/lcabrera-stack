---
'@lcabrera/devkit': minor
---

`devkit init` now leaves an existing app in a state where its agents find the skills and the recorded commands run:

- It links `.claude/skills` to the skills it places, because Claude Code looks for skills there and not in `.github/skills`. Anything already at `.claude/skills` is left as it is, and the run names the skills that are not found and says what to do. `devkit create` makes the link too.
- `commands.test` no longer names a `test` script the manifest does not have. Without one it is `vp test run` under Vite+, otherwise the `vitest` or `jest` the manifest declares, otherwise `bun test` or `node --test`. With Bun and a `test` script it is now `bun run test`, since `bun test` runs Bun's own test runner instead of the script.
- `conventions.defaultBranch` is the remote's default branch, then an existing `main` or `master`, and only then the branch checked out. Before, running `init` on a topic branch recorded that topic branch.

The shipped `routes-data` rule and `react-19` skill sent an agent to a `store-pattern` skill this package does not ship. They now state the rule themselves: shared or complex UI state goes in an external store read through `useSyncExternalStore`.

`devkit closure --shipped` fails on a shipped markdown file that names a skill the profile does not place. `analyseClosure` from `@lcabrera/devkit/closure` takes the shipped names as an optional `allowedSkills`, and checks no skill without it.

If you already ran `init`, `devkit sync` brings the corrected rule and skill, unless you edited them. `devkit init --upgrade` adds the link. It keeps the trunk and every command you have set, and prints the commands it would infer differently, so correct `conventions.defaultBranch` or `commands.test` by hand if an earlier run recorded the wrong one.
