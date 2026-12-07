---
'@lcabrera/repo-standards': minor
---

`repo-verify-harness` now fails on a symbolic link anywhere under a skill, path rule or subagent root, including a `SKILL.md` linked into an otherwise real skill directory. It also reports links under `.claude/skills` and `.agents/skills` when either is a directory of its own and not one of those roots, without applying the rest of the contract there. pnpm creates links in those folders when a dependency's skills are approved, so a link in a skill root or one of those folders names `pnpm approve '!<package>'`, which denies them. A root reached through a link, at the folder itself or a parent, is reported the same way unless it resolves to a root scanned directly. The checks no longer read through a link, so a `SKILL.md` that links to a directory is reported instead of stopping the scan.
