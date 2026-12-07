---
'@lcabrera/repo-standards': minor
---

`repo-verify-harness` now fails on any symbolic link in a skill, path rule or subagent root. It used to list skill directories with a test that a symlink does not pass, so a skill linked in from outside the repository was loaded by agents and never checked. pnpm creates such links in `.github/skills` and `.claude/skills` when a dependency's skills are approved. The message names `pnpm approve '!<package>'`, which denies them.
