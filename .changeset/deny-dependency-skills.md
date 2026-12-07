---
'@lcabrera/repo-standards': minor
---

The harness conformance check now reports any symbolic link in a skill, rule or subagent root. It used to list skill directories with a test that a symlink fails, so a skill linked in from elsewhere, such as one pnpm links into `.github/skills` once a dependency's skills are approved, was loaded by agents and never checked. A repository with such a link now fails `skills:validate` and the harness gate, and the message names `pnpm approve '!<package>'` as the way to deny the skills.
