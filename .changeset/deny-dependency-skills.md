---
'@lcabrera/repo-standards': minor
---

`repo-verify-harness` now fails on a symbolic link anywhere under a skill, path rule or subagent root, including a `SKILL.md` linked into an otherwise real skill directory. It used to list skill directories with a test that a symlink does not pass, so a skill directory linked in from outside the repository was loaded by agents and never checked. pnpm creates such links in `.github/skills` and `.claude/skills` when a dependency's skills are approved, so for a link in a skill root the message names `pnpm approve '!<package>'`, which denies them.
